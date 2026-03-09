import AsyncStorage from '../storage/AsyncStorageWrapper';
import axios from 'axios';
import { StorageKeys } from '../storage/StorageKeys';
import { Config } from '../config/config';

const AuthService = {
    login: async (email, password) => {
        try {
            let serverUrl = await AsyncStorage.getItem(StorageKeys.SERVER_URL);

            // Fallback to default config if nothing is saved in storage
            if (!serverUrl) {
                serverUrl = Config.DEFAULT_SERVER_URL;
            }

            if (!serverUrl) {
                return { success: false, error: 'Server URL not configured' };
            }

            const response = await axios.post(`${serverUrl}/api/auth/login`, {
                email,
                password
            });

            if (response.data && response.data.token) {
                const { token, customerId, name } = response.data;
                await AsyncStorage.multiSet([
                    [StorageKeys.TOKEN, token],
                    [StorageKeys.CUSTOMER_ID, String(customerId)],
                    [StorageKeys.CUSTOMER_NAME, name]
                ]);
                return { success: true, data: response.data };
            }
            return { success: false, error: 'Invalid response from server' };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.error || error.message || 'Login failed'
            };
        }
    },

    logout: async () => {
        try {
            // Clear token and user details but keep server URL and logs
            await AsyncStorage.multiRemove([
                StorageKeys.TOKEN,
                StorageKeys.CUSTOMER_ID,
                StorageKeys.CUSTOMER_NAME
            ]);
        } catch (error) {
            console.error('Logout error:', error);
        }
    },

    isLoggedIn: async () => {
        try {
            const token = await AsyncStorage.getItem(StorageKeys.TOKEN);
            return !!token;
        } catch (error) {
            return false;
        }
    },

    getToken: async () => {
        return await AsyncStorage.getItem(StorageKeys.TOKEN);
    },

    getCustomerId: async () => {
        return await AsyncStorage.getItem(StorageKeys.CUSTOMER_ID);
    }
};

export default AuthService;
