import { createContext, useContext, useEffect, useState } from 'react'
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  updateProfile,
} from 'firebase/auth'
import { auth } from '../config/firebase'

const AuthContext = createContext({})

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [idToken, setIdToken] = useState(null)

  const signup = async (email, password, displayName = null) => {
    try {
      // Verify auth is available
      if (!auth) {
        throw new Error('Firebase Authentication is not initialized. Please check your Firebase configuration.')
      }

      console.log('Attempting to sign up with email:', email)
      console.log('Auth object:', auth ? 'Available' : 'Not available')
      console.log('Auth app:', auth?.app?.name || 'Unknown')
      
      const userCredential = await createUserWithEmailAndPassword(auth, email, password)
      console.log('User created successfully:', userCredential.user.email)
      
      if (displayName) {
        await updateProfile(userCredential.user, { displayName })
      }
      
      // Get token and store it
      const token = await userCredential.user.getIdToken()
      console.log('Token obtained, length:', token.length)
      console.log('Token preview:', token.substring(0, 20) + '...')
      
      // Store in both state and localStorage
      setIdToken(token)
      localStorage.setItem('firebase_id_token', token)
      
      // Verify it was stored
      const storedToken = localStorage.getItem('firebase_id_token')
      if (storedToken) {
        console.log('✅ Token stored successfully in localStorage')
      } else {
        console.error('❌ Token was NOT stored in localStorage!')
      }
      
      console.log('Signup successful! User:', userCredential.user.email)
      return userCredential
    } catch (error) {
      console.error('Signup error details:', {
        code: error.code,
        message: error.message,
        stack: error.stack
      })
      
      // Provide user-friendly error messages
      let errorMessage = 'Failed to create account'
      
      if (error.code === 'auth/configuration-not-found') {
        errorMessage = '⚠️ Email/Password authentication is NOT enabled in Firebase Console. Please enable it: 1) Go to https://console.firebase.google.com/project/aura-6d744/authentication/providers 2) Click "Email/Password" 3) Enable the toggle 4) Click Save. Then try again.'
      } else if (error.code === 'auth/email-already-in-use') {
        errorMessage = 'This email is already registered. Please sign in instead.'
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address. Please check your email.'
      } else if (error.code === 'auth/weak-password') {
        errorMessage = 'Password is too weak. Please use at least 6 characters.'
      } else if (error.code === 'auth/operation-not-allowed') {
        errorMessage = 'Email/Password authentication is not enabled. Please enable it in Firebase Console.'
      } else if (error.code === 'auth/network-request-failed') {
        errorMessage = 'Network error. Please check your internet connection.'
      } else if (error.message) {
        errorMessage = error.message
      }
      
      throw new Error(errorMessage)
    }
  }

  const login = async (email, password) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password)
      const token = await userCredential.user.getIdToken()
      setIdToken(token)
      localStorage.setItem('firebase_id_token', token)
      return userCredential
    } catch (error) {
      console.error('Login error:', error)
      // Provide user-friendly error messages
      let errorMessage = 'Failed to sign in'
      if (error.code === 'auth/user-not-found') {
        errorMessage = 'No account found with this email. Please sign up first.'
      } else if (error.code === 'auth/wrong-password') {
        errorMessage = 'Incorrect password. Please try again.'
      } else if (error.code === 'auth/invalid-email') {
        errorMessage = 'Invalid email address. Please check your email.'
      } else if (error.code === 'auth/user-disabled') {
        errorMessage = 'This account has been disabled. Please contact support.'
      } else if (error.code === 'auth/operation-not-allowed') {
        errorMessage = 'Email/Password authentication is not enabled. Please contact support.'
      } else if (error.code === 'auth/network-request-failed') {
        errorMessage = 'Network error. Please check your internet connection.'
      } else if (error.message) {
        errorMessage = error.message
      }
      throw new Error(errorMessage)
    }
  }

  const logout = async () => {
    await signOut(auth)
    setIdToken(null)
    localStorage.removeItem('firebase_id_token')
    localStorage.removeItem('access_token') // Remove old JWT token if exists
    localStorage.removeItem('refresh_token') // Remove old refresh token if exists
  }

  const resetPassword = async (email) => {
    await sendPasswordResetEmail(auth, email)
  }

  const refreshToken = async () => {
    if (currentUser) {
      const token = await currentUser.getIdToken(true) // Force refresh
      setIdToken(token)
      localStorage.setItem('firebase_id_token', token)
      return token
    }
    return null
  }

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      console.log('Auth state changed. User:', user ? user.email : 'null')
      setCurrentUser(user)
      if (user) {
        try {
          const token = await user.getIdToken()
          console.log('Got token from onAuthStateChanged, storing...')
          setIdToken(token)
          localStorage.setItem('firebase_id_token', token)
          
          // Verify storage
          const stored = localStorage.getItem('firebase_id_token')
          if (stored) {
            console.log('✅ Token stored in localStorage via onAuthStateChanged')
          } else {
            console.error('❌ Failed to store token in localStorage!')
          }
        } catch (error) {
          console.error('Error getting ID token:', error)
        }
      } else {
        console.log('No user, clearing token...')
        setIdToken(null)
        localStorage.removeItem('firebase_id_token')
      }
      setLoading(false)
    })

    return unsubscribe
  }, [])

  // Refresh token every 50 minutes (tokens expire after 1 hour)
  useEffect(() => {
    if (currentUser) {
      const interval = setInterval(() => {
        refreshToken()
      }, 50 * 60 * 1000) // 50 minutes

      return () => clearInterval(interval)
    }
  }, [currentUser])

  const value = {
    currentUser,
    idToken,
    signup,
    login,
    logout,
    resetPassword,
    refreshToken,
    loading,
  }

  return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>
}

