import { motion } from 'framer-motion'

const RightSidebar = () => {
  const recentActivity = [
    { type: 'Shopping', amount: '-$800.00', date: '04 Jan 2024, 09:20 AM', icon: '🛍️', color: 'red' },
    { type: 'Sent to James', amount: '+$500.00', date: '03 Jan 2024, 10:40 AM', icon: '💸', color: 'green' },
    { type: 'Paypal Received', amount: '+$920.00', date: '02 Jan 2024, 11:21 PM', icon: '💰', color: 'green' },
    { type: 'Topup Game', amount: '-$240.00', date: '01 Jan 2024, 07:10 PM', icon: '🎮', color: 'red' },
  ]

  const quickContacts = [
    { name: 'FR', avatar: '👨', color: 'from-blue-500 to-cyan-500' },
    { name: 'BV', avatar: '👩', color: 'from-purple-500 to-pink-500' },
    { name: 'JD', avatar: '👨‍💼', color: 'from-indigo-500 to-purple-500' },
    { name: 'SM', avatar: '👩‍💼', color: 'from-pink-500 to-rose-500' },
  ]

  return (
    <div className="w-80 space-y-6">
      {/* User Profile */}
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5 }}
        className="flex justify-end"
      >
        <motion.div
          whileHover={{ scale: 1.1 }}
          className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center cursor-pointer"
        >
          <span className="text-xl">👤</span>
        </motion.div>
      </motion.div>

      {/* Your Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="glass-effect rounded-2xl p-6 border border-white/10 relative overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 via-purple-500/20 to-pink-500/20 opacity-50" />
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-6">
            <span className="text-sm text-gray-300">Platinum Card</span>
            <div className="text-2xl">💳</div>
          </div>
          <div className="mb-6">
            <p className="text-white text-xl font-mono tracking-wider mb-2">8779 9090 1010 2221</p>
            <div className="flex items-center justify-between text-sm text-gray-300">
              <span>Valid Thru 03/26</span>
              <span className="text-lg font-bold">VISA</span>
            </div>
          </div>
          <p className="text-white font-semibold">BARLY VALLENDITO</p>
        </div>
      </motion.div>

      {/* Send Again */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="glass-effect rounded-2xl p-6 border border-white/10"
      >
        <h3 className="text-lg font-bold text-white mb-4">Send Again</h3>
        <div className="flex items-center gap-3">
          {quickContacts.map((contact, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3, delay: 0.3 + index * 0.1 }}
              whileHover={{ scale: 1.1, y: -5 }}
              whileTap={{ scale: 0.9 }}
              className="flex flex-col items-center cursor-pointer group"
            >
              <div
                className={`w-14 h-14 rounded-full bg-gradient-to-br ${contact.color} flex items-center justify-center text-xl mb-2 shadow-lg group-hover:shadow-xl transition-shadow`}
              >
                {contact.avatar}
              </div>
              <span className="text-xs text-gray-400">{contact.name}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Recent Activity */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="glass-effect rounded-2xl p-6 border border-white/10"
      >
        <h3 className="text-lg font-bold text-white mb-4">Recent Activity</h3>
        <div className="space-y-4">
          {recentActivity.map((activity, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: 0.4 + index * 0.1 }}
              className="flex items-center justify-between p-3 rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-dark-card flex items-center justify-center text-lg">
                  {activity.icon}
                </div>
                <div>
                  <p className="text-white text-sm font-medium">{activity.type}</p>
                  <p className="text-gray-400 text-xs">{activity.date}</p>
                </div>
              </div>
              <span
                className={`font-semibold ${
                  activity.color === 'green' ? 'text-green-400' : 'text-red-400'
                }`}
              >
                {activity.amount}
              </span>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}

export default RightSidebar


