import * as BackgroundFetch from 'expo-background-fetch';
import * as TaskManager from 'expo-task-manager';
import AsyncStorage from '../storage/AsyncStorageWrapper';
import { StorageKeys } from '../storage/StorageKeys';
import { Config } from '../config/config';
import SocketService from './SocketService';
import SMSService from './SMSService';

const { BACKGROUND_TASK_NAME } = Config;

let Notifications;
try {
    Notifications = require('expo-notifications');
    Notifications.setNotificationHandler({
        handleNotification: async () => ({
            shouldShowAlert: false,
            shouldPlaySound: false,
            shouldSetBadge: false,
        }),
    });
} catch (error) {
    console.warn('expo-notifications is not available (e.g., in Expo Go)');
}

TaskManager.defineTask(BACKGROUND_TASK_NAME, async () => {
    try {
        const isConnected = SocketService.isConnected();
        if (!isConnected) {
            await BackgroundService.connectSocket();
        }
        return BackgroundFetch.BackgroundFetchResult.NewData;
    } catch (err) {
        return BackgroundFetch.BackgroundFetchResult.Failed;
    }
});

const BackgroundService = {
    registerBackgroundTask: async () => {
        try {
            const isRegistered = await TaskManager.isTaskRegisteredAsync(BACKGROUND_TASK_NAME);
            if (!isRegistered) {
                await BackgroundFetch.registerTaskAsync(BACKGROUND_TASK_NAME, {
                    minimumInterval: 15,
                    stopOnTerminate: false,
                    startOnBoot: true,
                });
            }
        } catch (err) {
            console.warn('Background task registration failed:', err);
        }
    },

    showPersistentNotification: async () => {
        try {
            if (Notifications) {
                await Notifications.scheduleNotificationAsync({
                    content: {
                        title: 'SMS Gateway Active',
                        body: 'Ready to send messages',
                        sticky: true,
                    },
                    trigger: null,
                });
            }
        } catch (err) {
            console.warn('Failed to schedule notification:', err);
        }
    },

    connectSocket: async () => {
        let serverUrl = await AsyncStorage.getItem(StorageKeys.SERVER_URL);

        // Fallback to default config if nothing is saved in storage
        if (!serverUrl) {
            serverUrl = Config.DEFAULT_SERVER_URL;
        }

        const token = await AsyncStorage.getItem(StorageKeys.TOKEN);
        const customerId = await AsyncStorage.getItem(StorageKeys.CUSTOMER_ID);

        if (serverUrl && token && customerId) {
            await SocketService.connect(serverUrl, token, customerId);

            SocketService.on('send_sms', async (data) => {
                const result = await SMSService.sendSMS(data.phone, data.message);

                SocketService.emit('message_result', {
                    messageId: data.messageId,
                    status: result.success ? 'sent' : 'failed',
                    error: result.error || null,
                    timestamp: new Date().toISOString(),
                });
            });

            SocketService.on('ping', () => {
                SocketService.emit('pong', { timestamp: new Date().toISOString() });
            });
        }
    },

    start: async () => {
        await BackgroundService.registerBackgroundTask();
        await BackgroundService.showPersistentNotification();
        await BackgroundService.connectSocket();
    },

    stop: async () => {
        if (Notifications) {
            await Notifications.dismissAllNotificationsAsync();
        }
        SocketService.disconnect();
        try {
            await BackgroundFetch.unregisterTaskAsync(BACKGROUND_TASK_NAME);
        } catch (err) { }
    }
};

export default BackgroundService;
