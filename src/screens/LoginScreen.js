import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity, ActivityIndicator, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import AuthService from '../services/AuthService';
import LoadingButton from '../components/LoadingButton';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StorageKeys } from '../storage/StorageKeys';

const LoginScreen = ({ navigation }) => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        checkLogin();
    }, []);

    const checkLogin = async () => {
        const isLoggedIn = await AuthService.isLoggedIn();
        if (isLoggedIn) {
            navigation.replace('AppTabs');
        } else {
            setInitialLoading(false);
        }
    };

    const handleLogin = async () => {
        if (!email.includes('@')) {
            setError('Please enter a valid email address');
            return;
        }
        if (!password) {
            setError('Password cannot be empty');
            return;
        }

        setError(null);
        setLoading(true);

        const result = await AuthService.login(email, password);
        setLoading(false);

        if (result.success) {
            navigation.replace('AppTabs');
        } else {
            setError(result.error || 'Invalid email or password');
        }
    };

    if (initialLoading) {
        return (
            <View style={styles.centered}>
                <ActivityIndicator size="large" color="#1E40AF" />
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <View style={styles.logoContainer}>
                    <Text style={styles.logoText}>SMS</Text>
                </View>
                <Text style={styles.title}>SMS Gateway</Text>
                <Text style={styles.subtitle}>Business Messaging Platform</Text>
            </View>

            <View style={styles.form}>
                <View style={styles.inputContainer}>
                    <TextInput
                        style={styles.input}
                        placeholder="Email Address"
                        keyboardType="email-address"
                        autoCapitalize="none"
                        value={email}
                        onChangeText={(text) => { setEmail(text); setError(null); }}
                    />
                </View>

                <View style={[styles.inputContainer, styles.passwordContainer]}>
                    <TextInput
                        style={styles.passwordInput}
                        placeholder="Password"
                        secureTextEntry={!showPassword}
                        value={password}
                        onChangeText={(text) => { setPassword(text); setError(null); }}
                    />
                    <TouchableOpacity onPress={() => setShowPassword(!showPassword)} style={styles.toggleBtn}>
                        <Text style={styles.toggleText}>{showPassword ? 'Hide' : 'Show'}</Text>
                    </TouchableOpacity>
                </View>

                {error ? <Text style={styles.errorText}>{error}</Text> : null}

                <LoadingButton
                    title="Login"
                    onPress={handleLogin}
                    loading={loading}
                    style={styles.loginBtn}
                />

                <TouchableOpacity style={styles.settingsBtn} onPress={() => navigation.navigate('Settings')}>
                    <Text style={styles.settingsText}>Configure Server URL</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
    },
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        paddingHorizontal: 24,
    },
    header: {
        alignItems: 'center',
        marginTop: 60,
        marginBottom: 40,
    },
    logoContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#1E40AF',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    logoText: {
        color: '#FFFFFF',
        fontSize: 24,
        fontWeight: 'bold',
    },
    title: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#1E40AF',
        marginBottom: 8,
    },
    subtitle: {
        fontSize: 14,
        color: '#6B7280',
    },
    form: {
        width: '100%',
    },
    inputContainer: {
        marginBottom: 16,
    },
    input: {
        backgroundColor: '#F3F4F6',
        borderRadius: 8,
        padding: 16,
        fontSize: 16,
        color: '#1F2937',
    },
    passwordContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F3F4F6',
        borderRadius: 8,
    },
    passwordInput: {
        flex: 1,
        padding: 16,
        fontSize: 16,
        color: '#1F2937',
    },
    toggleBtn: {
        padding: 16,
    },
    toggleText: {
        color: '#4B5563',
        fontWeight: 'bold',
    },
    errorText: {
        color: '#EF4444',
        marginBottom: 16,
        textAlign: 'center',
    },
    loginBtn: {
        marginTop: 8,
    },
    settingsBtn: {
        marginTop: 24,
        alignItems: 'center',
    },
    settingsText: {
        color: '#1E40AF',
        fontSize: 14,
        textDecorationLine: 'underline',
    }
});

export default LoginScreen;
