import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StorageKeys } from '../storage/StorageKeys';
import SocketService from '../services/SocketService';
import BackgroundService from '../services/BackgroundService';
import AuthService from '../services/AuthService';
import StatusBadge from '../components/StatusBadge';
import MessageLogItem from '../components/MessageLogItem';
import SMSService from '../services/SMSService';

const DashboardScreen = ({ navigation }) => {
    const [customerName, setCustomerName] = useState('');
    const [isConnected, setIsConnected] = useState(false);
    const [logs, setLogs] = useState([]);
    const [stats, setStats] = useState({ sentToday: 0, failedToday: 0, total: 0 });

    useEffect(() => {
        loadInitialData();
        setupSocketListener();
        startServices();

        // Periodically update logs
        const interval = setInterval(loadLogs, 5000);
        return () => {
            clearInterval(interval);
            SocketService.onConnectionChange(() => { }); // cleanup listener slightly differently in real app, but this handles basic
        };
    }, []);

    const loadInitialData = async () => {
        const name = await AsyncStorage.getItem(StorageKeys.CUSTOMER_NAME);
        if (name) setCustomerName(name);
        await loadLogs();
    };

    const loadLogs = async () => {
        const data = await SMSService.getLog();
        setLogs(data);
        calculateStats(data);
    };

    const calculateStats = (data) => {
        const today = new Date().toDateString();
        let sentT = 0, failedT = 0;

        data.forEach(item => {
            const itemDate = new Date(item.timestamp).toDateString();
            if (itemDate === today) {
                if (item.status === 'sent') sentT++;
                else failedT++;
            }
        });

        setStats({
            sentToday: sentT,
            failedToday: failedT,
            total: data.length,
        });
    };

    const setupSocketListener = () => {
        const handleConnectionChange = (status) => setIsConnected(status);
        SocketService.onConnectionChange(handleConnectionChange);
        setIsConnected(SocketService.isConnected());
    };

    const startServices = async () => {
        await BackgroundService.start();
    };

    const handleLogout = () => {
        Alert.alert('Logout', 'Are you sure you want to logout?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Logout',
                style: 'destructive',
                onPress: async () => {
                    await BackgroundService.stop();
                    await AuthService.logout();
                    navigation.replace('AuthStack');
                }
            }
        ]);
    };

    const renderHeader = () => (
        <View style={styles.header}>
            <View>
                <Text style={styles.nameText}>Hello, {customerName}</Text>
                <StatusBadge isConnected={isConnected} />
            </View>
            <View style={styles.headerActions}>
                <TouchableOpacity style={styles.iconBtn} onPress={() => navigation.navigate('Settings')}>
                    <Text style={styles.iconText}>⚙️</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.iconBtn} onPress={handleLogout}>
                    <Text style={styles.iconText}>🚪</Text>
                </TouchableOpacity>
            </View>
        </View>
    );

    const renderStats = () => (
        <View style={styles.statsRow}>
            <View style={[styles.statCard, styles.statCardBlue]}>
                <Text style={styles.statLabel}>Sent Today</Text>
                <Text style={[styles.statValue, { color: '#1E40AF' }]}>{stats.sentToday}</Text>
            </View>
            <View style={[styles.statCard, styles.statCardRed]}>
                <Text style={styles.statLabel}>Failed Today</Text>
                <Text style={[styles.statValue, { color: '#9B1C1C' }]}>{stats.failedToday}</Text>
            </View>
            <View style={[styles.statCard, styles.statCardGray]}>
                <Text style={styles.statLabel}>Total All Time</Text>
                <Text style={[styles.statValue, { color: '#4B5563' }]}>{stats.total}</Text>
            </View>
        </View>
    );

    return (
        <SafeAreaView style={styles.container}>
            {renderHeader()}
            {renderStats()}

            <View style={styles.listContainer}>
                <Text style={styles.listTitle}>Recent Messages</Text>
                <FlatList
                    data={logs}
                    keyExtractor={(item, index) => item.id || index.toString()}
                    renderItem={({ item }) => (
                        <MessageLogItem phone={item.phone} status={item.status} timestamp={item.timestamp} />
                    )}
                    contentContainerStyle={{ paddingBottom: 20 }}
                    showsVerticalScrollIndicator={false}
                    ListEmptyComponent={<Text style={styles.emptyText}>No messages yet.</Text>}
                />
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F3F4F6',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    nameText: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1F2937',
    },
    headerActions: {
        flexDirection: 'row',
    },
    iconBtn: {
        marginLeft: 16,
        padding: 8,
        backgroundColor: '#F3F4F6',
        borderRadius: 8,
    },
    iconText: {
        fontSize: 20,
    },
    statsRow: {
        flexDirection: 'row',
        padding: 16,
        justifyContent: 'space-between',
    },
    statCard: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        padding: 12,
        borderRadius: 8,
        marginHorizontal: 4,
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 1,
    },
    statCardBlue: { borderTopWidth: 3, borderTopColor: '#3B82F6' },
    statCardRed: { borderTopWidth: 3, borderTopColor: '#EF4444' },
    statCardGray: { borderTopWidth: 3, borderTopColor: '#9CA3AF' },
    statLabel: {
        fontSize: 12,
        color: '#6B7280',
        marginBottom: 4,
        textAlign: 'center',
    },
    statValue: {
        fontSize: 24,
        fontWeight: 'bold',
    },
    listContainer: {
        flex: 1,
        marginTop: 8,
    },
    listTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1F2937',
        marginLeft: 20,
        marginBottom: 12,
    },
    emptyText: {
        textAlign: 'center',
        color: '#6B7280',
        marginTop: 20,
    }
});

export default DashboardScreen;
