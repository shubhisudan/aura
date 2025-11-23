import { motion } from 'framer-motion'
import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

const Navbar = () => {
  const [scrolled, setScrolled] = useState(false)
  const [showLoginModal, setShowLoginModal] = useState(false)
  const [showSignupModal, setShowSignupModal] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const location = useLocation()
  const navigate = useNavigate()
  const { currentUser, login, signup, logout } = useAuth()

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Don't show navbar on dashboard page
  if (location.pathname === '/dashboard') {
    return null
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      setShowLoginModal(false)
      setEmail('')
      setPassword('')
      navigate('/dashboard')
    } catch (err) {
      setError(err.message || 'Failed to sign in')
    } finally {
      setLoading(false)
    }
  }

  const handleSignup = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await signup(email, password)
      
      // Wait a moment for token to be stored
      await new Promise(resolve => setTimeout(resolve, 500))
      
      // Verify token is stored
      const token = localStorage.getItem('firebase_id_token')
      if (!token) {
        console.error('Token not found after signup!')
        setError('Signup successful but token not stored. Please try logging in.')
        return
      }
      
      console.log('✅ Token verified after signup, navigating to dashboard...')
      setShowSignupModal(false)
      setEmail('')
      setPassword('')
      navigate('/dashboard')
    } catch (err) {
      console.error('Signup error:', err)
      setError(err.message || 'Failed to sign up')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = async () => {
    try {
      await logout()
      navigate('/')
    } catch (err) {
      console.error('Logout error:', err)
    }
  }

  return (
    <>
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled ? 'glass-effect py-4' : 'bg-transparent py-6'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
          <div className="flex items-center justify-between">
            <Link to="/">
              <motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center space-x-2 cursor-pointer"
              >
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                  <span className="text-xl font-bold">A</span>
                </div>
                <span className="text-2xl font-bold gradient-text">Aura</span>
              </motion.div>
            </Link>

            <div className="flex items-center space-x-4">
              {currentUser ? (
                <>
                  <span className="text-sm text-gray-300">{currentUser.email}</span>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleLogout}
                    className="px-6 py-2 text-sm font-medium text-gray-300 hover:text-white transition-colors"
                  >
                    Sign Out
                  </motion.button>
                  <Link to="/dashboard">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium text-sm hover:from-indigo-600 hover:to-purple-700 transition-all shadow-lg shadow-indigo-500/50"
                    >
                      Dashboard
                    </motion.button>
                  </Link>
                </>
              ) : (
                <>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowLoginModal(true)}
                    className="px-6 py-2 text-sm font-medium text-gray-300 hover:text-white transition-colors"
                  >
                    Sign In
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowSignupModal(true)}
                    className="px-6 py-2 text-sm font-medium text-gray-300 hover:text-white transition-colors"
                  >
                    Sign Up
                  </motion.button>
                  <Link to="/dashboard">
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium text-sm hover:from-indigo-600 hover:to-purple-700 transition-all shadow-lg shadow-indigo-500/50"
                    >
                      Dashboard
                    </motion.button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      </motion.nav>

      {/* Login Modal */}
      {showLoginModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-effect rounded-2xl p-8 w-full max-w-md border border-white/10"
          >
            <h2 className="text-2xl font-bold text-white mb-6">Sign In</h2>
            <form onSubmit={handleLogin} className="space-y-4">
              {error && (
                <div className="p-4 rounded-lg bg-red-500/20 border border-red-500/30 text-red-400 text-sm space-y-2">
                  <div className="font-semibold">{error}</div>
                  {error.includes('Email/Password authentication') && (
                    <a
                      href="https://console.firebase.google.com/project/aura-6d744/authentication/providers"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block mt-2 text-red-300 hover:text-red-200 underline text-xs"
                    >
                      → Click here to enable Email/Password in Firebase Console
                    </a>
                  )}
                </div>
              )}
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-lg bg-dark-card border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50"
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-lg bg-dark-card border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50"
              />
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowLoginModal(false)
                    setError('')
                    setEmail('')
                    setPassword('')
                  }}
                  className="flex-1 px-4 py-3 rounded-lg bg-dark-card border border-white/10 text-white hover:bg-dark-card/80 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-3 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  {loading ? 'Signing in...' : 'Sign In'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Signup Modal */}
      {showSignupModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-effect rounded-2xl p-8 w-full max-w-md border border-white/10"
          >
            <h2 className="text-2xl font-bold text-white mb-6">Sign Up</h2>
            <form onSubmit={handleSignup} className="space-y-4">
              {error && (
                <div className="p-4 rounded-lg bg-red-500/20 border border-red-500/30 text-red-400 text-sm space-y-2">
                  <div className="font-semibold">{error}</div>
                  {error.includes('Email/Password authentication') && (
                    <a
                      href="https://console.firebase.google.com/project/aura-6d744/authentication/providers"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block mt-2 text-red-300 hover:text-red-200 underline text-xs"
                    >
                      → Click here to enable Email/Password in Firebase Console
                    </a>
                  )}
                </div>
              )}
              <input
                type="email"
                placeholder="Email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full px-4 py-3 rounded-lg bg-dark-card border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50"
              />
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="w-full px-4 py-3 rounded-lg bg-dark-card border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50"
              />
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowSignupModal(false)
                    setError('')
                    setEmail('')
                    setPassword('')
                  }}
                  className="flex-1 px-4 py-3 rounded-lg bg-dark-card border border-white/10 text-white hover:bg-dark-card/80 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-3 rounded-lg bg-gradient-to-r from-indigo-500 to-purple-600 text-white font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
                >
                  {loading ? 'Signing up...' : 'Sign Up'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </>
  )
}

export default Navbar

