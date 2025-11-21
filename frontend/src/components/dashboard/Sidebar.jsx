import { motion } from 'framer-motion'
import { useNavigate } from 'react-router-dom'

const Sidebar = ({ activeView, setActiveView }) => {
  const navigate = useNavigate()

  const menuItems = [
    { id: 'dashboard', icon: '📊', label: 'Dashboard' },
    { id: 'transactions', icon: '💸', label: 'Transactions' },
    { id: 'documents', icon: '📄', label: 'Documents' },
    { id: 'analytics', icon: '📈', label: 'Analytics' },
    { id: 'calendar', icon: '📅', label: 'Calendar' },
    { id: 'notifications', icon: '🔔', label: 'Notifications' },
    { id: 'settings', icon: '⚙️', label: 'Settings' },
  ]

  return (
    <motion.div
      initial={{ x: -100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="fixed left-0 top-0 h-full w-20 bg-dark-surface border-r border-white/10 flex flex-col items-center py-6 z-50"
    >
      {/* Logo */}
      <motion.div
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => navigate('/')}
        className="w-12 h-12 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mb-8 cursor-pointer"
      >
        <span className="text-xl font-bold">A</span>
      </motion.div>

      {/* Menu Items */}
      <div className="flex flex-col gap-4 flex-1">
        {menuItems.map((item) => (
          <motion.div
            key={item.id}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setActiveView(item.id)}
            className={`relative w-12 h-12 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
              activeView === item.id
                ? 'bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/50'
                : 'bg-dark-card hover:bg-dark-card/80'
            }`}
            title={item.label}
          >
            <span className="text-xl">{item.icon}</span>
            {activeView === item.id && (
              <motion.div
                layoutId="activeIndicator"
                className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-white rounded-r-full"
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              />
            )}
          </motion.div>
        ))}
        
        {/* Assistant Buttons */}
        <div className="pt-4 border-t border-white/10">
          <motion.div
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setActiveView('voice')}
            className={`relative w-12 h-12 rounded-xl flex items-center justify-center cursor-pointer transition-all mb-4 ${
              activeView === 'voice'
                ? 'bg-gradient-to-br from-red-500 to-pink-600 shadow-lg shadow-red-500/50'
                : 'bg-dark-card hover:bg-dark-card/80'
            }`}
            title="Voice Assistant"
          >
            <span className="text-xl">🎤</span>
            {activeView === 'voice' && (
              <motion.div
                layoutId="activeIndicator"
                className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-white rounded-r-full"
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              />
            )}
          </motion.div>
          <motion.div
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => setActiveView('chat')}
            className={`relative w-12 h-12 rounded-xl flex items-center justify-center cursor-pointer transition-all ${
              activeView === 'chat'
                ? 'bg-gradient-to-br from-green-500 to-emerald-600 shadow-lg shadow-green-500/50'
                : 'bg-dark-card hover:bg-dark-card/80'
            }`}
            title="Chat Assistant"
          >
            <span className="text-xl">💬</span>
            {activeView === 'chat' && (
              <motion.div
                layoutId="activeIndicator"
                className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-8 bg-white rounded-r-full"
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              />
            )}
          </motion.div>
        </div>
      </div>

      {/* User Profile */}
      <motion.div
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => {
          const userId = 'USER-2024-001'
          alert(`User ID: ${userId}\nName: John Doe\nEmail: john.doe@example.com`)
        }}
        className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center cursor-pointer relative group"
        title="User Profile - Click to view"
      >
        <span className="text-lg">👤</span>
        <div className="absolute -right-2 -top-2 w-3 h-3 bg-green-400 rounded-full border-2 border-dark-surface opacity-0 group-hover:opacity-100 transition-opacity" />
      </motion.div>
    </motion.div>
  )
}

export default Sidebar


