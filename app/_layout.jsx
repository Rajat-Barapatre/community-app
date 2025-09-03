import { View, Text } from 'react-native'
import React, { useEffect } from 'react'
import { Stack, useRouter } from 'expo-router'
import { AuthProvider, useAuth } from '../context/AuthContext'
import { supabase } from '../lib/supabase'
import { getUserData } from '../services/userService'
import { CardStyleInterpolators } from '@react-navigation/stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler'
import { LogBox } from "react-native";
LogBox.ignoreAllLogs(true); 
LogBox.ignoreLogs([
  "email is not defined", 
  "Changing numColumns on the fly",
]);
const _layout = () => {
    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
      <AuthProvider>
        <MainLayout />
      </AuthProvider>
    </GestureHandlerRootView>
    )
}

const MainLayout = () => {
    const { setAuth ,setUserData} = useAuth();
    const router = useRouter();
    
    useEffect(() => {
        supabase.auth.onAuthStateChange((_event, session) => {
            // console.log('session user:', session?.user);
            if (session?.user) {
                setAuth(session.user);
                updateUserData(session?.user, session?.user?.email);
                router.replace('/home');
            } else {
                setAuth(null);
                router.replace('/welcome');
            }
        });
    }, []);

    const updateUserData = async (user)=>{
        let res = await getUserData(user?.id);
        // console.log('get user data',res);
        if(res.success){
            setUserData({...res.data,email})
        }
    }
    return (
        <Stack
            screenOptions={{
                headerShown: false
            }}
        >
           <Stack.Screen
  name="(main)/postDetails"
  options={{
    presentation: 'modal',
    stackAnimation: 'slide_from_bottom', // ✅ works on both iOS & Android
    headerShown: false,
  }}
/>
            </Stack>
    )
}

export default _layout