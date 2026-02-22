import React, { createContext, useState, useEffect } from 'react';

// Create the context
export const AppContext = createContext();

// Create the provider component
export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [sites, setSites] = useState([]);
  const [controlOperations, setControlOperations] = useState([]);
  const [incidentLogs, setIncidentLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Mock login function
  const login = (email, password) => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      if (email === 'demo@example.com' && password === 'password') {
        const userData = {
          id: '1',
          name: 'Demo User',
          email: 'demo@example.com',
          role: 'SCADA Engineer',
          company: 'SCADA360'
        };
        setUser(userData);
        setIsAuthenticated(true);
        setError(null);
      } else {
        setError('Invalid credentials');
      }
      setLoading(false);
    }, 1500);
  };

  // Mock logout function
  const logout = () => {
    setUser(null);
    setIsAuthenticated(false);
  };

  // Mock function to fetch sites
  const fetchSites = () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      const mockSites = [
        { id: 'S001', name: 'Processing Plant Alpha', location: 'Houston, TX', type: 'Processing', status: 'Online' },
        { id: 'S002', name: 'Distribution Center Beta', location: 'Dallas, TX', type: 'Distribution', status: 'Online' },
        { id: 'S003', name: 'Storage Facility Gamma', location: 'Oklahoma City, OK', type: 'Storage', status: 'Maintenance' },
        { id: 'S004', name: 'Control Station Delta', location: 'Kansas City, MO', type: 'Control', status: 'Alert' },
      ];
      setSites(mockSites);
      setLoading(false);
    }, 1000);
  };

  // Mock function to fetch control operations
  const fetchControlOperations = (siteId) => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      const mockControlOperations = [
        { id: 'OP001', siteId, timestamp: '2025-04-01T08:15:00', performedBy: 'John Doe', operationDetails: 'Valve pressure adjustment', status: 'Completed' },
        { id: 'OP002', siteId, timestamp: '2025-04-01T09:30:00', performedBy: 'Jane Smith', operationDetails: 'Flow rate calibration', status: 'Completed' },
        { id: 'OP003', siteId, timestamp: '2025-04-01T11:45:00', performedBy: 'John Doe', operationDetails: 'Emergency shutdown test', status: 'Completed' },
        { id: 'OP004', siteId, timestamp: '2025-04-01T14:20:00', performedBy: 'System', operationDetails: 'Automated pressure release', status: 'Completed' },
      ];
      setControlOperations(mockControlOperations);
      setLoading(false);
    }, 1000);
  };

  // Mock function to fetch incident logs
  const fetchIncidentLogs = (siteId) => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      const mockIncidentLogs = [
        { id: 'IL001', siteId, timestamp: '2025-03-28T10:15:00', severity: 'Low', resolved: true, actionTaken: 'Sensor recalibration' },
        { id: 'IL002', siteId, timestamp: '2025-03-29T14:30:00', severity: 'Medium', resolved: true, actionTaken: 'Valve replacement' },
        { id: 'IL003', siteId, timestamp: '2025-03-30T08:45:00', severity: 'High', resolved: false, actionTaken: 'Emergency team dispatched' },
      ];
      setIncidentLogs(mockIncidentLogs);
      setLoading(false);
    }, 1000);
  };

  // Perform control operation function
  const performControlOperation = (siteId, operationDetails) => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      // Add new operation to the list
      const newOperation = {
        id: `OP${Math.floor(Math.random() * 10000)}`,
        siteId,
        timestamp: new Date().toISOString(),
        performedBy: user.name,
        operationDetails,
        status: 'Completed'
      };
      
      setControlOperations([newOperation, ...controlOperations]);
      
      // Update site status if needed
      if (operationDetails.includes('shutdown')) {
        const updatedSites = sites.map(site => {
          if (site.id === siteId) {
            return { ...site, status: 'Shutdown' };
          }
          return site;
        });
        setSites(updatedSites);
      }
      
      setLoading(false);
      return { success: true, operation: newOperation };
    }, 1500);
  };

  // Log incident function
  const logIncident = (siteId, severity, description) => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      // Add new incident to the list
      const newIncident = {
        id: `IL${Math.floor(Math.random() * 10000)}`,
        siteId,
        timestamp: new Date().toISOString(),
        severity,
        resolved: false,
        actionTaken: description
      };
      
      setIncidentLogs([newIncident, ...incidentLogs]);
      
      // Update site status based on severity
      if (severity === 'High') {
        const updatedSites = sites.map(site => {
          if (site.id === siteId) {
            return { ...site, status: 'Alert' };
          }
          return site;
        });
        setSites(updatedSites);
      }
      
      setLoading(false);
      return { success: true, incident: newIncident };
    }, 1000);
  };

  // Values to be provided to consuming components
  const contextValue = {
    user,
    isAuthenticated,
    sites,
    controlOperations,
    incidentLogs,
    loading,
    error,
    login,
    logout,
    fetchSites,
    fetchControlOperations,
    fetchIncidentLogs,
    performControlOperation,
    logIncident
  };

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
};
