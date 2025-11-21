import { motion } from 'framer-motion'
import { useState } from 'react'

const Documents = () => {
  const [filter, setFilter] = useState('all')
  const [searchQuery, setSearchQuery] = useState('')

  const documents = [
    {
      id: 1,
      name: 'Q4 Financial Report 2023.pdf',
      type: 'PDF',
      size: '2.4 MB',
      category: 'Reports',
      source: 'Snowflake',
      uploaded: '2024-01-10',
      status: 'Processed',
      description: 'Quarterly financial report generated from Snowflake data warehouse',
      tags: ['Financial', 'Q4', '2023']
    },
    {
      id: 2,
      name: 'Invoice_2024_001.pdf',
      type: 'PDF',
      size: '156 KB',
      category: 'Invoices',
      source: 'Razorpay',
      uploaded: '2024-01-11',
      status: 'Active',
      description: 'Payment invoice from Razorpay transaction',
      tags: ['Invoice', 'Payment']
    },
    {
      id: 3,
      name: 'Revenue_Analysis_Dashboard.xlsx',
      type: 'Excel',
      size: '1.8 MB',
      category: 'Analytics',
      source: 'Tableau',
      uploaded: '2024-01-09',
      status: 'Processed',
      description: 'Revenue analysis exported from Tableau dashboard',
      tags: ['Analytics', 'Revenue', 'Tableau']
    },
    {
      id: 4,
      name: 'Oracle_GL_Statement_Jan.xlsx',
      type: 'Excel',
      size: '892 KB',
      category: 'Statements',
      source: 'Oracle',
      uploaded: '2024-01-08',
      status: 'Processed',
      description: 'General Ledger statement from Oracle Financial Services',
      tags: ['GL', 'Oracle', 'Statement']
    },
    {
      id: 5,
      name: 'Tax_Document_2023.pdf',
      type: 'PDF',
      size: '3.2 MB',
      category: 'Tax',
      source: 'Manual',
      uploaded: '2024-01-07',
      status: 'Archived',
      description: 'Annual tax documentation for 2023',
      tags: ['Tax', '2023']
    },
    {
      id: 6,
      name: 'Expense_Report_December.pdf',
      type: 'PDF',
      size: '1.1 MB',
      category: 'Reports',
      source: 'Oracle',
      uploaded: '2024-01-06',
      status: 'Processed',
      description: 'Monthly expense report from Oracle Financial Services',
      tags: ['Expenses', 'December', 'Oracle']
    },
    {
      id: 7,
      name: 'Payment_Receipt_001.pdf',
      type: 'PDF',
      size: '245 KB',
      category: 'Receipts',
      source: 'Razorpay',
      uploaded: '2024-01-11',
      status: 'Active',
      description: 'Payment receipt from Razorpay transaction',
      tags: ['Receipt', 'Payment']
    },
    {
      id: 8,
      name: 'Customer_Insights_Dashboard.xlsx',
      type: 'Excel',
      size: '2.1 MB',
      category: 'Analytics',
      source: 'Tableau',
      uploaded: '2024-01-05',
      status: 'Processed',
      description: 'Customer insights dashboard exported from Tableau',
      tags: ['Analytics', 'Customers', 'Tableau']
    },
    {
      id: 9,
      name: 'Cash_Flow_Statement.xlsx',
      type: 'Excel',
      size: '756 KB',
      category: 'Statements',
      source: 'Oracle',
      uploaded: '2024-01-04',
      status: 'Processed',
      description: 'Cash flow statement from Oracle Cash Management module',
      tags: ['Cash Flow', 'Oracle']
    },
    {
      id: 10,
      name: 'Contract_Agreement_ClientA.pdf',
      type: 'PDF',
      size: '4.5 MB',
      category: 'Contracts',
      source: 'Manual',
      uploaded: '2024-01-03',
      status: 'Active',
      description: 'Service agreement contract with Client A',
      tags: ['Contract', 'Legal']
    }
  ]

  const filteredDocuments = documents.filter(doc => {
    const matchesFilter = filter === 'all' || doc.category.toLowerCase() === filter.toLowerCase()
    const matchesSearch = searchQuery === '' || 
      doc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))

    return matchesFilter && matchesSearch
  })

  const categories = ['all', 'Reports', 'Invoices', 'Analytics', 'Statements', 'Tax', 'Receipts', 'Contracts']
  const stats = {
    total: documents.length,
    processed: documents.filter(d => d.status === 'Processed').length,
    active: documents.filter(d => d.status === 'Active').length,
    totalSize: '17.1 MB'
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">Documents</h1>
          <p className="text-gray-400 text-sm sm:text-base">Manage your financial documents and files</p>
        </div>
        <div className="flex gap-3">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search documents..."
            className="px-4 py-2 rounded-xl bg-dark-card border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50 w-full sm:w-64"
          />
          <button className="px-4 py-2 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-semibold hover:opacity-90 transition-opacity">
            Upload
          </button>
        </div>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="glass-effect rounded-2xl p-6 border border-white/10"
        >
          <p className="text-gray-400 text-sm mb-2">Total Documents</p>
          <p className="text-3xl font-bold text-white">{stats.total}</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-effect rounded-2xl p-6 border border-white/10"
        >
          <p className="text-gray-400 text-sm mb-2">Processed</p>
          <p className="text-3xl font-bold text-green-400">{stats.processed}</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="glass-effect rounded-2xl p-6 border border-white/10"
        >
          <p className="text-gray-400 text-sm mb-2">Active</p>
          <p className="text-3xl font-bold text-blue-400">{stats.active}</p>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="glass-effect rounded-2xl p-6 border border-white/10"
        >
          <p className="text-gray-400 text-sm mb-2">Total Size</p>
          <p className="text-3xl font-bold text-purple-400">{stats.totalSize}</p>
        </motion.div>
      </div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="flex flex-wrap gap-2"
      >
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              filter === cat
                ? 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white'
                : 'bg-dark-card text-gray-300 hover:bg-dark-card/80 border border-white/10'
            }`}
          >
            {cat.charAt(0).toUpperCase() + cat.slice(1)}
          </button>
        ))}
      </motion.div>

      {/* Documents Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
      >
        {filteredDocuments.map((doc, index) => (
          <motion.div
            key={doc.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.7 + index * 0.05 }}
            whileHover={{ scale: 1.02, y: -5 }}
            className="glass-effect rounded-2xl p-6 border border-white/10 hover:border-indigo-500/50 transition-all cursor-pointer"
          >
            <div className="flex items-start justify-between mb-4">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${
                doc.type === 'PDF' ? 'bg-red-500/20' : 'bg-green-500/20'
              }`}>
                {doc.type === 'PDF' ? '📄' : '📊'}
              </div>
              <span className={`px-2 py-1 rounded text-xs ${
                doc.status === 'Processed'
                  ? 'bg-green-500/20 text-green-400'
                  : doc.status === 'Active'
                  ? 'bg-blue-500/20 text-blue-400'
                  : 'bg-gray-500/20 text-gray-400'
              }`}>
                {doc.status}
              </span>
            </div>
            <h3 className="text-white font-semibold mb-2 truncate" title={doc.name}>{doc.name}</h3>
            <p className="text-gray-400 text-sm mb-4 line-clamp-2">{doc.description}</p>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">Size</span>
                <span className="text-gray-300">{doc.size}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">Source</span>
                <span className="text-gray-300">{doc.source}</span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">Uploaded</span>
                <span className="text-gray-300">{doc.uploaded}</span>
              </div>
              <div className="flex flex-wrap gap-1 mt-3">
                {doc.tags.map((tag, i) => (
                  <span key={i} className="px-2 py-1 bg-white/5 rounded text-xs text-gray-400">
                    {tag}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <button className="flex-1 px-3 py-2 rounded-lg bg-dark-card border border-white/10 text-white text-sm hover:bg-dark-card/80 transition-colors">
                View
              </button>
              <button className="flex-1 px-3 py-2 rounded-lg bg-dark-card border border-white/10 text-white text-sm hover:bg-dark-card/80 transition-colors">
                Download
              </button>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  )
}

export default Documents

