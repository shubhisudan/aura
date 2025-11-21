import { motion } from 'framer-motion'
import { useState } from 'react'

const Calendar = () => {
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [view, setView] = useState('month')

  const events = [
    {
      id: 1,
      title: 'Q4 Financial Review Meeting',
      date: '2024-01-15',
      time: '10:00 AM',
      type: 'Meeting',
      source: 'Oracle',
      description: 'Quarterly financial review using Oracle Financial Services data',
      attendees: ['Finance Team', 'Management'],
      location: 'Conference Room A'
    },
    {
      id: 2,
      title: 'Tax Filing Deadline',
      date: '2024-01-20',
      time: 'All Day',
      type: 'Deadline',
      source: 'Manual',
      description: 'Annual tax filing deadline for 2023',
      priority: 'High'
    },
    {
      id: 3,
      title: 'Revenue Dashboard Presentation',
      date: '2024-01-18',
      time: '2:00 PM',
      type: 'Presentation',
      source: 'Tableau',
      description: 'Present revenue analytics from Tableau dashboards',
      attendees: ['Stakeholders', 'Analytics Team']
    },
    {
      id: 4,
      title: 'Razorpay Payment Reconciliation',
      date: '2024-01-12',
      time: '11:00 AM',
      type: 'Task',
      source: 'Razorpay',
      description: 'Monthly payment reconciliation from Razorpay',
      priority: 'Medium'
    },
    {
      id: 5,
      title: 'Snowflake Data Sync Review',
      date: '2024-01-16',
      time: '3:30 PM',
      type: 'Review',
      source: 'Snowflake',
      description: 'Review data synchronization from Snowflake warehouse',
      attendees: ['Data Team']
    },
    {
      id: 6,
      title: 'Budget Planning Session',
      date: '2024-01-22',
      time: '9:00 AM',
      type: 'Meeting',
      source: 'Oracle',
      description: 'Annual budget planning using Oracle Financial Services',
      attendees: ['Finance Team', 'Department Heads']
    },
    {
      id: 7,
      title: 'Invoice Payment Due',
      date: '2024-01-14',
      time: 'All Day',
      type: 'Payment',
      source: 'Razorpay',
      description: 'Payment due for invoice INV-2024-001',
      amount: 5000,
      priority: 'High'
    },
    {
      id: 8,
      title: 'Tableau Dashboard Update',
      date: '2024-01-17',
      time: '1:00 PM',
      type: 'Task',
      source: 'Tableau',
      description: 'Update revenue analysis dashboard in Tableau',
      priority: 'Medium'
    }
  ]

  const getEventsForDate = (date) => {
    return events.filter(e => e.date === date)
  }

  const upcomingEvents = events
    .filter(e => new Date(e.date) >= new Date())
    .sort((a, b) => new Date(a.date) - new Date(b.date))
    .slice(0, 5)

  const todayEvents = getEventsForDate(selectedDate)

  const getEventColor = (type) => {
    switch (type) {
      case 'Meeting': return 'from-blue-500 to-cyan-500'
      case 'Deadline': return 'from-red-500 to-pink-500'
      case 'Presentation': return 'from-purple-500 to-pink-500'
      case 'Task': return 'from-yellow-500 to-orange-500'
      case 'Review': return 'from-green-500 to-emerald-500'
      case 'Payment': return 'from-indigo-500 to-purple-500'
      default: return 'from-gray-500 to-gray-600'
    }
  }

  const getEventIcon = (type) => {
    switch (type) {
      case 'Meeting': return '👥'
      case 'Deadline': return '⏰'
      case 'Presentation': return '📊'
      case 'Task': return '✓'
      case 'Review': return '🔍'
      case 'Payment': return '💳'
      default: return '📅'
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
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">Calendar</h1>
          <p className="text-gray-400 text-sm sm:text-base">Manage your financial events and deadlines</p>
        </div>
        <div className="flex gap-3">
          <select
            value={view}
            onChange={(e) => setView(e.target.value)}
            className="px-4 py-2 rounded-xl bg-dark-card border border-white/10 text-white text-sm focus:outline-none focus:border-indigo-500/50"
          >
            <option value="month">Month</option>
            <option value="week">Week</option>
            <option value="day">Day</option>
          </select>
          <button className="px-4 py-2 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-semibold hover:opacity-90 transition-opacity">
            + New Event
          </button>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar View */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="lg:col-span-2 glass-effect rounded-2xl p-6 border border-white/10"
        >
          <div className="mb-6">
            <h3 className="text-xl font-bold text-white mb-4">January 2024</h3>
            <div className="grid grid-cols-7 gap-2 mb-2">
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} className="text-center text-sm text-gray-400 font-semibold py-2">
                  {day}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: 31 }, (_, i) => {
                const date = `2024-01-${String(i + 1).padStart(2, '0')}`
                const dayEvents = getEventsForDate(date)
                const isToday = date === selectedDate
                const isSelected = date === selectedDate
                
                return (
                  <motion.button
                    key={i}
                    onClick={() => setSelectedDate(date)}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className={`aspect-square rounded-lg p-2 text-sm transition-all ${
                      isSelected
                        ? 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white'
                        : isToday
                        ? 'bg-indigo-500/20 text-white border border-indigo-500/50'
                        : 'bg-dark-card text-gray-300 hover:bg-dark-card/80 border border-white/10'
                    }`}
                  >
                    <div className="font-semibold mb-1">{i + 1}</div>
                    {dayEvents.length > 0 && (
                      <div className="flex gap-1 justify-center">
                        {dayEvents.slice(0, 3).map((e, idx) => (
                          <div
                            key={idx}
                            className={`w-1.5 h-1.5 rounded-full ${
                              isSelected ? 'bg-white' : 'bg-indigo-400'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </motion.button>
                )
              })}
            </div>
          </div>
        </motion.div>

        {/* Today's Events */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-6"
        >
          <div className="glass-effect rounded-2xl p-6 border border-white/10">
            <h3 className="text-xl font-bold text-white mb-4">Selected Date Events</h3>
            {todayEvents.length > 0 ? (
              <div className="space-y-3">
                {todayEvents.map((event) => (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className={`p-4 rounded-xl bg-gradient-to-br ${getEventColor(event.type)} border border-white/20`}
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xl">{getEventIcon(event.type)}</span>
                        <span className="text-white font-semibold text-sm">{event.title}</span>
                      </div>
                    </div>
                    <p className="text-white/80 text-xs mb-2">{event.time}</p>
                    <p className="text-white/70 text-xs mb-2">{event.description}</p>
                    {event.source && (
                      <span className="inline-block px-2 py-1 bg-white/20 rounded text-xs text-white">
                        {event.source}
                      </span>
                    )}
                  </motion.div>
                ))}
              </div>
            ) : (
              <p className="text-gray-400 text-sm">No events scheduled for this date</p>
            )}
          </div>

          <div className="glass-effect rounded-2xl p-6 border border-white/10">
            <h3 className="text-xl font-bold text-white mb-4">Upcoming Events</h3>
            <div className="space-y-3">
              {upcomingEvents.map((event) => (
                <motion.div
                  key={event.id}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="p-3 rounded-xl bg-dark-card border border-white/10 hover:border-indigo-500/50 transition-all cursor-pointer"
                >
                  <div className="flex items-start justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{getEventIcon(event.type)}</span>
                      <span className="text-white font-semibold text-sm">{event.title}</span>
                    </div>
                  </div>
                  <p className="text-gray-400 text-xs mb-1">{event.date} • {event.time}</p>
                  <p className="text-gray-500 text-xs truncate">{event.description}</p>
                  {event.source && (
                    <span className="inline-block px-2 py-1 bg-white/5 rounded text-xs text-gray-400 mt-2">
                      {event.source}
                    </span>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}

export default Calendar

