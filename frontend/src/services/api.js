/** API service for backend communication */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000'

// Helper to get fresh Firebase token
async function getAuthToken() {
  try {
    // Try to get fresh token from Firebase auth
    const { auth } = await import('../config/firebase')
    
    if (auth && auth.currentUser) {
      try {
        // Get fresh token (Firebase automatically refreshes if needed)
        const token = await auth.currentUser.getIdToken()
        // Update localStorage
        localStorage.setItem('firebase_id_token', token)
        console.log('✅ Got fresh token from Firebase auth, length:', token.length)
        return token
      } catch (error) {
        console.error('Error getting Firebase token from currentUser:', error)
      }
    } else {
      console.warn('⚠️ auth.currentUser is null, user may not be logged in')
    }
  } catch (error) {
    console.error('Error importing Firebase auth:', error)
  }
  
  // Fallback to localStorage
  const storedToken = localStorage.getItem('firebase_id_token') || localStorage.getItem('access_token')
  if (storedToken) {
    console.log('📦 Using stored token from localStorage, length:', storedToken.length)
  } else {
    console.warn('⚠️ No token found in localStorage')
  }
  return storedToken
}

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`
    // Get fresh Firebase token
    const token = await getAuthToken()
    
    if (!token) {
      console.warn('No authentication token available. User may need to log in.')
      throw new Error('Not authenticated. Please log in.')
    }
    
    console.log('Making API request to:', url, 'with token:', token ? token.substring(0, 20) + '...' : 'NO TOKEN')
    console.log('Request method:', options.method || 'GET')
    if (options.body) {
      console.log('Request body:', typeof options.body === 'string' ? options.body.substring(0, 200) : JSON.stringify(options.body).substring(0, 200))
    }
    
    const config = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
    }

    try {
      const response = await fetch(url, config)
      
      console.log('Response status:', response.status, response.statusText)
      
      if (!response.ok) {
        if (response.status === 401) {
          console.error('Authentication failed. Token may be invalid or expired.')
          // Clear invalid token
          localStorage.removeItem('firebase_id_token')
          throw new Error('Authentication failed. Please log in again.')
        }
        const errorText = await response.text()
        console.error('Error response body:', errorText)
        let error
        try {
          error = JSON.parse(errorText)
        } catch {
          error = { detail: errorText || response.statusText }
        }
        throw new Error(error.detail || `HTTP error! status: ${response.status}`)
      }

      const responseData = await response.json()
      console.log('Response data:', responseData)
      return responseData
    } catch (error) {
      console.error('API request failed:', error)
      console.error('Error details:', {
        message: error.message,
        stack: error.stack,
        endpoint: url,
        method: options.method || 'GET'
      })
      throw error
    }
  }

  async uploadFile(endpoint, file, options = {}) {
    const url = `${this.baseURL}${endpoint}`
    // Get fresh Firebase token
    const token = await getAuthToken()
    
    const formData = new FormData()
    formData.append('file', file)

    const config = {
      method: 'POST',
      body: formData,
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
    }

    try {
      const response = await fetch(url, config)
      
      if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: response.statusText }))
        throw new Error(error.detail || `HTTP error! status: ${response.status}`)
      }

      return await response.json()
    } catch (error) {
      console.error('File upload failed:', error)
      throw error
    }
  }

  // Voice API
  async uploadVoice(audioFile) {
    return this.uploadFile('/voice/upload', audioFile)
  }

  // Dashboard API
  async getTransactions(limit = 10) {
    return this.request(`/dashboard/transactions?limit=${limit}`)
  }

  async getFinancialSummary() {
    return this.request('/dashboard/summary')
  }

  async getStockQuote(symbol) {
    return this.request(`/dashboard/stocks/${symbol}`)
  }

  async getPortfolioAnalysis() {
    return this.request('/dashboard/portfolio')
  }

  async getConnectorStatus() {
    return this.request('/dashboard/connectors/status')
  }

  // Chat API
  async sendChatMessage(message, sessionId = null) {
    console.log('📤 Sending chat message:', { message: message.substring(0, 100), sessionId })
    const payload = { message, session_id: sessionId }
    console.log('📤 Chat payload:', payload)
    return this.request('/chat/message', {
      method: 'POST',
      body: JSON.stringify(payload),
    })
  }

  // Auth API - These are now handled by Firebase Auth, but kept for backward compatibility
  // The backend will verify Firebase tokens instead
  async signup(email, password, fullName = null) {
    // This endpoint is now optional - Firebase handles signup
    // But we can still call it to create a user record in our database
    return this.request('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password, full_name: fullName }),
    })
  }

  async login(email, password) {
    // This endpoint is now optional - Firebase handles login
    // But we can still call it to sync user data
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    })
  }

  // Voice Biometric Auth
  async enrollVoice(audioFile) {
    return this.uploadFile('/auth/voice/enroll', audioFile)
  }

  async verifyVoice(email, password, audioFile) {
    const formData = new FormData()
    formData.append('file', audioFile)
    formData.append('email', email)
    formData.append('password', password)

    const url = `${this.baseURL}/auth/voice/verify`
    // Get fresh Firebase token
    const token = await getAuthToken()
    
    const config = {
      method: 'POST',
      body: formData,
      headers: {
        ...(token && { Authorization: `Bearer ${token}` }),
      },
    }

    try {
      const response = await fetch(url, config)
      if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: response.statusText }))
        throw new Error(error.detail || `HTTP error! status: ${response.status}`)
      }
      return await response.json()
    } catch (error) {
      console.error('Voice verification failed:', error)
      throw error
    }
  }
}

export default new ApiService()

