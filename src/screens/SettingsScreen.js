import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StorageKeys } from '../storage/StorageKeys';
import LoadingButton from '../components/LoadingButton';
import AuthService from '../services/AuthService';
import BackgroundService from '../services/BackgroundService';
import { Config } from '../config/config';
import axios from 'axios';

const SettingsScreen = ({ navigation }) => {
    const [serverUrl, setServerUrl] = useState('');
    const [testResult, setTestResult] = useState(null);
    const [testing, setTesting] = useState(false);
    const [customerInfo, setCustomerInfo] = useState({ name: '', id: '' });

    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        const url = await AsyncStorage.getItem(StorageKeys.SERVER_URL) || Config.DEFAULT_SERVER_URL;
        const name = await AsyncStorage.getItem(StorageKeys.CUSTOMER_NAME) || 'Not logged in';
        const id = await AsyncStorage.getItem(StorageKeys.CUSTOMER_ID) || '';

        setServerUrl(url);
        setCustomerInfo({ name, id });
    };

    const handleSave = async () => {
        await AsyncStorage.setItem(StorageKeys.SERVER_URL, serverUrl);
        Alert.alert('Success', 'Server URL saved successfully.');
    };

    const handleTestConnection = async () => {
        if (!serverUrl) return;
        setTesting(true);
        setTestResult(null);
        try {
            const response = await axios.get(`${serverUrl}/api/health`, { timeout: 5000 });
            if (response.status === 200) {
                setTestResult({ success: true, message: 'Connected!' });
            } else {
                setTestResult({ success: false, message: 'Cannot reach server' });
            }
        } catch (err) {
            setTestResult({ success: false, message: 'Cannot reach server' });
        } finally {
            setTesting(false);
        }
    };

    const handleClearData = () => {
        Alert.alert(
            'Are you sure?',
            'This will log you out and clear all your message logs from the phone.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Clear All',
                    style: 'destructive',
                    onPress: async () => {
                        await BackgroundService.stop();
                        await AsyncStorage.clear();
                        navigation.replace('AuthStack');
                    }
                }
            ]
        );
    };

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView>
                <View style={styles.header}>
                    <Text style={styles.title}>Settings</Text>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Server Configuration</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="https://myserver.com"
                        value={serverUrl}
                        onChangeText={(text) => { setServerUrl(text); setTestResult(null); }}
                        autoCapitalize="none"
                        keyboardType="url"
                    />
                    <View style={styles.buttonRow}>
                        <LoadingButton
                            title="Save URL"
                            onPress={handleSave}
                            style={[styles.btnHalf, { backgroundColor: '#10B981' }]}
                        />
                        <LoadingButton
                            title="Test Connection"
                            onPress={handleTestConnection}
                            loading={testing}
                            style={[styles.btnHalf, { backgroundColor: '#4B5563' }]}
                        />
                    </View>
                    {testResult && (
                        <Text style={[styles.testResultText, testResult.success ? styles.textGreen : styles.textRed]}>
                            {testResult.message}
                        </Text>
                    )}
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>App Information</Text>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>App Version</Text>
                        <Text style={styles.infoValue}>1.0.0</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Account Name</Text>
                        <Text style={styles.infoValue}>{customerInfo.name}</Text>
                    </View>
                    <View style={styles.infoRow}>
                        <Text style={styles.infoLabel}>Customer ID</Text>
                        <Text style={styles.infoValue}>{customerInfo.id || 'N/A'}</Text>
                    </View>
                </View>

                <View style={[styles.section, styles.dangerZone]}>
                    <Text style={styles.dangerTitle}>Danger Zone</Text>
                    <LoadingButton
                        title="Clear All Data"
                        onPress={handleClearData}
                        style={styles.clearBtn}
                    />
                </View>
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F3F4F6',
    },
    header: {
        padding: 20,
        backgroundColor: '#FFFFFF',
        borderBottomWidth: 1,
        borderBottomColor: '#E5E7EB',
    },
    title: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#1F2937',
    },
    section: {
        backgroundColor: '#FFFFFF',
        marginTop: 20,
        padding: 20,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: '#E5E7EB',
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#4B5563',
        marginBottom: 16,
        textTransform: 'uppercase',
    },
    input: {
        backgroundColor: '#F9FAFB',
        borderWidth: 1,
        borderColor: '#D1D5DB',
        borderRadius: 8,
        padding: 12,
        fontSize: 16,
        color: '#1F2937',
        marginBottom: 16,
    },
    buttonRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
    },
    btnHalf: {
        width: '48%',
    },
    testResultText: {
        marginTop: 12,
        textAlign: 'center',
        fontWeight: 'bold',
    },
    textGreen: {
        color: '#10B981',
    },
    textRed: {
        color: '#EF4444',
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderColor: '#F3F4F6',
    },
    infoLabel: {
        color: '#6B7280',
        fontSize: 16,
    },
    infoValue: {
        color: '#1F2937',
        fontSize: 16,
        fontWeight: '500',
    },
    dangerZone: {
        borderColor: '#FCA5A5',
        backgroundColor: '#FEF2F2',
        marginTop: 40,
        marginBottom: 40,
    },
    dangerTitle: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#9B1C1C',
        marginBottom: 16,
        textTransform: 'uppercase',
    },
    clearBtn: {
        backgroundColor: '#DC2626',
    }
});

export default SettingsScreen;
