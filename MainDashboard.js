import React, { useContext, useEffect, useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  SafeAreaView,
  Dimensions,
  Switch,
  Modal
} from 'react-native';
import { AppContext } from './AppContext';
import { LineChart } from 'react-native-chart-kit';

export default function MainDashboard({ navigation }) {
  const { 
    user, 
    logout, 
    sites, 
    fetchSites, 
    controlOperations, 
    fetchControlOperations,
    incidentLogs,
    fetchIncidentLogs,
    performControlOperation,
    logIncident,
    loading 
  } = useContext(AppContext);
  
  const [refreshing, setRefreshing] = useState(false);
  const [selectedSite, setSelectedSite] = useState(null);
  const [controlSwitches, setControlSwitches] = useState({
    valve1: false,
    valve2: false,
    pump1: false,
    emergency: false
  });

  // Fetch sites on component mount
  useEffect(() => {
    fetchSites();
  }, []);

  // Fetch site data when a site is selected
  useEffect(() => {
    if (selectedSite) {
      fetchControlOperations(selectedSite.id);
      fetchIncidentLogs(selectedSite.id);
    }
  }, [selectedSite]);

  // Handle refresh
  const onRefresh = () => {
    setRefreshing(true);
    fetchSites();
    if (selectedSite) {
      fetchControlOperations(selectedSite.id);
      fetchIncidentLogs(selectedSite.id);
    }
    setRefreshing(false);
  };

  // Handle site selection
  const handleSiteSelect = (site) => {
    setSelectedSite(site);
    // Reset control switches when changing sites
    setControlSwitches({
      valve1: false,
      valve2: false,
      pump1: false,
      emergency: false
    });
  };

  // Handle control switch toggle
  const handleSwitchToggle = (control) => {
    const newValue = !controlSwitches[control];
    setControlSwitches({
      ...controlSwitches,
      [control]: newValue
    });
    
    // Perform control operation
    const operationDetails = `${control} ${newValue ? 'activated' : 'deactivated'}`;
    if (selectedSite) {
      performControlOperation(selectedSite.id, operationDetails);
    }
    
    // If emergency switch is turned on, log a high severity incident
    if (control === 'emergency' && newValue) {
      logIncident(selectedSite.id, 'High', 'Emergency shutdown initiated');
    }
  };

  // Get status color
  const getStatusColor = (status) => {
    switch (status) {
      case 'Online':
        return '#4CAF50';
      case 'Maintenance':
        return '#FF9800';
      case 'Alert':
        return '#F44336';
      case 'Shutdown':
        return '#9E9E9E';
      default:
        return '#9E9E9E';
    }
  };

  // Get severity color
  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'Low':
        return '#4CAF50';
      case 'Medium':
        return '#FF9800';
      case 'High':
        return '#F44336';
      default:
        return '#9E9E9E';
    }
  };

  // Mock data for the chart
  const getChartData = () => {
    return {
      labels: ["8:00", "9:00", "10:00", "11:00", "12:00", "13:00"],
      datasets: [
        {
          data: [65, 68, 72, 70, 75, 78],
          color: (opacity = 1) => `rgba(51, 102, 204, ${opacity})`,
          strokeWidth: 2
        }
      ],
      legend: ["Pressure (psi)"]
    };
  };

  return (
    <Modal>
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>SCADA360™</Text>
          <Text style={styles.headerSubtitle}>Welcome, {user?.name}</Text>
        </View>
        <TouchableOpacity onPress={logout} style={styles.logoutButton}>
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Sites Overview</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            {sites.map((site) => (
              <TouchableOpacity
                key={site.id}
                style={[
                  styles.siteCard,
                  selectedSite?.id === site.id && styles.selectedSiteCard
                ]}
                onPress={() => handleSiteSelect(site)}
              >
                <View style={[styles.statusIndicator, { backgroundColor: getStatusColor(site.status) }]} />
                <Text style={styles.siteName}>{site.name}</Text>
                <Text style={styles.siteType}>{site.type}</Text>
                <Text style={styles.siteDetail}>Location: {site.location}</Text>
                <Text style={styles.siteDetail}>Status: {site.status}</Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>

        {selectedSite && (
          <>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Control Panel: {selectedSite.name}</Text>
              <View style={styles.controlPanel}>
                <View style={styles.controlRow}>
                  <View style={styles.controlItem}>
                    <Text style={styles.controlLabel}>Main Valve</Text>
                    <Switch
                      value={controlSwitches.valve1}
                      onValueChange={() => handleSwitchToggle('valve1')}
                      trackColor={{ false: '#767577', true: '#3366CC' }}
                      thumbColor={controlSwitches.valve1 ? '#f5f5f5' : '#f4f3f4'}
                    />
                  </View>
                  <View style={styles.controlItem}>
                    <Text style={styles.controlLabel}>Secondary Valve</Text>
                    <Switch
                      value={controlSwitches.valve2}
                      onValueChange={() => handleSwitchToggle('valve2')}
                      trackColor={{ false: '#767577', true: '#3366CC' }}
                      thumbColor={controlSwitches.valve2 ? '#f5f5f5' : '#f4f3f4'}
                    />
                  </View>
                </View>
                <View style={styles.controlRow}>
                  <View style={styles.controlItem}>
                    <Text style={styles.controlLabel}>Primary Pump</Text>
                    <Switch
                      value={controlSwitches.pump1}
                      onValueChange={() => handleSwitchToggle('pump1')}
                      trackColor={{ false: '#767577', true: '#3366CC' }}
                      thumbColor={controlSwitches.pump1 ? '#f5f5f5' : '#f4f3f4'}
                    />
                  </View>
                  <View style={styles.controlItem}>
                    <Text style={styles.controlLabel}>Emergency Shutdown</Text>
                    <Switch
                      value={controlSwitches.emergency}
                      onValueChange={() => handleSwitchToggle('emergency')}
                      trackColor={{ false: '#767577', true: '#FF0000' }}
                      thumbColor={controlSwitches.emergency ? '#f5f5f5' : '#f4f3f4'}
                    />
                  </View>
                </View>
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Real-time Monitoring</Text>
              <View style={styles.chartContainer}>
                <LineChart
                  data={getChartData()}
                  width={Dimensions.get('window').width - 40}
                  height={220}
                  chartConfig={{
                    backgroundColor: '#ffffff',
                    backgroundGradientFrom: '#ffffff',
                    backgroundGradientTo: '#ffffff',
                    decimalPlaces: 0,
                    color: (opacity = 1) => `rgba(51, 102, 204, ${opacity})`,
                    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
                    style: {
                      borderRadius: 16
                    },
                    propsForDots: {
                      r: '6',
                      strokeWidth: '2',
                      stroke: '#ffa726'
                    }
                  }}
                  bezier
                  style={styles.chart}
                />
              </View>
              
              <View style={styles.metricsContainer}>
                <View style={styles.metricItem}>
                  <Text style={styles.metricValue}>72 psi</Text>
                  <Text style={styles.metricLabel}>Pressure</Text>
                </View>
                <View style={styles.metricItem}>
                  <Text style={styles.metricValue}>85°C</Text>
                  <Text style={styles.metricLabel}>Temperature</Text>
                </View>
                <View style={styles.metricItem}>
                  <Text style={styles.metricValue}>120 L/min</Text>
                  <Text style={styles.metricLabel}>Flow Rate</Text>
                </View>
              </View>
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Recent Control Operations</Text>
              {controlOperations && controlOperations.length > 0 ? (
                controlOperations.map((operation, index) => (
                  <View key={index} style={styles.operationItem}>
                    <View style={styles.operationHeader}>
                      <Text style={styles.operationId}>{operation.id}</Text>
                      <Text style={styles.operationTime}>{new Date(operation.timestamp).toLocaleTimeString()}</Text>
                    </View>
                    <Text style={styles.operationDetail}>{operation.operationDetails}</Text>
                    <Text style={styles.operationPerformer}>By: {operation.performedBy}</Text>
                    <View style={[styles.operationStatus, { backgroundColor: operation.status === 'Completed' ? '#E8F5E9' : '#FFF3E0' }]}>
                      <Text style={[styles.operationStatusText, { color: operation.status === 'Completed' ? '#388E3C' : '#F57C00' }]}>
                        {operation.status}
                      </Text>
                    </View>
                  </View>
                ))
              ) : (
                <Text style={styles.noDataText}>No recent operations</Text>
              )}
            </View>

            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Incident Logs</Text>
              {incidentLogs && incidentLogs.length > 0 ? (
                incidentLogs.map((incident, index) => (
                  <View key={index} style={styles.incidentItem}>
                    <View style={styles.incidentHeader}>
                      <Text style={styles.incidentId}>{incident.id}</Text>
                      <View style={[styles.severityBadge, { backgroundColor: getSeverityColor(incident.severity) }]}>
                        <Text style={styles.severityText}>{incident.severity}</Text>
                      </View>
                    </View>
                    <Text style={styles.incidentTime}>{new Date(incident.timestamp).toLocaleString()}</Text>
                    <Text style={styles.incidentAction}>Action: {incident.actionTaken}</Text>
                    <Text style={styles.incidentStatus}>
                      Status: {incident.resolved ? 'Resolved' : 'Pending'}
                    </Text>
                  </View>
                ))
              ) : (
                <Text style={styles.noDataText}>No incident logs</Text>
              )}
            </View>

            <View style={styles.actionContainer}>
              <TouchableOpacity 
                style={styles.actionButton}
                onPress={() => logIncident(selectedSite.id, 'Medium', 'Maintenance required')}
              >
                <Text style={styles.actionButtonText}>Log New Incident</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionButton}>
                <Text style={styles.actionButtonText}>Generate Report</Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>System Security</Text>
          <View style={styles.securityContainer}>
            <View style={styles.securityItem}>
              <Text style={styles.securityValue}>Secure</Text>
              <Text style={styles.securityLabel}>Network Status</Text>
            </View>
            <View style={styles.securityItem}>
              <Text style={styles.securityValue}>100%</Text>
              <Text style={styles.securityLabel}>Audit Compliance</Text>
            </View>
            <View style={styles.securityItem}>
              <Text style={styles.securityValue}>0</Text>
              <Text style={styles.securityLabel}>Security Breaches</Text>
            </View>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f7',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 10,
    backgroundColor: '#3366CC',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#fff',
    opacity: 0.8,
  },
  logoutButton: {
    padding: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 8,
  },
  logoutButtonText: {
    color: '#fff',
    fontSize: 14,
  },
  section: {
    marginHorizontal: 20,
    marginVertical: 15,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  siteCard: {
    width: 200,
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    padding: 15,
    marginRight: 15,
    borderWidth: 1,
    borderColor: '#eee',
    position: 'relative',
  },
  selectedSiteCard: {
    borderColor: '#3366CC',
    backgroundColor: '#F0F8FF',
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    position: 'absolute',
    top: 10,
    right: 10,
  },
  siteName: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  siteType: {
    fontSize: 14,
    color: '#3366CC',
    marginBottom: 10,
  },
  siteDetail: {
    fontSize: 12,
    color: '#666',
    marginBottom: 3,
  },
  controlPanel: {
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    padding: 15,
  },
  controlRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 15,
  },
  controlItem: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 10,
  },
  controlLabel: {
    fontSize: 14,
    color: '#333',
  },
  chartContainer: {
    alignItems: 'center',
    marginVertical: 10,
  },
  chart: {
    borderRadius: 16,
    marginVertical: 8,
  },
  metricsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  metricItem: {
    flex: 1,
    alignItems: 'center',
    padding: 10,
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    marginHorizontal: 5,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#3366CC',
    marginBottom: 5,
  },
  metricLabel: {
    fontSize: 12,
    color: '#666',
  },
  operationItem: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },
  operationHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 5,
  },
  operationId: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  operationTime: {
    fontSize: 12,
    color: '#666',
  },
  operationDetail: {
    fontSize: 14,
    marginBottom: 5,
  },
  operationPerformer: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5,
  },
  operationStatus: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  operationStatusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  incidentItem: {
    backgroundColor: '#f9f9f9',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },
  incidentHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 5,
  },
  incidentId: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  severityBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
  },
  severityText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#fff',
  },
  incidentTime: {
    fontSize: 12,
    color: '#666',
    marginBottom: 5,
  },
  incidentAction: {
    fontSize: 14,
    marginBottom: 5,
  },
  incidentStatus: {
    fontSize: 12,
    color: '#666',
  },
  noDataText: {
    textAlign: 'center',
    color: '#666',
    fontStyle: 'italic',
  },
  actionContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: 20,
    marginBottom: 20,
  },
  actionButton: {
    backgroundColor: '#3366CC',
    borderRadius: 8,
    padding: 12,
    flex: 0.48,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  securityContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  securityItem: {
    flex: 1,
    alignItems: 'center',
    padding: 15,
    borderRadius: 8,
    backgroundColor: '#f9f9f9',
    marginHorizontal: 5,
  },
  securityValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#3366CC',
    marginBottom: 5,
  },
  securityLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
});
