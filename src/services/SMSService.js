import { PermissionsAndroid } from 'react-native';
import * as SMS from 'expo-sms';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StorageKeys } from '../storage/StorageKeys';

const SMSService = {
    requestPermission: async () => {
        try {
            const result = await PermissionsAndroid.request(
                PermissionsAndroid.PERMISSIONS.SEND_SMS,
                {
                    title: 'SMS Permission Required',
                    message: 'This app needs SMS permission to send messages on your behalf',
                    buttonPositive: 'Allow',
                    buttonNegative: 'Deny'
                }
            );
            return result === PermissionsAndroid.RESULTS.GRANTED;
        } catch (err) {
            console.warn(err);
            return false;
        }
    },

    sendSMS: async (phoneNumber, message) => {
        try {
            const isAvailable = await SMS.isAvailableAsync();
            if (!isAvailable) {
                return { success: false, error: 'SMS not available on this device' };
            }

            const hasPermission = await SMSService.requestPermission();
            if (!hasPermission) {
                return { success: false, error: 'Permission denied' };
            }

            // Send SMS
            await SMS.sendSMSAsync([phoneNumber], message);
            await SMSService.saveLog(phoneNumber, message, 'sent');

            return { success: true };
        } catch (error) {
            await SMSService.saveLog(phoneNumber, message, 'failed');
            return { success: false, error: error.message || 'Failed to send SMS' };
        }
    },

    saveLog: async (phone, message, status) => {
        try {
            const existingStr = await AsyncStorage.getItem(StorageKeys.MESSAGE_LOG);
            let logs = existingStr ? JSON.parse(existingStr) : [];

            logs.unshift({
                id: Date.now().toString(),
                phone,
                message,
                status,
                timestamp: new Date().toISOString()
            });

            // Keep only last 100 entries
            if (logs.length > 100) {
                logs = logs.slice(0, 100);
            }

            await AsyncStorage.setItem(StorageKeys.MESSAGE_LOG, JSON.stringify(logs));
        } catch (e) {
            console.error('Error saving SMS log', e);
        }
    },

    getLog: async () => {
        try {
            const existingStr = await AsyncStorage.getItem(StorageKeys.MESSAGE_LOG);
            return existingStr ? JSON.parse(existingStr) : [];
        } catch (e) {
            return [];
        }
    }
};

export default SMSService;
