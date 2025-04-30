# Network Monitor Application (ARP-based)

This application allows you to monitor and control network access using ARP spoofing, similar to NetCut. It consists of a Python backend and a React frontend.

## Prerequisites

- Python 3.8 or higher
- Node.js 14 or higher
- Administrator/root privileges (required for ARP spoofing)
- Bettercap installed on your system
- Network interface with promiscuous mode support

## Setup

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Create a virtual environment and activate it:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

3. Install dependencies:
```bash
pip install -r ../requirements.txt
```

4. Install Bettercap:
```bash
# On Windows (using Chocolatey):
choco install bettercap

# On Linux:
sudo apt-get install bettercap

# On macOS:
brew install bettercap
```

5. Run the backend server:
```bash
python app.py
```

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm start
```

## Usage

1. Access the application at `http://localhost:3000`
2. Select your network interface from the dropdown
3. Enter your gateway IP address (usually your router's IP)
4. The interface will show all devices on your network
5. Use the block/unblock buttons to control network access
6. Monitor active blocking sessions in the table below

## Important Notes

- The application requires administrator/root privileges to perform ARP spoofing
- ARP spoofing may be detected by network security systems
- Use this tool responsibly and only on networks you have permission to test
- Some networks may have protection against ARP spoofing
- The application uses Bettercap for network scanning and ARP spoofing

## Security Considerations

- ARP spoofing can be detected by network monitoring tools
- Some modern networks have protection against ARP spoofing
- Using this tool on networks without permission may be illegal
- Be cautious when blocking IP addresses as it might affect legitimate network traffic
- The application requires elevated privileges to function properly

## Legal Disclaimer

This tool is provided for educational and testing purposes only. Using it on networks without explicit permission may be illegal. The developers are not responsible for any misuse of this tool. 