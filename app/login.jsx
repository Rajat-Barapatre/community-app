import { Alert, Pressable, StyleSheet, Text, View, StatusBar } from 'react-native'
import React, { useState } from 'react'
import ScreenWrapper from '../components/ScreenWrapper'
import Icon from '../assets/icons'
import BackButton from '../components/BackButton'
import { useRouter } from 'expo-router'
import { hp, wp } from '../helpers/common'
import { theme } from '../constants/theme'
import Input from '../components/Input'
import Button from '../components/Button'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'

const Login = () => {
    const router = useRouter();
    const { setAuth } = useAuth(); // get setAuth from context
    // State for inputs
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const onSubmit = async () => {
        if (!email.trim() || !password.trim()) {
            Alert.alert('Login', 'Please fill all the fields!');
            return;
        }

        setLoading(true);

        const { error } = await supabase.auth.signInWithPassword({
            email: email.trim(),
            password: password.trim(),
        });
if (data?.user) {
  setAuth(data.user); // 👈 this ensures user_metadata flows into context
}
        setLoading(false);

        if (error) {
            Alert.alert('Login Error', error.message);
        } else {
            Alert.alert('Login', 'Successfully logged in!');
            // Navigate to home/dashboard
            // router.push('home');
        }
    }

    return (
        <ScreenWrapper>
            <StatusBar style="dark" />
            <View style={styles.container}>
                <BackButton router={router} />

                <View>
                    <Text style={styles.welcomeText}>Hey,</Text> 
                    <Text style={styles.welcomeText}>Welcome Back</Text>
                </View>

                <View style={styles.form}>
                    <Text style={{ fontSize: hp(1.5), color: theme.colors.text }}>Please login to continue</Text>

                    <Input
                        icon={<Icon name="mail" size={26} strokeWidth={1.6}/>}
                        placeholder="Enter Your Email"
                        value={email}
                        onChangeText={setEmail}
                    />
                    <Input
                        icon={<Icon name="lock" size={26} strokeWidth={1.6}/>}
                        placeholder="Enter Your Password"
                        secureTextEntry
                        value={password}
                        onChangeText={setPassword}
                    />

                    <Text style={styles.forgotPassword}>Forget Password</Text>

                    <Button title="Login" loading={loading} onPress={onSubmit} />
                </View>

                <View style={styles.footer}>
                    <Text style={styles.footerText}>Don't have an account? </Text>
                    <Pressable onPress={() => router.push('signUp')}>
                        <Text style={[styles.footerText,{color : theme.colors.primaryDark, fontWeight: theme.fonts.semibold}]}>
                            Sign Up
                        </Text>
                    </Pressable>
                </View>
            </View>
        </ScreenWrapper>
    )
}

export default Login

const styles = StyleSheet.create({
    container: {
        flex: 1,
        gap: 45,
        paddingHorizontal: wp(5),
    },
    welcomeText: {
        fontSize: hp(4),
        fontWeight: theme.fonts.bold,
        color: theme.colors.text,
    },
    form: {
        gap: 25,
    },
    forgotPassword: {
        textAlign: 'right',
        fontWeight: theme.fonts.semibold,
        color: theme.colors.text
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 5,
    },
    footerText: {
        textAlign: 'center',
        color: theme.colors.text,
        fontSize: hp(1.6)
    }
})
