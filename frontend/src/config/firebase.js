import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getAnalytics } from 'firebase/analytics'

// Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyAiKaWypCL8ZAsTzXYoQhfm7iT-EXM3FUs",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "aura-6d744.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "aura-6d744",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "aura-6d744.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "609757259362",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:609757259362:web:c6ab402bc509eff47f133b",
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID || "G-B546XVP25J"
}

// Validate Firebase configuration
const requiredFields = ['apiKey', 'authDomain', 'projectId', 'appId']
const missingFields = requiredFields.filter(field => !firebaseConfig[field])

if (missingFields.length > 0) {
  console.error('Firebase configuration is incomplete. Missing fields:', missingFields)
  console.error('Current config:', {
    apiKey: firebaseConfig.apiKey ? '***' + firebaseConfig.apiKey.slice(-4) : 'MISSING',
    authDomain: firebaseConfig.authDomain || 'MISSING',
    projectId: firebaseConfig.projectId || 'MISSING',
    appId: firebaseConfig.appId || 'MISSING',
  })
}

// Initialize Firebase
let app
try {
  app = initializeApp(firebaseConfig)
  console.log('Firebase initialized successfully with project:', firebaseConfig.projectId)
} catch (error) {
  console.error('Failed to initialize Firebase:', error)
  throw error
}

// Initialize Firebase Authentication and get a reference to the service
let auth
try {
  auth = getAuth(app)
  console.log('Firebase Authentication initialized successfully')
} catch (error) {
  console.error('Failed to initialize Firebase Authentication:', error)
  throw error
}

// Verify auth is initialized
if (!auth) {
  console.error('Firebase Authentication failed to initialize. Please check your configuration.')
  throw new Error('Firebase Authentication initialization failed')
}

// Initialize Analytics (only in browser environment)
let analytics = null
if (typeof window !== 'undefined') {
  try {
    analytics = getAnalytics(app)
  } catch (error) {
    console.warn('Firebase Analytics initialization failed:', error)
  }
}

export { auth, analytics }
export default app

