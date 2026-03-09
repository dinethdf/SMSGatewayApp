import { io } from 'socket.io-client';

let socket = null;
let connectionListeners = [];

const SocketService = {
    connect: async (serverUrl, token, customerId) => {
        if (socket) {
            socket.disconnect();
        }

        socket = io(serverUrl, {
            transports: ['websocket'],
            reconnection: true,
            reconnectionDelay: 5000,
            reconnectionAttempts: Infinity
        });

        socket.on('connect', () => {
            socket.emit('device_online', {
                customerId,
                token,
                deviceInfo: { platform: 'android' }
            });
            connectionListeners.forEach(fn => fn(true));
        });

        socket.on('disconnect', () => {
            connectionListeners.forEach(fn => fn(false));
        });
    },

    disconnect: () => {
        if (socket) {
            socket.disconnect();
            socket = null;
        }
    },

    onConnectionChange: (fn) => {
        connectionListeners.push(fn);
        if (socket) {
            fn(socket.connected);
        }
        return () => {
            connectionListeners = connectionListeners.filter(listener => listener !== fn);
        };
    },

    on: (event, fn) => {
        if (socket) {
            socket.on(event, fn);
        }
    },

    off: (event, fn) => {
        if (socket) {
            socket.off(event, fn);
        }
    },

    emit: (event, data) => {
        if (socket && socket.connected) {
            socket.emit(event, data);
        }
    },

    isConnected: () => socket && socket.connected
};

export default SocketService;
