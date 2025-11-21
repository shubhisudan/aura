import { motion } from 'framer-motion'
import { useState } from 'react'

const Analytics = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('6M')
  const [selectedSource, setSelectedSource] = useState('all')

  const revenueData = [
    { month: 'Jul', value: 95000, source: 'Snowflake' },
    { month: 'Aug', value: 105000, source: 'Snowflake' },
    { month: 'Sep', value: 112000, source: 'Tableau' },
    { month: 'Oct', value: 118000, source: 'Snowflake' },
    { month: 'Nov', value: 122000, source: 'Tableau' },
    { month: 'Dec', value: 125000, source: 'Snowflake' }
  ]

  const expenseData = [
    { month: 'Jul', value: 42000, source: 'Oracle' },
    { month: 'Aug', value: 44000, source: 'Oracle' },
    { month: 'Sep', value: 46000, source: 'Oracle' },
    { month: 'Oct', value: 48000, source: 'Oracle' },
    { month: 'Nov', value: 47000, source: 'Oracle' },
    { month: 'Dec', value: 45000, source: 'Oracle' }
  ]

  const profitData = revenueData.map((r, i) => ({
    month: r.month,
    value: r.value - expenseData[i].value,
    source: 'Calculated'
  }))

  const maxRevenue = Math.max(...revenueData.map(d => d.value))
  const maxExpense = Math.max(...expenseData.map(d => d.value))
  const maxProfit = Math.max(...profitData.map(d => d.value))

  const dataSources = [
    {
      name: 'Snowflake',
      status: 'Connected',
      lastSync: '2024-01-11 09:15 AM',
      records: 125000,
      tables: ['transactions', 'revenue', 'customers'],
      color: 'from-blue-500 to-cyan-500'
    },
    {
      name: 'Tableau',
      status: 'Connected',
      lastSync: '2024-01-11 08:30 AM',
      dashboards: 4,
      views: 3910,
      color: 'from-purple-500 to-pink-500'
    },
    {
      name: 'Oracle Financial Services',
      status: 'Connected',
      lastSync: '2024-01-11 09:00 AM',
      modules: ['GL', 'AP', 'AR', 'Cash Management'],
      transactions: 36800,
      color: 'from-orange-500 to-red-500'
    },
    {
      name: 'Razorpay',
      status: 'Connected',
      lastSync: '2024-01-11 08:00 AM',
      payments: 45,
      amount: 125000,
      successRate: 97.8,
      color: 'from-indigo-500 to-purple-500'
    }
  ]

  const keyMetrics = [
    { label: 'Total Revenue', value: '$125,000', change: '+5.9%', trend: 'up', source: 'Snowflake' },
    { label: 'Total Expenses', value: '$45,000', change: '-6.25%', trend: 'down', source: 'Oracle' },
    { label: 'Net Profit', value: '$80,000', change: '+14.3%', trend: 'up', source: 'Calculated' },
    { label: 'Profit Margin', value: '64%', change: '+4.2%', trend: 'up', source: 'Calculated' }
  ]

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">Analytics</h1>
          <p className="text-gray-400 text-sm sm:text-base">Comprehensive financial analytics from multiple data sources</p>
        </div>
        <div className="flex gap-3">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-4 py-2 rounded-xl bg-dark-card border border-white/10 text-white text-sm focus:outline-none focus:border-indigo-500/50"
          >
            <option value="3M">Last 3 Months</option>
            <option value="6M">Last 6 Months</option>
            <option value="1Y">Last Year</option>
          </select>
          <select
            value={selectedSource}
            onChange={(e) => setSelectedSource(e.target.value)}
            className="px-4 py-2 rounded-xl bg-dark-card border border-white/10 text-white text-sm focus:outline-none focus:border-indigo-500/50"
          >
            <option value="all">All Sources</option>
            <option value="snowflake">Snowflake</option>
            <option value="tableau">Tableau</option>
            <option value="oracle">Oracle</option>
            <option value="razorpay">Razorpay</option>
          </select>
        </div>
      </motion.div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {keyMetrics.map((metric, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * index }}
            className="glass-effect rounded-2xl p-6 border border-white/10"
          >
            <p className="text-gray-400 text-sm mb-2">{metric.label}</p>
            <p className="text-3xl font-bold text-white mb-2">{metric.value}</p>
            <div className="flex items-center gap-2">
              <span className={`text-sm font-semibold ${
                metric.trend === 'up' ? 'text-green-400' : 'text-red-400'
              }`}>
                {metric.change}
              </span>
              <span className={`text-sm ${metric.trend === 'up' ? 'text-green-400' : 'text-red-400'}`}>
                {metric.trend === 'up' ? '↑' : '↓'}
              </span>
            </div>
            <p className="text-xs text-gray-500 mt-2">Source: {metric.source}</p>
          </motion.div>
        ))}
      </div>

      {/* Main Chart */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="glass-effect rounded-2xl p-8 border border-white/10"
      >
        <h3 className="text-xl font-bold text-white mb-6">Financial Performance Trends</h3>
        <div className="flex items-end justify-between gap-3 h-64 mb-4">
          {revenueData.map((data, index) => (
            <div key={index} className="flex-1 flex flex-col items-center group relative">
              <div className="w-full flex items-end justify-center gap-1 mb-2 h-full">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: (data.value / maxRevenue) * 200 }}
                  transition={{ duration: 0.8, delay: index * 0.1 }}
                  className="flex-1 rounded-t bg-gradient-to-t from-green-500 to-emerald-600 relative min-w-[20px]"
                  style={{ maxWidth: '33%' }}
                >
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-dark-card px-2 py-1 rounded text-xs text-white whitespace-nowrap border border-white/10 z-10">
                    Revenue: ${data.value.toLocaleString()}
                  </div>
                </motion.div>
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: (expenseData[index].value / maxExpense) * 200 }}
                  transition={{ duration: 0.8, delay: index * 0.1 + 0.05 }}
                  className="flex-1 rounded-t bg-gradient-to-t from-red-500 to-pink-600 relative min-w-[20px]"
                  style={{ maxWidth: '33%' }}
                >
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-dark-card px-2 py-1 rounded text-xs text-white whitespace-nowrap border border-white/10 z-10">
                    Expenses: ${expenseData[index].value.toLocaleString()}
                  </div>
                </motion.div>
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: (profitData[index].value / maxProfit) * 200 }}
                  transition={{ duration: 0.8, delay: index * 0.1 + 0.1 }}
                  className="flex-1 rounded-t bg-gradient-to-t from-blue-500 to-indigo-600 relative min-w-[20px]"
                  style={{ maxWidth: '33%' }}
                >
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-dark-card px-2 py-1 rounded text-xs text-white whitespace-nowrap border border-white/10 z-10">
                    Profit: ${profitData[index].value.toLocaleString()}
                  </div>
                </motion.div>
              </div>
              <span className="text-xs text-gray-400 mt-2">{data.month}</span>
            </div>
          ))}
        </div>
        <div className="flex gap-6 justify-center text-sm">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-green-500" />
            <span className="text-gray-300">Revenue</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-red-500" />
            <span className="text-gray-300">Expenses</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded bg-blue-500" />
            <span className="text-gray-300">Profit</span>
          </div>
        </div>
      </motion.div>

      {/* Data Sources */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="glass-effect rounded-2xl p-6 border border-white/10"
      >
        <h3 className="text-xl font-bold text-white mb-6">Connected Data Sources</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {dataSources.map((source, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.6 + index * 0.1 }}
              className="p-4 rounded-xl bg-dark-card border border-white/10 hover:border-indigo-500/50 transition-all"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${source.color} flex items-center justify-center text-xl`}>
                  {source.name === 'Snowflake' ? '❄️' : source.name === 'Tableau' ? '📊' : source.name === 'Oracle Financial Services' ? '🔷' : '💳'}
                </div>
                <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-xs">{source.status}</span>
              </div>
              <h4 className="text-white font-semibold mb-2">{source.name}</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-400">Last Sync</span>
                  <span className="text-gray-300">{source.lastSync}</span>
                </div>
                {source.records && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Records</span>
                    <span className="text-gray-300">{source.records.toLocaleString()}</span>
                  </div>
                )}
                {source.tables && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Tables</span>
                    <span className="text-gray-300">{source.tables.join(', ')}</span>
                  </div>
                )}
                {source.dashboards && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Dashboards</span>
                    <span className="text-gray-300">{source.dashboards}</span>
                  </div>
                )}
                {source.views && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Total Views</span>
                    <span className="text-gray-300">{source.views.toLocaleString()}</span>
                  </div>
                )}
                {source.modules && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Modules</span>
                    <span className="text-gray-300">{source.modules.join(', ')}</span>
                  </div>
                )}
                {source.transactions && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Transactions</span>
                    <span className="text-gray-300">{source.transactions.toLocaleString()}</span>
                  </div>
                )}
                {source.payments && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Payments</span>
                    <span className="text-gray-300">{source.payments}</span>
                  </div>
                )}
                {source.amount && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Amount</span>
                    <span className="text-gray-300">${source.amount.toLocaleString()}</span>
                  </div>
                )}
                {source.successRate && (
                  <div className="flex justify-between">
                    <span className="text-gray-400">Success Rate</span>
                    <span className="text-green-400">{source.successRate}%</span>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}

export default Analytics

