import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const MessageLogItem = ({ phone, status, timestamp }) => {
    const isSent = status === 'sent';

    const formatTimeAgo = (dateStr) => {
        if (!dateStr) return '';
        const date = new Date(dateStr);
        const seconds = Math.floor((new Date() - date) / 1000);

        if (seconds < 60) return `${seconds}s ago`;
        const minutes = Math.floor(seconds / 60);
        if (minutes < 60) return `${minutes}m ago`;
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return `${hours}h ago`;
        const days = Math.floor(hours / 24);
        return `${days}d ago`;
    };

    return (
        <View style={[styles.container, isSent ? styles.sentBorder : styles.failedBorder]}>
            <View style={styles.leftCol}>
                <Text style={styles.phoneText}>{phone}</Text>
                <Text style={[styles.statusText, isSent ? styles.sentText : styles.failedText]}>
                    {isSent ? 'Sent Successfully' : 'Failed to Send'}
                </Text>
            </View>
            <View style={styles.rightCol}>
                <Text style={styles.timeText}>{formatTimeAgo(timestamp)}</Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        backgroundColor: '#FFFFFF',
        padding: 16,
        marginVertical: 4,
        marginHorizontal: 16,
        borderRadius: 8,
        borderLeftWidth: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    sentBorder: {
        borderLeftColor: '#10B981',
    },
    failedBorder: {
        borderLeftColor: '#EF4444',
    },
    leftCol: {
        flex: 1,
    },
    rightCol: {
        justifyContent: 'center',
        alignItems: 'flex-end',
    },
    phoneText: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#1F2937',
        marginBottom: 4,
    },
    statusText: {
        fontSize: 14,
        fontWeight: '500',
    },
    sentText: {
        color: '#10B981',
    },
    failedText: {
        color: '#EF4444',
    },
    timeText: {
        fontSize: 12,
        color: '#6B7280',
    },
});

export default MessageLogItem;
