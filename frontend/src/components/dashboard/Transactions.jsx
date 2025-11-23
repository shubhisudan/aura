import { motion } from 'framer-motion'
import { useState, useEffect } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import api from '../../services/api'

const Transactions = () => {
  const [filter, setFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const { currentUser, idToken } = useAuth()

  useEffect(() => {
    // Only fetch if user is authenticated and has a token
    if (!currentUser || !idToken) {
      console.log('User not authenticated, skipping transaction fetch')
      setLoading(false)
      return
    }

    const fetchTransactions = async () => {
      try {
        setLoading(true)
        const response = await api.getTransactions(20)
        // Transform API response to match component format
        const transformed = response.transactions.map((tx, index) => ({
          id: tx.id || index + 1,
          type: tx.amount > 0 ? 'Payment Received' : 'Payment Sent',
          amount: tx.amount || 0,
          currency: tx.currency || 'USD',
          status: tx.status || 'Completed',
          date: tx.date || tx.created_at ? new Date(tx.date || tx.created_at * 1000).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
          time: tx.time || new Date().toLocaleTimeString(),
          source: tx.source || 'Unknown',
          recipient: tx.recipient || tx.description || 'N/A',
          category: tx.category || 'Other',
          description: tx.description || 'Transaction',
          reference: tx.reference || tx.id || `TX-${index + 1}`
        }))
        setTransactions(transformed)
      } catch (error) {
        console.error('Failed to fetch transactions:', error)
        // Don't show error if user is not authenticated
        if (error.message && (error.message.includes('Not authenticated') || error.message.includes('Authentication failed'))) {
          setLoading(false)
          return
        }
        // Fallback to empty array
        setTransactions([])
      } finally {
        setLoading(false)
      }
    }

    fetchTransactions()
  }, [currentUser, idToken])

  const mockTransactions = [
    {
      id: 1,
      type: 'Payment Received',
      amount: 5000,
      currency: 'USD',
      status: 'Completed',
      date: '2024-01-11',
      time: '09:15 AM',
      source: 'Razorpay',
      recipient: 'Client A',
      category: 'Revenue',
      description: 'Invoice payment for Q4 services',
      reference: 'INV-2024-001'
    },
    {
      id: 2,
      type: 'Payment Sent',
      amount: -1200,
      currency: 'USD',
      status: 'Completed',
      date: '2024-01-10',
      time: '03:45 PM',
      source: 'Oracle',
      recipient: 'Oracle Financial Services',
      category: 'Subscription',
      description: 'Monthly Oracle subscription fee',
      reference: 'SUB-2024-001'
    },
    {
      id: 3,
      type: 'Payment Received',
      amount: 3200,
      currency: 'USD',
      status: 'Completed',
      date: '2024-01-10',
      time: '02:30 PM',
      source: 'Razorpay',
      recipient: 'Client B',
      category: 'Revenue',
      description: 'Project milestone payment',
      reference: 'INV-2024-002'
    },
    {
      id: 4,
      type: 'Payment Sent',
      amount: -850,
      currency: 'USD',
      status: 'Pending',
      date: '2024-01-09',
      time: '11:20 AM',
      source: 'Bank Transfer',
      recipient: 'Vendor XYZ',
      category: 'Expense',
      description: 'Office supplies purchase',
      reference: 'EXP-2024-001'
    },
    {
      id: 5,
      type: 'Payment Received',
      amount: 8500,
      currency: 'USD',
      status: 'Completed',
      date: '2024-01-09',
      time: '10:15 AM',
      source: 'Razorpay',
      recipient: 'Client C',
      category: 'Revenue',
      description: 'Annual contract payment',
      reference: 'INV-2024-003'
    },
    {
      id: 6,
      type: 'Refund',
      amount: 500,
      currency: 'USD',
      status: 'Completed',
      date: '2024-01-08',
      time: '04:30 PM',
      source: 'Razorpay',
      recipient: 'Client D',
      category: 'Refund',
      description: 'Service cancellation refund',
      reference: 'REF-2024-001'
    },
    {
      id: 7,
      type: 'Payment Sent',
      amount: -2400,
      currency: 'USD',
      status: 'Completed',
      date: '2024-01-08',
      time: '01:45 PM',
      source: 'Oracle',
      recipient: 'Oracle Cloud Services',
      category: 'Infrastructure',
      description: 'Cloud hosting charges',
      reference: 'INF-2024-001'
    },
    {
      id: 8,
      type: 'Payment Received',
      amount: 2100,
      currency: 'USD',
      status: 'Completed',
      date: '2024-01-07',
      time: '09:00 AM',
      source: 'Bank Transfer',
      recipient: 'Client E',
      category: 'Revenue',
      description: 'Consulting services payment',
      reference: 'INV-2024-004'
    }
  ]

  // Use real transactions from API - no mock fallback
  const displayTransactions = transactions.length > 0 ? transactions : []

  const filteredTransactions = displayTransactions.filter(t => {
    const matchesFilter = filter === 'all' || 
      (filter === 'income' && t.amount > 0) ||
      (filter === 'expense' && t.amount < 0) ||
      (filter === 'pending' && t.status === 'Pending') ||
      (filter === 'completed' && t.status === 'Completed')
    
    const matchesSearch = searchQuery === '' || 
      t.recipient.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.reference.toLowerCase().includes(searchQuery.toLowerCase())

    return matchesFilter && matchesSearch
  })

  const totalIncome = displayTransactions.filter(t => t.amount > 0 && t.status === 'Completed').reduce((sum, t) => sum + t.amount, 0)
  const totalExpense = Math.abs(displayTransactions.filter(t => t.amount < 0 && t.status === 'Completed').reduce((sum, t) => sum + t.amount, 0))
  const pendingAmount = displayTransactions.filter(t => t.status === 'Pending').reduce((sum, t) => sum + Math.abs(t.amount), 0)

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">Transactions</h1>
          <p className="text-gray-400 text-sm sm:text-base">View and manage all your financial transactions</p>
        </div>
        <div className="flex gap-3">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search transactions..."
            className="px-4 py-2 rounded-xl bg-dark-card border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 w-full sm:w-64"
          />
          <button className="px-4 py-2 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-semibold hover:opacity-90 transition-opacity">
            Export
          </button>
        </div>
      </motion.div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-effect rounded-2xl p-6 border border-white/10"
        >
          <p className="text-gray-400 text-sm mb-2">Total Income</p>
          <p className="text-3xl font-bold text-green-400">${totalIncome.toLocaleString()}</p>
          <p className="text-xs text-gray-400 mt-2">From completed transactions</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-effect rounded-2xl p-6 border border-white/10"
        >
          <p className="text-gray-400 text-sm mb-2">Total Expenses</p>
          <p className="text-3xl font-bold text-red-400">${totalExpense.toLocaleString()}</p>
          <p className="text-xs text-gray-400 mt-2">From completed transactions</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-effect rounded-2xl p-6 border border-white/10"
        >
          <p className="text-gray-400 text-sm mb-2">Pending</p>
          <p className="text-3xl font-bold text-yellow-400">${pendingAmount.toLocaleString()}</p>
          <p className="text-xs text-gray-400 mt-2">Awaiting completion</p>
        </motion.div>
      </div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="flex flex-wrap gap-2"
      >
        {['all', 'income', 'expense', 'pending', 'completed'].map((f) => (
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

      {/* Transactions List */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="glass-effect rounded-2xl p-6 border border-white/10"
      >
        <h3 className="text-xl font-bold text-white mb-4">Transaction History</h3>
        <div className="space-y-3">
          {filteredTransactions.map((transaction, index) => (
            <motion.div
              key={transaction.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 + index * 0.05 }}
              className="p-4 rounded-xl bg-dark-card border border-white/10 hover:border-indigo-500/50 transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4 flex-1">
                  <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl ${
                    transaction.amount > 0 ? 'bg-green-500/20' : 'bg-red-500/20'
                  }`}>
                    {transaction.amount > 0 ? '💰' : '💸'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="text-white font-semibold">{transaction.recipient}</p>
                      <span className={`px-2 py-0.5 rounded text-xs ${
                        transaction.status === 'Completed'
                          ? 'bg-green-500/20 text-green-400'
                          : 'bg-yellow-500/20 text-yellow-400'
                      }`}>
                        {transaction.status}
                      </span>
                    </div>
                    <p className="text-gray-400 text-sm truncate">{transaction.description}</p>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs text-gray-500">{transaction.date} • {transaction.time}</span>
                      <span className="text-xs text-gray-500">•</span>
                      <span className="text-xs text-gray-500">{transaction.source}</span>
                      <span className="text-xs text-gray-500">•</span>
                      <span className="text-xs text-gray-500">{transaction.reference}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`text-xl font-bold ${
                      transaction.amount > 0 ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {transaction.amount > 0 ? '+' : ''}${Math.abs(transaction.amount).toLocaleString()}
                    </p>
                    <p className="text-xs text-gray-400 mt-1">{transaction.category}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  )
}

export default Transactions

