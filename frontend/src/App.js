import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Box,
  CircularProgress,
  Alert,
  IconButton,
  Tooltip,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  TextField,
  Button
} from '@mui/material';
import { Block, PlayArrow, Refresh } from '@mui/icons-material';
import axios from 'axios';

function App() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [blockedIPs, setBlockedIPs] = useState(new Set());
  const [interfaces, setInterfaces] = useState([]);
  const [selectedInterface, setSelectedInterface] = useState('');
  const [gatewayIP, setGatewayIP] = useState('');
  const [activeSessions, setActiveSessions] = useState([]);

  const fetchInterfaces = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/network/interfaces');
      setInterfaces(response.data);
      if (response.data.length > 0) {
        setSelectedInterface(response.data[0]);
      }
    } catch (err) {
      setError('Failed to fetch network interfaces');
      console.error(err);
    }
  };

  const fetchUsers = async () => {
    if (!selectedInterface) return;
    
    try {
      const response = await axios.get(`http://localhost:5000/api/network/users?interface=${selectedInterface}`);
      setUsers(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch network users');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchActiveSessions = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/network/active-sessions');
      setActiveSessions(response.data.sessions);
      setBlockedIPs(new Set(response.data.sessions.map(session => session.target_ip)));
    } catch (err) {
      console.error('Failed to fetch active sessions:', err);
    }
  };

  useEffect(() => {
    fetchInterfaces();
  }, []);

  useEffect(() => {
    if (selectedInterface) {
      fetchUsers();
      const interval = setInterval(() => {
        fetchUsers();
        fetchActiveSessions();
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [selectedInterface]);

  const handleBlockIP = async (ip) => {
    if (!selectedInterface || !gatewayIP) {
      setError('Please select an interface and enter gateway IP');
      return;
    }

    try {
      await axios.post(`http://localhost:5000/api/network/block/${ip}?interface=${selectedInterface}&gateway=${gatewayIP}`);
      setBlockedIPs(prev => new Set([...prev, ip]));
      fetchActiveSessions();
    } catch (err) {
      setError('Failed to block IP');
      console.error(err);
    }
  };

  const handleUnblockIP = async (ip) => {
    try {
      await axios.post(`http://localhost:5000/api/network/unblock/${ip}`);
      setBlockedIPs(prev => {
        const newSet = new Set(prev);
        newSet.delete(ip);
        return newSet;
      });
      fetchActiveSessions();
    } catch (err) {
      setError('Failed to unblock IP');
      console.error(err);
    }
  };

  return (
    <Container maxWidth="lg">
      <Box sx={{ my: 4 }}>
        <Typography variant="h4" component="h1" gutterBottom>
          Network Monitor (ARP-based)
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
          <FormControl sx={{ minWidth: 200 }}>
            <InputLabel>Network Interface</InputLabel>
            <Select
              value={selectedInterface}
              onChange={(e) => setSelectedInterface(e.target.value)}
              label="Network Interface"
            >
              {interfaces.map((iface) => (
                <MenuItem key={iface} value={iface}>
                  {iface}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <TextField
            label="Gateway IP"
            value={gatewayIP}
            onChange={(e) => setGatewayIP(e.target.value)}
            placeholder="e.g., 192.168.1.1"
          />

          <Button
            variant="contained"
            startIcon={<Refresh />}
            onClick={fetchUsers}
          >
            Refresh
          </Button>
        </Box>
        
        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}

        {loading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', my: 4 }}>
            <CircularProgress />
          </Box>
        ) : (
          <TableContainer component={Paper}>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>IP Address</TableCell>
                  <TableCell>MAC Address</TableCell>
                  <TableCell>Hostname</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>Actions</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {users.map((user, index) => (
                  <TableRow key={index}>
                    <TableCell>{user.ip}</TableCell>
                    <TableCell>{user.mac}</TableCell>
                    <TableCell>{user.hostname}</TableCell>
                    <TableCell>{user.status}</TableCell>
                    <TableCell>
                      {blockedIPs.has(user.ip) ? (
                        <Tooltip title="Unblock IP">
                          <IconButton
                            color="success"
                            onClick={() => handleUnblockIP(user.ip)}
                          >
                            <PlayArrow />
                          </IconButton>
                        </Tooltip>
                      ) : (
                        <Tooltip title="Block IP">
                          <IconButton
                            color="error"
                            onClick={() => handleBlockIP(user.ip)}
                          >
                            <Block />
                          </IconButton>
                        </Tooltip>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}

        {activeSessions.length > 0 && (
          <Box sx={{ mt: 4 }}>
            <Typography variant="h6" gutterBottom>
              Active Blocking Sessions
            </Typography>
            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Target IP</TableCell>
                    <TableCell>Interface</TableCell>
                    <TableCell>Duration (seconds)</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {activeSessions.map((session, index) => (
                    <TableRow key={index}>
                      <TableCell>{session.target_ip}</TableCell>
                      <TableCell>{session.interface}</TableCell>
                      <TableCell>{Math.round(session.duration)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Box>
        )}
      </Box>
    </Container>
  );
}

export default App; 