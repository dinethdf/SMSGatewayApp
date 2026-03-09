import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

const StatusBadge = ({ isConnected }) => {
    return (
        <View style={[styles.container, isConnected ? styles.connectedBg : styles.disconnectedBg]}>
            <View style={[styles.dot, isConnected ? styles.connectedDot : styles.disconnectedDot]} />
            <Text style={[styles.text, isConnected ? styles.connectedText : styles.disconnectedText]}>
                {isConnected ? 'Connected' : 'Disconnected'}
            </Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        marginTop: 8,
    },
    connectedBg: {
        backgroundColor: '#DEF7EC',
    },
    disconnectedBg: {
        backgroundColor: '#FDE8E8',
    },
    dot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        marginRight: 8,
    },
    connectedDot: {
        backgroundColor: '#046C4E',
    },
    disconnectedDot: {
        backgroundColor: '#9B1C1C',
    },
    text: {
        fontWeight: 'bold',
        fontSize: 14,
    },
    connectedText: {
        color: '#046C4E',
    },
    disconnectedText: {
        color: '#9B1C1C',
    },
});

export default StatusBadge;
