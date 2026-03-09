import AsyncStorage from '@react-native-async-storage/async-storage';

let isFallbackMode = false;
const memoryStorage = new Map();

const handleFallback = async (operation, ...args) => {
    try {
        if (isFallbackMode) throw new Error('Native module is null');
        return await AsyncStorage[operation](...args);
    } catch (error) {
        if (error.message?.includes('Native module is null') || error.message?.includes('legacy storage')) {
            if (!isFallbackMode) {
                console.warn('AsyncStorage native module missing. Falling back to in-memory storage for Expo Go UI testing.');
                isFallbackMode = true;
            }

            if (operation === 'getItem') return memoryStorage.get(args[0]) || null;
            if (operation === 'setItem') {
                memoryStorage.set(args[0], args[1]);
                return;
            }
            if (operation === 'multiSet') {
                args[0].forEach(([k, v]) => memoryStorage.set(k, v));
                return;
            }
            if (operation === 'multiRemove') {
                args[0].forEach(k => memoryStorage.delete(k));
                return;
            }
            if (operation === 'clear') {
                memoryStorage.clear();
                return;
            }
        }
        throw error;
    }
};

const AsyncStorageWrapper = {
    getItem: (...args) => handleFallback('getItem', ...args),
    setItem: (...args) => handleFallback('setItem', ...args),
    multiSet: (...args) => handleFallback('multiSet', ...args),
    multiRemove: (...args) => handleFallback('multiRemove', ...args),
    clear: (...args) => handleFallback('clear', ...args)
};

export default AsyncStorageWrapper;
