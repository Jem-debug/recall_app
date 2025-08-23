import AsyncStorage from '@react-native-async-storage/async-storage'
import { createClient } from '@supabase/supabase-js'
const supabaseUrl = '9f903ce3-ac4c-4d2c-a83a-db1a96d78a2f' // Encrypted
const supabaseAnonKey = 
'b7345567-230e-40de-b7ee-7a375fe4322f' // Encrypted

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },

})
