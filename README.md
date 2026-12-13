# NETCUT: ARP-based network monitor (lab tool)

A web dashboard that discovers hosts on the local network and can cut a host's access through ARP spoofing, driven by Bettercap behind a Flask API and a React (MUI) frontend.

> [!CAUTION]
> **Ethical use only: authorized networks only.**
> ARP spoofing is a man-in-the-middle technique. Run this tool **only** on networks you own or on lab networks where you have **explicit written permission** from the owner (for example an isolated home lab or a training VM network). Using it on public, corporate, campus or shared networks without authorization is illegal in most countries (for example article 323-1 and following of the French Penal Code, or the US Computer Fraud and Abuse Act) and can disrupt other people's connectivity. The author accepts no liability for misuse. This project exists to understand the attack so you can detect and prevent it.

## What it does

- Lists network interfaces of the host machine.
- Scans the LAN with Bettercap (`net.probe`, `net.show`) and shows IP, MAC and hostname of discovered devices; refreshes every 5 seconds.
- **Block**: starts `arp.spoof` against a selected IP so its traffic is redirected to this machine (and dropped).
- **Unblock**: stops the Bettercap process for that IP.
- Shows active blocking sessions with their duration.

## Architecture

```mermaid
flowchart LR
    UI[React + MUI<br/>localhost:3000] -- REST / axios --> API[Flask API<br/>localhost:5000]
    API -- subprocess --> BC[Bettercap]
    BC -- ARP probes / spoofed replies --> LAN[(Local network)]
    API -. active sessions in memory .-> API
```

| Endpoint | Method | Purpose |
| --- | --- | --- |
| `/api/network/interfaces` | GET | List interfaces (`netifaces`) |
| `/api/network/users?interface=` | GET | Scan and list hosts |
| `/api/network/block/<ip>?interface=&gateway=` | POST | Start ARP spoofing a target |
| `/api/network/unblock/<ip>` | POST | Stop spoofing a target |
| `/api/network/active-sessions` | GET | Running spoofing sessions |

## Tech stack

Python 3.8+, Flask, Flask-CORS, netifaces, psutil, Bettercap, React 18, Material UI 5, axios.

## Run it (isolated lab)

Prerequisites: Python 3.8+, Node.js 14+, [Bettercap](https://www.bettercap.org/) installed as a system binary, and administrator/root privileges.

```bash
# Bettercap (system package, not pip)
sudo apt install bettercap          # Debian/Kali
brew install bettercap              # macOS

# Backend
python -m venv venv
source venv/bin/activate            # Windows: venv\Scripts\activate
pip install -r requirements.txt
sudo python backend/app.py          # API on http://localhost:5000

# Frontend
cd frontend
npm install
npm start                           # UI on http://localhost:3000
```

Then pick the interface, enter the gateway IP (your router) and use the block/unblock buttons on a test machine you control.

## Screenshots

| Device list | Active sessions |
| --- | --- |
| _screenshot placeholder_ | _screenshot placeholder_ |

## Security notes

**Defending against this attack**

- Dynamic ARP Inspection (DAI) with DHCP snooping on managed switches.
- Static ARP entries for critical hosts such as the gateway.
- Detection: `arpwatch`, Zeek, or Suricata ARP rules flag a MAC change for the gateway IP; IDS/SIEM alerts on gratuitous ARP bursts.
- Client isolation on Wi-Fi, and 802.1X for wired access.

**Known weaknesses of this prototype** (it must never be exposed beyond localhost):

- **Command injection**: the `interface` and `ip` parameters are inserted into shell commands run with `shell=True`. Anyone who can reach the API can run arbitrary commands as root. Fix: validate the inputs (`ipaddress`, interface allow-list) and pass argument lists without a shell.
- **No authentication** on the API, and CORS allows every origin.
- Flask runs with `debug=True`, which exposes the Werkzeug debugger.
- Sessions are kept in memory only; killing the API leaves Bettercap processes running.
