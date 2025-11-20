import { motion } from 'framer-motion'
import { useState } from 'react'

const DashboardContent = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('This Week')

  // Mock chart data
  const chartData = [
    { day: 'Mon', amount: 200 },
    { day: 'Tue', amount: 350 },
    { day: 'Wed', amount: 280 },
    { day: 'Thu', amount: 400 },
    { day: 'Fri', amount: 320 },
    { day: 'Sat', amount: 450 },
    { day: 'Sun', amount: 380 },
  ]

  const maxAmount = Math.max(...chartData.map(d => d.amount))

  const transactions = [
    { id: 1, invoice: 'INV/2024/001', date: '04 Jan 2024', recipient: 'Martin Smith', status: 'Paid', amount: '$2,100.00', avatar: '👨' },
    { id: 2, invoice: 'INV/2024/002', date: '03 Jan 2024', recipient: 'Sarah Johnson', status: 'Pending', amount: '$1,500.00', avatar: '👩' },
    { id: 3, invoice: 'INV/2024/003', date: '02 Jan 2024', recipient: 'David Lee', status: 'Paid', amount: '$3,200.00', avatar: '👨‍💼' },
  ]

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">Financial Summary</h1>
          <p className="text-gray-400 text-sm sm:text-base">Good evening! Here's your financial overview</p>
        </div>
        <div className="relative w-full sm:w-auto">
          <input
            type="text"
            placeholder="Search activity or another..."
            className="w-full sm:w-80 px-4 py-2.5 rounded-xl bg-dark-card border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 transition-all"
          />
        </div>
      </motion.div>

      {/* Total Balance Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
        className="glass-effect rounded-2xl p-8 border border-white/10"
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-gray-400 text-sm mb-2">Your Total Balance</p>
            <h2 className="text-4xl sm:text-5xl font-bold text-white mb-2">$42,400.90</h2>
            <p className="text-gray-400 text-sm">January 11, 2024 • 09:20 PM</p>
          </div>
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-green-500/20 border border-green-500/30"
          >
            <span className="text-green-400 text-sm font-semibold">+2.41%</span>
            <span className="text-green-400">↑</span>
          </motion.div>
        </div>
      </motion.div>

      {/* Payment Analytics Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="glass-effect rounded-2xl p-8 border border-white/10"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-white">Payment Analytics</h3>
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-4 py-2 rounded-lg bg-dark-card border border-white/10 text-white text-sm focus:outline-none focus:border-indigo-500/50"
          >
            <option>This Week</option>
            <option>This Month</option>
            <option>This Year</option>
          </select>
        </div>

        <div className="flex items-end justify-between gap-1 sm:gap-2 h-48 sm:h-64">
          {chartData.map((data, index) => (
            <motion.div
              key={data.day}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: (data.amount / maxAmount) * 200, opacity: 1 }}
              transition={{ duration: 0.8, delay: index * 0.1 }}
              whileHover={{ scale: 1.05 }}
              className="flex-1 flex flex-col items-center group cursor-pointer"
            >
              <div className="w-full flex flex-col items-center">
                <motion.div
                  className="w-full rounded-t-lg bg-gradient-to-t from-indigo-500 to-purple-600 mb-2 relative"
                  style={{ height: `${(data.amount / maxAmount) * 200}px` }}
                >
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-dark-card px-3 py-1 rounded-lg text-xs text-white whitespace-nowrap border border-white/10">
                    ${data.amount}
                  </div>
                </motion.div>
                <span className="text-xs text-gray-400">{data.day}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Invoice Activity Table */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.3 }}
        className="glass-effect rounded-2xl p-8 border border-white/10"
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-white">Invoice Activity</h3>
          <div className="flex items-center gap-3">
            <select className="px-4 py-2 rounded-lg bg-dark-card border border-white/10 text-white text-sm focus:outline-none focus:border-indigo-500/50">
              <option>This Week</option>
              <option>This Month</option>
            </select>
            <button className="px-4 py-2 rounded-lg bg-dark-card border border-white/10 text-white text-sm hover:bg-dark-card/80 transition-colors">
              Export
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-white/10">
                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-400">INVOICE NUMBER</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-400">RECIPIENT</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-400">STATUS</th>
                <th className="text-left py-4 px-4 text-sm font-semibold text-gray-400">ACTION</th>
                <th className="text-right py-4 px-4 text-sm font-semibold text-gray-400">AMOUNT</th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((transaction, index) => (
                <motion.tr
                  key={transaction.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.4 + index * 0.1 }}
                  className="border-b border-white/5 hover:bg-white/5 transition-colors"
                >
                  <td className="py-4 px-4">
                    <div>
                      <p className="text-white font-medium">{transaction.invoice}</p>
                      <p className="text-gray-400 text-sm">{transaction.date}</p>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-lg">
                        {transaction.avatar}
                      </div>
                      <span className="text-white">{transaction.recipient}</span>
                    </div>
                  </td>
                  <td className="py-4 px-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        transaction.status === 'Paid'
                          ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                          : 'bg-yellow-500/20 text-yellow-400 border border-yellow-500/30'
                      }`}
                    >
                      {transaction.status === 'Paid' && '✓ '}
                      {transaction.status}
                    </span>
                  </td>
                  <td className="py-4 px-4">
                    <button className="text-indigo-400 hover:text-indigo-300 text-sm font-medium transition-colors">
                      Share Link
                    </button>
                  </td>
                  <td className="py-4 px-4 text-right">
                    <span className="text-white font-semibold">{transaction.amount}</span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </motion.div>
    </div>
  )
}

export default DashboardContent

