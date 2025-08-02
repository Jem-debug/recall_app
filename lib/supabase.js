import AsyncStorage from '@react-native-async-storage/async-storage'
import { createClient } from '@supabase/supabase-js'
const supabaseUrl = 'https://yplmjzltloatacwpsdfq.supabase.co'
const supabaseAnonKey = 
'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlwbG1qemx0bG9hdGFjd3BzZGZxIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NDU1NzQzMzAsImV4cCI6MjA2MTE1MDMzMH0.PQhE93-_3bAdBoePXeMg3GWLs8gzNvCoDAlw1jMfeJA'

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
})