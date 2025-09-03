// lib/supabase.js
import { createClient } from '@supabase/supabase-js';
import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { supabaseAnonKey, supabaseUrl } from '../constants';

// Replace these with your actual Supabase project URL and anon key

// Use AsyncStorage only on native (iOS/Android), fallback to default localStorage on web
const storage = Platform.OS === 'web' ? undefined : AsyncStorage;

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage,
    persistSession: true,
    detectSessionInUrl: false, // important for React Native Web
  },
});
