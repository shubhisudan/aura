import { motion } from 'framer-motion'
import { useState } from 'react'

const Notifications = () => {
  const [filter, setFilter] = useState('all')

  const notifications = [
    {
      id: 1,
      type: 'payment',
      title: 'Payment Received',
      message: 'Payment of $5,000 received from Client A via Razorpay',
      source: 'Razorpay',
      timestamp: '2 minutes ago',
      date: '2024-01-11',
      time: '09:15 AM',
      read: false,
      priority: 'high',
      action: 'View Transaction'
    },
    {
      id: 2,
      type: 'data',
      title: 'Snowflake Sync Complete',
      message: 'Data synchronization from Snowflake completed successfully. 125,000 records updated.',
      source: 'Snowflake',
      timestamp: '15 minutes ago',
      date: '2024-01-11',
      time: '09:00 AM',
      read: false,
      priority: 'medium',
      action: 'View Data'
    },
    {
      id: 3,
      type: 'alert',
      title: 'Low Balance Alert',
      message: 'Account balance below threshold. Current balance: $42,400.90',
      source: 'Oracle',
      timestamp: '1 hour ago',
      date: '2024-01-11',
      time: '08:15 AM',
      read: false,
      priority: 'high',
      action: 'View Balance'
    },
    {
      id: 4,
      type: 'update',
      title: 'Tableau Dashboard Updated',
      message: 'Revenue Analysis dashboard has been updated with latest data',
      source: 'Tableau',
      timestamp: '2 hours ago',
      date: '2024-01-11',
      time: '07:30 AM',
      read: true,
      priority: 'low',
      action: 'Open Dashboard'
    },
    {
      id: 5,
      type: 'deadline',
      title: 'Payment Due Reminder',
      message: 'Invoice INV-2024-001 payment due in 3 days. Amount: $1,200',
      source: 'Oracle',
      timestamp: '3 hours ago',
      date: '2024-01-11',
      time: '06:45 AM',
      read: true,
      priority: 'medium',
      action: 'Pay Now'
    },
    {
      id: 6,
      type: 'success',
      title: 'Oracle Connection Restored',
      message: 'Connection to Oracle Financial Services has been restored successfully',
      source: 'Oracle',
      timestamp: '5 hours ago',
      date: '2024-01-11',
      time: '04:30 AM',
      read: true,
      priority: 'low',
      action: 'View Status'
    },
    {
      id: 7,
      type: 'payment',
      title: 'Payment Failed',
      message: 'Payment of $850 to Vendor XYZ failed. Please retry or contact support.',
      source: 'Razorpay',
      timestamp: '6 hours ago',
      date: '2024-01-10',
      time: '11:20 PM',
      read: true,
      priority: 'high',
      action: 'Retry Payment'
    },
    {
      id: 8,
      type: 'data',
      title: 'New Data Available',
      message: 'New financial data available in Snowflake. 45,000 new records added.',
      source: 'Snowflake',
      timestamp: '1 day ago',
      date: '2024-01-10',
      time: '09:00 AM',
      read: true,
      priority: 'medium',
      action: 'Sync Data'
    },
    {
      id: 9,
      type: 'update',
      title: 'Tableau Report Generated',
      message: 'Monthly financial report has been generated and is ready for review',
      source: 'Tableau',
      timestamp: '1 day ago',
      date: '2024-01-10',
      time: '08:00 AM',
      read: true,
      priority: 'low',
      action: 'View Report'
    },
    {
      id: 10,
      type: 'alert',
      title: 'Budget Exceeded',
      message: 'Monthly expense budget exceeded by 15%. Current spending: $45,000',
      source: 'Oracle',
      timestamp: '2 days ago',
      date: '2024-01-09',
      time: '03:00 PM',
      read: true,
      priority: 'high',
      action: 'View Budget'
    }
  ]

  const filteredNotifications = notifications.filter(notif => {
    if (filter === 'all') return true
    if (filter === 'unread') return !notif.read
    if (filter === 'high') return notif.priority === 'high'
    return notif.type === filter
  })

  const unreadCount = notifications.filter(n => !n.read).length

  const getNotificationIcon = (type) => {
    switch (type) {
      case 'payment': return '💳'
      case 'data': return '📊'
      case 'alert': return '⚠️'
      case 'update': return '🔄'
      case 'deadline': return '⏰'
      case 'success': return '✅'
      default: return '🔔'
    }
  }

  const getNotificationColor = (type) => {
    switch (type) {
      case 'payment': return 'from-green-500 to-emerald-600'
      case 'data': return 'from-blue-500 to-cyan-600'
      case 'alert': return 'from-red-500 to-pink-600'
      case 'update': return 'from-purple-500 to-pink-600'
      case 'deadline': return 'from-yellow-500 to-orange-600'
      case 'success': return 'from-green-500 to-teal-600'
      default: return 'from-gray-500 to-gray-600'
    }
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return 'text-red-400 bg-red-500/20 border-red-500/30'
      case 'medium': return 'text-yellow-400 bg-yellow-500/20 border-yellow-500/30'
      case 'low': return 'text-blue-400 bg-blue-500/20 border-blue-500/30'
      default: return 'text-gray-400 bg-gray-500/20 border-gray-500/30'
    }
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">Notifications</h1>
          <p className="text-gray-400 text-sm sm:text-base">
            Stay updated with your financial activities and alerts
            {unreadCount > 0 && (
              <span className="ml-2 px-2 py-1 bg-red-500/20 text-red-400 rounded text-xs">
                {unreadCount} unread
              </span>
            )}
          </p>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 rounded-xl bg-dark-card border border-white/10 text-white text-sm hover:bg-dark-card/80 transition-colors">
            Mark All Read
          </button>
          <button className="px-4 py-2 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-semibold hover:opacity-90 transition-opacity">
            Clear All
          </button>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex flex-wrap gap-2"
      >
        {['all', 'unread', 'payment', 'data', 'alert', 'update', 'deadline', 'high'].map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              filter === f
                ? 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white'
                : 'bg-dark-card text-gray-300 hover:bg-dark-card/80 border border-white/10'
            }`}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </motion.div>

      {/* Notifications List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="space-y-3"
      >
        {filteredNotifications.map((notification, index) => (
          <motion.div
            key={notification.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 + index * 0.05 }}
            className={`glass-effect rounded-2xl p-6 border ${
              notification.read ? 'border-white/10' : 'border-indigo-500/50 bg-indigo-500/5'
            } hover:border-indigo-500/50 transition-all cursor-pointer`}
          >
            <div className="flex items-start gap-4">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${getNotificationColor(notification.type)} flex items-center justify-center text-xl flex-shrink-0`}>
                {getNotificationIcon(notification.type)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className={`font-semibold ${notification.read ? 'text-white' : 'text-white font-bold'}`}>
                        {notification.title}
                      </h3>
                      {!notification.read && (
                        <span className="w-2 h-2 rounded-full bg-indigo-400" />
                      )}
                      <span className={`px-2 py-0.5 rounded text-xs border ${getPriorityColor(notification.priority)}`}>
                        {notification.priority}
                      </span>
                    </div>
                    <p className="text-gray-400 text-sm mb-2">{notification.message}</p>
                    <div className="flex items-center gap-3 text-xs text-gray-500">
                      <span>{notification.timestamp}</span>
                      <span>•</span>
                      <span>{notification.date} {notification.time}</span>
                      <span>•</span>
                      <span className="px-2 py-0.5 bg-white/5 rounded">{notification.source}</span>
                    </div>
                  </div>
                </div>
                <button className="mt-3 px-4 py-2 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-sm font-medium hover:opacity-90 transition-opacity">
                  {notification.action}
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  )
}

export default Notifications

