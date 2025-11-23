import { motion } from 'framer-motion'
import { useState, useEffect, useRef } from 'react'
import api from '../../services/api'

const VoiceAssistant = () => {
  const [isListening, setIsListening] = useState(false)
  const [isThinking, setIsThinking] = useState(false)
  const [conversation, setConversation] = useState([
    {
      type: 'assistant',
      message: 'Hello! I\'m your financial voice assistant powered by Gemini AI. I can help you with transactions, analytics, and data from your connected systems. How can I assist you today?',
      timestamp: new Date().toLocaleTimeString()
    }
  ])
  const [currentQuery, setCurrentQuery] = useState('')
  const [typingMessage, setTypingMessage] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const [audioChunks, setAudioChunks] = useState([])
  const conversationEndRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  const streamRef = useRef(null)
  const audioContextRef = useRef(null)

  const scrollToBottom = () => {
    conversationEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [conversation, typingMessage])

  const typeMessage = (text, callback) => {
    setIsTyping(true)
    setTypingMessage('')
    const words = text.split(' ')
    let currentIndex = 0

    const typeNextWord = () => {
      if (currentIndex < words.length) {
        setTypingMessage(prev => prev + (prev ? ' ' : '') + words[currentIndex])
        currentIndex++
        setTimeout(typeNextWord, 100)
      } else {
        setIsTyping(false)
        if (callback) callback()
      }
    }

    typeNextWord()
  }

  const handleOctoberAnalysis = () => {
    const query = 'analyze financial data for month october purchases and make a notification for the next high purchase equalling for october'
    
    // Add user query
    setConversation(prev => [
      ...prev,
      { type: 'user', message: query, timestamp: new Date().toLocaleTimeString() }
    ])
    setCurrentQuery(query)

    // Show thinking state
    setIsThinking(true)
    setTimeout(() => {
      setIsThinking(false)
      
      // Start typing response
      const fullResponse = 'I\'ve analyzed your October financial data. Here are the key findings: Total purchases in October were $48,000, which is the highest month this quarter. I\'ve created a notification for the next high purchase threshold matching October\'s spending level.'
      
      typeMessage(fullResponse, () => {
        // After typing completes, add the full response with data
        const octoberData = {
          type: 'october-analysis',
          totalPurchases: 48000,
          previousMonth: 46000,
          change: 4.3,
          highestPurchase: 8500,
          averagePurchase: 2400,
          purchaseCount: 20,
          chartData: [
            { day: '1', amount: 1200 },
            { day: '5', amount: 3500 },
            { day: '10', amount: 8500 },
            { day: '15', amount: 4200 },
            { day: '20', amount: 5600 },
            { day: '25', amount: 7200 },
            { day: '30', amount: 4800 }
          ],
          notification: {
            title: 'High Purchase Alert',
            message: 'Next high purchase threshold set to $48,000 (matching October spending)',
            threshold: 48000,
            enabled: true
          }
        }

        setConversation(prev => [
          ...prev,
          {
            type: 'assistant',
            message: fullResponse,
            timestamp: new Date().toLocaleTimeString(),
            data: octoberData
          }
        ])
      })
    }, 2000)
  }

  const handleVoiceCommand = (command) => {
    const lowerCommand = command.toLowerCase()
    let response = ''
    let data = null

    if (lowerCommand.includes('october') || lowerCommand.includes('analyze')) {
      handleOctoberAnalysis()
      return
    } else if (lowerCommand.includes('balance') || lowerCommand.includes('account')) {
      response = 'Your current balance is $42,400.90. This is a 2.41% increase from last month.'
      data = { type: 'balance', value: 42400.90, change: 2.41 }
    } else if (lowerCommand.includes('transaction') || lowerCommand.includes('recent')) {
      response = 'Here are your recent transactions from Razorpay and Oracle Financial Services.'
      data = {
        type: 'transactions',
        items: [
          { id: 1, description: 'Payment from Client A', amount: 5000, source: 'Razorpay', date: '2024-01-10' },
          { id: 2, description: 'Oracle Subscription', amount: -1200, source: 'Oracle', date: '2024-01-09' },
          { id: 3, description: 'Invoice Payment', amount: 3200, source: 'Razorpay', date: '2024-01-08' }
        ]
      }
    } else {
      response = 'I can help you with balance inquiries, transactions, analytics, graphs, and data from Snowflake, Tableau, Oracle, and Razorpay. What would you like to know?'
    }

    setConversation(prev => [
      ...prev,
      { type: 'user', message: command, timestamp: new Date().toLocaleTimeString() }
    ])

    setIsThinking(true)
    setTimeout(() => {
      setIsThinking(false)
      typeMessage(response, () => {
        setConversation(prev => [
          ...prev,
          { type: 'assistant', message: response, timestamp: new Date().toLocaleTimeString(), data }
        ])
      })
    }, 1500)
  }

  const handleVoiceUpload = async (audioBlob) => {
    try {
      setIsListening(false)
      setIsThinking(true)
      
      // Add user message placeholder
      setConversation(prev => [
        ...prev,
        { type: 'user', message: '[Voice recording...]', timestamp: new Date().toLocaleTimeString() }
      ])

      // Create FormData with proper filename
      const formData = new FormData()
      formData.append('file', audioBlob, 'voice.webm')
      
      // Upload audio to backend
      const response = await api.uploadVoice(formData)
      
      setIsThinking(false)
      
      // Update user message with transcript
      setConversation(prev => {
        const updated = [...prev]
        updated[updated.length - 1].message = response.transcript?.text || '[Voice recording processed]'
        return updated
      })

      // Display AI response
      const aiMessage = response.llm?.message || 'I received your voice message.'
      typeMessage(aiMessage, () => {
        setConversation(prev => [
          ...prev,
          {
            type: 'assistant',
            message: aiMessage,
            timestamp: new Date().toLocaleTimeString(),
            data: response.llm?.actions?.[0]?.result || null
          }
        ])
      })
    } catch (error) {
      setIsListening(false)
      setIsThinking(false)
      console.error('Voice upload failed:', error)
      setConversation(prev => [
        ...prev,
        {
          type: 'assistant',
          message: `Sorry, I encountered an error: ${error.message}. Please try again.`,
          timestamp: new Date().toLocaleTimeString()
        }
      ])
    }
  }

  const toggleListening = async () => {
    if (isListening) {
      setIsListening(false)
      // Stop recording and process
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop()
      }
    } else {
      try {
        // Start recording
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
        const mediaRecorder = new MediaRecorder(stream)
        mediaRecorderRef.current = mediaRecorder
        streamRef.current = stream
        
        const chunks = []
        mediaRecorder.ondataavailable = (e) => {
          if (e.data.size > 0) {
            chunks.push(e.data)
          }
        }
        
        mediaRecorder.onstop = () => {
          const audioBlob = new Blob(chunks, { type: 'audio/webm' })
          handleVoiceUpload(audioBlob)
          // Stop all tracks
          if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop())
          }
        }
        
        setIsListening(true)
        mediaRecorder.start()
      } catch (error) {
        console.error('Error accessing microphone:', error)
        alert('Could not access microphone. Please check permissions.')
      }
    }
  }

  const handleTextSubmit = async (e) => {
    e.preventDefault()
    if (currentQuery.trim()) {
      try {
        setIsThinking(true)
        setConversation(prev => [
          ...prev,
          { type: 'user', message: currentQuery, timestamp: new Date().toLocaleTimeString() }
        ])

        // Use chat API for text queries
        const response = await api.sendChatMessage(currentQuery)
        
        setIsThinking(false)
        typeMessage(response.message || 'I received your message.', () => {
          setConversation(prev => [
            ...prev,
            {
              type: 'assistant',
              message: response.message || 'I received your message.',
              timestamp: new Date().toLocaleTimeString(),
              data: response.actions?.[0]?.result || null
            }
          ])
        })
        
        setCurrentQuery('')
      } catch (error) {
        setIsThinking(false)
        console.error('Chat message failed:', error)
        setConversation(prev => [
          ...prev,
          {
            type: 'assistant',
            message: `Sorry, I encountered an error: ${error.message}. Please try again.`,
            timestamp: new Date().toLocaleTimeString()
          }
        ])
      }
    }
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between mb-6"
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">Voice Assistant</h1>
          <p className="text-gray-400 text-sm sm:text-base">Your AI financial agent powered by multiple data sources</p>
        </div>
      </motion.div>

      {/* Voice Control */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass-effect rounded-2xl p-8 border border-white/10"
      >
        <div className="flex flex-col items-center justify-center py-8">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleListening}
            className={`w-32 h-32 rounded-full flex items-center justify-center text-4xl mb-4 transition-all ${
              isListening || isThinking
                ? 'bg-gradient-to-br from-red-500 to-pink-600 shadow-lg shadow-red-500/50 animate-pulse'
                : 'bg-gradient-to-br from-indigo-500 to-purple-600 shadow-lg shadow-indigo-500/50'
            }`}
          >
            {isListening ? '🎤' : isThinking ? '🤔' : '🎤'}
          </motion.button>
          <p className="text-white font-semibold text-lg mb-2">
            {isListening ? 'Listening...' : isThinking ? 'Thinking...' : 'Tap to Start Voice Command'}
          </p>
          <p className="text-gray-400 text-sm text-center max-w-md">
            Ask about balance, transactions, analytics, graphs, or data from Snowflake, Tableau, Oracle, or Razorpay
          </p>
        </div>

        {/* Text Input Alternative */}
        <form onSubmit={handleTextSubmit} className="mt-6">
          <div className="flex gap-3">
            <input
              type="text"
              value={currentQuery}
              onChange={(e) => setCurrentQuery(e.target.value)}
              placeholder="Or type your query here..."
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
      </motion.div>

      {/* Conversation */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-effect rounded-2xl p-6 border border-white/10 max-h-[600px] overflow-y-auto"
      >
        <h3 className="text-xl font-bold text-white mb-4">Conversation History</h3>
        <div className="space-y-4">
          {conversation.map((msg, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: msg.type === 'user' ? 20 : -20 }}
              animate={{ opacity: 1, x: 0 }}
              className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl p-4 ${
                  msg.type === 'user'
                    ? 'bg-gradient-to-br from-indigo-500 to-purple-600 text-white'
                    : 'bg-dark-card text-white border border-white/10'
                }`}
              >
                <p className="text-sm mb-1">{msg.message}</p>
                <p className="text-xs opacity-70">{msg.timestamp}</p>
                
                {/* Render data if available */}
                {msg.data && (
                  <div className="mt-3 pt-3 border-t border-white/20">
                    {msg.data.type === 'october-analysis' && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-3">
                          <div className="p-3 bg-white/5 rounded">
                            <p className="text-xs opacity-70 mb-1">Total Purchases</p>
                            <p className="text-xl font-bold">${msg.data.totalPurchases.toLocaleString()}</p>
                            <p className="text-xs text-green-400 mt-1">+{msg.data.change}% vs previous</p>
                          </div>
                          <div className="p-3 bg-white/5 rounded">
                            <p className="text-xs opacity-70 mb-1">Highest Purchase</p>
                            <p className="text-xl font-bold">${msg.data.highestPurchase.toLocaleString()}</p>
                            <p className="text-xs opacity-70 mt-1">{msg.data.purchaseCount} purchases</p>
                          </div>
                        </div>

                        {/* Graph */}
                        <div className="mt-4">
                          <p className="text-sm font-semibold mb-3">October Purchase Trends</p>
                          <div className="flex items-end justify-between gap-2 h-40">
                            {msg.data.chartData.map((d, i) => {
                              const maxAmount = Math.max(...msg.data.chartData.map(c => c.amount))
                              return (
                                <div key={i} className="flex-1 flex flex-col items-center group">
                                  <motion.div
                                    initial={{ height: 0 }}
                                    animate={{ height: (d.amount / maxAmount) * 150 }}
                                    transition={{ duration: 0.8, delay: i * 0.1 }}
                                    className="w-full rounded-t bg-gradient-to-t from-indigo-500 to-purple-600 relative"
                                  >
                                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity bg-dark-card px-2 py-1 rounded text-xs text-white whitespace-nowrap border border-white/10">
                                      ${d.amount.toLocaleString()}
                                    </div>
                                  </motion.div>
                                  <span className="text-xs opacity-70 mt-1">Day {d.day}</span>
                                </div>
                              )
                            })}
                          </div>
                        </div>

                        {/* Notification Creation Box */}
                        <div className="mt-4 p-4 bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border border-yellow-500/30 rounded-xl">
                          <div className="flex items-start justify-between mb-3">
                            <div>
                              <p className="text-sm font-semibold text-white mb-1">📢 Notification Created</p>
                              <p className="text-xs opacity-80">{msg.data.notification.title}</p>
                            </div>
                            <span className="px-2 py-1 bg-green-500/20 text-green-400 rounded text-xs border border-green-500/30">
                              Active
                            </span>
                          </div>
                          <p className="text-xs opacity-70 mb-3">{msg.data.notification.message}</p>
                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-xs">
                              <span className="opacity-70">Threshold Amount:</span>
                              <span className="font-semibold">${msg.data.notification.threshold.toLocaleString()}</span>
                            </div>
                            <div className="flex items-center justify-between text-xs">
                              <span className="opacity-70">Status:</span>
                              <span className="text-green-400">Enabled</span>
                            </div>
                          </div>
                          <button className="mt-3 w-full px-4 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white text-sm font-medium transition-colors">
                            Manage Notification
                          </button>
                        </div>
                      </div>
                    )}
                    {msg.data.type === 'balance' && (
                      <div className="space-y-2">
                        <p className="text-2xl font-bold">${msg.data.value.toLocaleString()}</p>
                        <p className="text-sm">Change: {msg.data.change > 0 ? '+' : ''}{msg.data.change}%</p>
                      </div>
                    )}
                    {msg.data.type === 'transactions' && (
                      <div className="space-y-2">
                        {msg.data.items.map((item) => (
                          <div key={item.id} className="flex justify-between items-center p-2 bg-white/5 rounded">
                            <div>
                              <p className="text-sm font-medium">{item.description}</p>
                              <p className="text-xs opacity-70">{item.source} • {item.date}</p>
                            </div>
                            <p className={`font-semibold ${item.amount > 0 ? 'text-green-400' : 'text-red-400'}`}>
                              {item.amount > 0 ? '+' : ''}${item.amount.toLocaleString()}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          ))}

          {/* Typing indicator */}
          {isTyping && typingMessage && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex justify-start"
            >
              <div className="max-w-[80%] rounded-2xl p-4 bg-dark-card text-white border border-white/10">
                <p className="text-sm mb-1">{typingMessage}<span className="animate-pulse">|</span></p>
                <p className="text-xs opacity-70">{new Date().toLocaleTimeString()}</p>
              </div>
            </motion.div>
          )}

          {/* Thinking indicator */}
          {isThinking && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex justify-start"
            >
              <div className="max-w-[80%] rounded-2xl p-4 bg-dark-card text-white border border-white/10">
                <div className="flex items-center gap-2">
                  <div className="flex gap-1">
                    <motion.div
                      className="w-2 h-2 bg-white rounded-full"
                      animate={{ y: [0, -8, 0] }}
                      transition={{ duration: 0.6, repeat: Infinity, delay: 0 }}
                    />
                    <motion.div
                      className="w-2 h-2 bg-white rounded-full"
                      animate={{ y: [0, -8, 0] }}
                      transition={{ duration: 0.6, repeat: Infinity, delay: 0.2 }}
                    />
                    <motion.div
                      className="w-2 h-2 bg-white rounded-full"
                      animate={{ y: [0, -8, 0] }}
                      transition={{ duration: 0.6, repeat: Infinity, delay: 0.4 }}
                    />
                  </div>
                  <p className="text-sm opacity-70">Analyzing data...</p>
                </div>
              </div>
            </motion.div>
          )}

          <div ref={conversationEndRef} />
        </div>
      </motion.div>
    </div>
  )
}

export default VoiceAssistant
