import { motion } from 'framer-motion'
import { useState, useRef, useEffect } from 'react'

const ChatAssistant = () => {
  const [messages, setMessages] = useState([
    {
      type: 'assistant',
      text: 'Hi! I\'m your financial AI agent. I can help you analyze data, generate reports, create visualizations, and fetch information from Snowflake, Tableau, Oracle Financial Services, and Razorpay. What would you like to explore?',
      timestamp: new Date().toLocaleTimeString(),
      data: null
    }
  ])
  const [inputText, setInputText] = useState('')
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const generateResponse = (userMessage) => {
    const lowerMessage = userMessage.toLowerCase()
    let response = { text: '', data: null }

    if (lowerMessage.includes('graph') || lowerMessage.includes('chart') || lowerMessage.includes('visualize')) {
      response.text = 'I\'ve generated a comprehensive financial trends graph from multiple data sources.'
      response.data = {
        type: 'graph',
        title: 'Financial Performance Trends',
        data: [
          { month: 'Jan', revenue: 95000, expenses: 42000, profit: 53000 },
          { month: 'Feb', revenue: 105000, expenses: 44000, profit: 61000 },
          { month: 'Mar', revenue: 112000, expenses: 46000, profit: 66000 },
          { month: 'Apr', revenue: 118000, expenses: 48000, profit: 70000 },
          { month: 'May', revenue: 122000, expenses: 47000, profit: 75000 },
          { month: 'Jun', revenue: 125000, expenses: 45000, profit: 80000 }
        ],
        sources: ['Snowflake', 'Tableau', 'Oracle']
      }
    } else if (lowerMessage.includes('snowflake') || lowerMessage.includes('data warehouse')) {
      response.text = 'Connected to Snowflake data warehouse. Here\'s your financial data summary.'
      response.data = {
        type: 'snowflake',
        connection: 'Active',
        database: 'FINANCIAL_DB',
        schema: 'PRODUCTION',
        tables: [
          { name: 'transactions', records: 125000, lastUpdated: '2024-01-11 09:15 AM' },
          { name: 'customers', records: 8500, lastUpdated: '2024-01-11 08:45 AM' },
          { name: 'products', records: 320, lastUpdated: '2024-01-11 07:30 AM' },
          { name: 'revenue', records: 45000, lastUpdated: '2024-01-11 09:00 AM' }
        ],
        totalRecords: 214820
      }
    } else if (lowerMessage.includes('tableau') || lowerMessage.includes('dashboard')) {
      response.text = 'Accessing Tableau dashboards. Here are your available visualizations.'
      response.data = {
        type: 'tableau',
        dashboards: [
          { name: 'Revenue Analysis', views: 1250, lastUpdated: '2024-01-11 08:30 AM', status: 'Active' },
          { name: 'Expense Trends', views: 890, lastUpdated: '2024-01-11 08:15 AM', status: 'Active' },
          { name: 'Profit Margins', views: 650, lastUpdated: '2024-01-11 07:45 AM', status: 'Active' },
          { name: 'Customer Insights', views: 1120, lastUpdated: '2024-01-11 09:00 AM', status: 'Active' }
        ],
        totalViews: 3910
      }
    } else if (lowerMessage.includes('oracle') || lowerMessage.includes('financial services')) {
      response.text = 'Connected to Oracle Financial Services. Here\'s your enterprise financial data.'
      response.data = {
        type: 'oracle',
        status: 'Connected',
        modules: [
          { name: 'General Ledger', transactions: 12500, status: 'Active' },
          { name: 'Accounts Payable', transactions: 8500, status: 'Active' },
          { name: 'Accounts Receivable', transactions: 10200, status: 'Active' },
          { name: 'Cash Management', transactions: 5600, status: 'Active' }
        ],
        lastSync: '2024-01-11 09:00 AM'
      }
    } else if (lowerMessage.includes('razorpay') || lowerMessage.includes('payment')) {
      response.text = 'Retrieving payment data from Razorpay. Here\'s your payment analytics.'
      response.data = {
        type: 'razorpay',
        summary: {
          totalPayments: 45,
          successful: 44,
          failed: 1,
          totalAmount: 125000,
          successRate: 97.8
        },
        recentPayments: [
          { id: 'pay_001', amount: 5000, status: 'Success', date: '2024-01-10 3:45 PM', customer: 'Client A' },
          { id: 'pay_002', amount: 3200, status: 'Success', date: '2024-01-10 2:30 PM', customer: 'Client B' },
          { id: 'pay_003', amount: 8500, status: 'Success', date: '2024-01-10 1:15 PM', customer: 'Client C' }
        ],
        lastSync: '2024-01-11 08:00 AM'
      }
    } else if (lowerMessage.includes('report') || lowerMessage.includes('summary')) {
      response.text = 'I\'ve generated a comprehensive financial report combining data from all sources.'
      response.data = {
        type: 'report',
        period: 'January 2024',
        revenue: { total: 125000, change: 5.9, source: 'Snowflake' },
        expenses: { total: 45000, change: -6.25, source: 'Oracle' },
        profit: { total: 80000, change: 14.3, source: 'Calculated' },
        payments: { total: 45, amount: 125000, source: 'Razorpay' },
        visualizations: { count: 4, source: 'Tableau' }
      }
    } else if (lowerMessage.includes('trend') || lowerMessage.includes('analysis')) {
      response.text = 'Analyzing financial trends across all data sources. Here are the key insights.'
      response.data = {
        type: 'trends',
        insights: [
          { title: 'Revenue Growth', value: '+5.9%', trend: 'up', source: 'Snowflake' },
          { title: 'Cost Reduction', value: '-6.25%', trend: 'down', source: 'Oracle' },
          { title: 'Profit Margin', value: '+14.3%', trend: 'up', source: 'Calculated' },
          { title: 'Payment Success', value: '97.8%', trend: 'stable', source: 'Razorpay' }
        ],
        chartData: [
          { month: 'Jul', value: 95000 },
          { month: 'Aug', value: 105000 },
          { month: 'Sep', value: 112000 },
          { month: 'Oct', value: 118000 },
          { month: 'Nov', value: 122000 },
          { month: 'Dec', value: 125000 }
        ]
      }
    } else {
      response.text = 'I can help you with:\n• Generate graphs and visualizations\n• Fetch data from Snowflake\n• Access Tableau dashboards\n• Query Oracle Financial Services\n• Analyze Razorpay payments\n• Create financial reports\n• Analyze trends\n\nWhat would you like to do?'
    }

    return response
  }

  const handleSend = (e) => {
    e.preventDefault()
    if (!inputText.trim()) return

    const userMessage = {
      type: 'user',
      text: inputText,
      timestamp: new Date().toLocaleTimeString(),
      data: null
    }

    setMessages(prev => [...prev, userMessage])
    setInputText('')

    // Simulate AI thinking
    setTimeout(() => {
      const aiResponse = generateResponse(inputText)
      const assistantMessage = {
        type: 'assistant',
        text: aiResponse.text,
        timestamp: new Date().toLocaleTimeString(),
        data: aiResponse.data
      }
      setMessages(prev => [...prev, assistantMessage])
    }, 1000)
  }

  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">AI Financial Agent</h1>
        <p className="text-gray-400 text-sm sm:text-base">Chat with your intelligent financial assistant</p>
      </motion.div>

      {/* Chat Messages */}
      <div className="flex-1 glass-effect rounded-2xl p-6 border border-white/10 overflow-y-auto mb-4">
        <div className="space-y-4">
          {messages.map((msg, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[85%] rounded-2xl p-4 ${
                  msg.type === 'user'
                    ? 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white'
                    : 'bg-dark-card text-white border border-white/10'
                }`}
              >
                <p className="whitespace-pre-line text-sm mb-1">{msg.text}</p>
                <p className="text-xs opacity-70">{msg.timestamp}</p>

                {/* Render data visualizations */}
                {msg.data && (
                  <div className="mt-4 pt-4 border-t border-white/20">
                    {msg.data.type === 'graph' && (
                      <div>
                        <p className="text-sm font-semibold mb-3">{msg.data.title}</p>
                        <div className="flex items-end justify-between gap-2 h-40 mb-2">
                          {msg.data.data.map((d, i) => (
                            <div key={i} className="flex-1 flex flex-col items-center">
                              <div className="w-full flex flex-col items-center gap-1">
                                <div
                                  className="w-full rounded-t bg-gradient-to-t from-green-500 to-emerald-600"
                                  style={{ height: `${(d.revenue / 125000) * 120}px` }}
                                />
                                <div
                                  className="w-full rounded-t bg-gradient-to-t from-red-500 to-pink-600"
                                  style={{ height: `${(d.expenses / 48000) * 120}px` }}
                                />
                                <div
                                  className="w-full rounded-t bg-gradient-to-t from-blue-500 to-indigo-600"
                                  style={{ height: `${(d.profit / 80000) * 120}px` }}
                                />
                              </div>
                              <span className="text-xs opacity-70 mt-2">{d.month}</span>
                            </div>
                          ))}
                        </div>
                        <div className="flex gap-4 justify-center text-xs">
                          <div className="flex items-center gap-1">
                            <div className="w-3 h-3 rounded bg-green-500" />
                            <span>Revenue</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <div className="w-3 h-3 rounded bg-red-500" />
                            <span>Expenses</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <div className="w-3 h-3 rounded bg-blue-500" />
                            <span>Profit</span>
                          </div>
                        </div>
                        <p className="text-xs opacity-70 mt-2 text-center">Sources: {msg.data.sources.join(', ')}</p>
                      </div>
                    )}

                    {msg.data.type === 'snowflake' && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-semibold">Snowflake Connection</p>
                          <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-xs">{msg.data.connection}</span>
                        </div>
                        <p className="text-xs opacity-70">Database: {msg.data.database} • Schema: {msg.data.schema}</p>
                        <div className="space-y-2">
                          {msg.data.tables.map((table, i) => (
                            <div key={i} className="p-2 bg-white/5 rounded flex justify-between items-center">
                              <div>
                                <p className="text-sm font-medium">{table.name}</p>
                                <p className="text-xs opacity-70">{table.records.toLocaleString()} records</p>
                              </div>
                              <p className="text-xs opacity-70">{table.lastUpdated}</p>
                            </div>
                          ))}
                        </div>
                        <p className="text-xs opacity-70">Total Records: {msg.data.totalRecords.toLocaleString()}</p>
                      </div>
                    )}

                    {msg.data.type === 'tableau' && (
                      <div className="space-y-3">
                        <p className="text-sm font-semibold">Tableau Dashboards</p>
                        {msg.data.dashboards.map((dashboard, i) => (
                          <div key={i} className="p-3 bg-white/5 rounded">
                            <div className="flex justify-between items-start mb-2">
                              <p className="text-sm font-medium">{dashboard.name}</p>
                              <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-xs">{dashboard.status}</span>
                            </div>
                            <p className="text-xs opacity-70">Views: {dashboard.views} • Updated: {dashboard.lastUpdated}</p>
                          </div>
                        ))}
                        <p className="text-xs opacity-70">Total Views: {msg.data.totalViews.toLocaleString()}</p>
                      </div>
                    )}

                    {msg.data.type === 'oracle' && (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-semibold">Oracle Financial Services</p>
                          <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-xs">{msg.data.status}</span>
                        </div>
                        {msg.data.modules.map((module, i) => (
                          <div key={i} className="p-2 bg-white/5 rounded flex justify-between items-center">
                            <div>
                              <p className="text-sm font-medium">{module.name}</p>
                              <p className="text-xs opacity-70">{module.transactions.toLocaleString()} transactions</p>
                            </div>
                            <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-xs">{module.status}</span>
                          </div>
                        ))}
                        <p className="text-xs opacity-70">Last Sync: {msg.data.lastSync}</p>
                      </div>
                    )}

                    {msg.data.type === 'razorpay' && (
                      <div className="space-y-3">
                        <div className="grid grid-cols-2 gap-2">
                          <div className="p-2 bg-white/5 rounded">
                            <p className="text-xs opacity-70">Total Payments</p>
                            <p className="text-lg font-bold">{msg.data.summary.totalPayments}</p>
                          </div>
                          <div className="p-2 bg-white/5 rounded">
                            <p className="text-xs opacity-70">Success Rate</p>
                            <p className="text-lg font-bold text-green-400">{msg.data.summary.successRate}%</p>
                          </div>
                        </div>
                        <p className="text-sm font-semibold">Recent Payments</p>
                        {msg.data.recentPayments.map((payment, i) => (
                          <div key={i} className="p-2 bg-white/5 rounded flex justify-between items-center">
                            <div>
                              <p className="text-sm font-medium">{payment.customer}</p>
                              <p className="text-xs opacity-70">{payment.date}</p>
                            </div>
                            <div className="text-right">
                              <p className="text-sm font-semibold">${payment.amount.toLocaleString()}</p>
                              <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-xs">{payment.status}</span>
                            </div>
                          </div>
                        ))}
                        <p className="text-xs opacity-70">Last Sync: {msg.data.lastSync}</p>
                      </div>
                    )}

                    {msg.data.type === 'report' && (
                      <div className="space-y-3">
                        <p className="text-sm font-semibold">Financial Report - {msg.data.period}</p>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="p-3 bg-white/5 rounded">
                            <p className="text-xs opacity-70 mb-1">Revenue</p>
                            <p className="text-lg font-bold">${msg.data.revenue.total.toLocaleString()}</p>
                            <p className="text-xs text-green-400">+{msg.data.revenue.change}%</p>
                            <p className="text-xs opacity-70 mt-1">Source: {msg.data.revenue.source}</p>
                          </div>
                          <div className="p-3 bg-white/5 rounded">
                            <p className="text-xs opacity-70 mb-1">Expenses</p>
                            <p className="text-lg font-bold">${msg.data.expenses.total.toLocaleString()}</p>
                            <p className="text-xs text-red-400">{msg.data.expenses.change}%</p>
                            <p className="text-xs opacity-70 mt-1">Source: {msg.data.expenses.source}</p>
                          </div>
                          <div className="p-3 bg-white/5 rounded">
                            <p className="text-xs opacity-70 mb-1">Profit</p>
                            <p className="text-lg font-bold">${msg.data.profit.total.toLocaleString()}</p>
                            <p className="text-xs text-green-400">+{msg.data.profit.change}%</p>
                          </div>
                          <div className="p-3 bg-white/5 rounded">
                            <p className="text-xs opacity-70 mb-1">Payments</p>
                            <p className="text-lg font-bold">{msg.data.payments.total}</p>
                            <p className="text-xs opacity-70 mt-1">Source: {msg.data.payments.source}</p>
                          </div>
                        </div>
                      </div>
                    )}

                    {msg.data.type === 'trends' && (
                      <div className="space-y-3">
                        <p className="text-sm font-semibold">Key Insights</p>
                        <div className="grid grid-cols-2 gap-2">
                          {msg.data.insights.map((insight, i) => (
                            <div key={i} className="p-3 bg-white/5 rounded">
                              <p className="text-xs opacity-70 mb-1">{insight.title}</p>
                              <p className="text-lg font-bold">{insight.value}</p>
                              <p className="text-xs opacity-70 mt-1">Source: {insight.source}</p>
                            </div>
                          ))}
                        </div>
                        <div className="mt-4">
                          <p className="text-xs opacity-70 mb-2">Revenue Trend</p>
                          <div className="flex items-end justify-between gap-1 h-24">
                            {msg.data.chartData.map((d, i) => (
                              <div key={i} className="flex-1 flex flex-col items-center">
                                <div
                                  className="w-full rounded-t bg-gradient-to-t from-indigo-500 to-purple-600"
                                  style={{ height: `${(d.value / 125000) * 80}px` }}
                                />
                                <span className="text-xs opacity-70 mt-1">{d.month}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input Area */}
      <form onSubmit={handleSend} className="glass-effect rounded-2xl p-4 border border-white/10">
        <div className="flex gap-3">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Ask about graphs, data sources, reports, trends..."
            className="flex-1 px-4 py-3 rounded-xl bg-dark-card border border-white/10 text-white placeholder-gray-500 focus:outline-none focus:border-indigo-500/50"
          />
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-semibold hover:opacity-90 transition-opacity"
          >
            Send
          </button>
        </div>
      </form>
    </div>
  )
}

export default ChatAssistant

