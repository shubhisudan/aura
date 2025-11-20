import { motion } from 'framer-motion'
import { useInView } from 'framer-motion'
import { useRef } from 'react'

const FeatureCard = ({ icon, title, description, delay }) => {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 50 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
      transition={{ duration: 0.6, delay }}
      whileHover={{ y: -10, scale: 1.02 }}
      className="glass-effect rounded-2xl p-8 border border-white/10 hover:border-indigo-500/50 transition-all"
    >
      <motion.div
        whileHover={{ rotate: 360, scale: 1.1 }}
        transition={{ duration: 0.6 }}
        className="w-16 h-16 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center mb-6"
      >
        <span className="text-3xl">{icon}</span>
      </motion.div>
      <h3 className="text-2xl font-bold mb-4 text-white">{title}</h3>
      <p className="text-gray-400 leading-relaxed">{description}</p>
    </motion.div>
  )
}

const Features = () => {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: '-100px' })

  const features = [
    {
      icon: '🎤',
      title: 'Voice Commands',
      description: 'Control your finances with natural voice commands. Ask questions, make payments, and get instant responses.',
    },
    {
      icon: '💳',
      title: 'Smart Payments',
      description: 'Seamlessly process payments through voice. Secure, fast, and intuitive payment experience.',
    },
    {
      icon: '📊',
      title: 'Real-time Analytics',
      description: 'Get instant insights into your spending patterns and financial health with AI-powered analytics.',
    },
    {
      icon: '🔒',
      title: 'Bank-Grade Security',
      description: 'Your financial data is protected with enterprise-level encryption and security protocols.',
    },
    {
      icon: '⚡',
      title: 'Lightning Fast',
      description: 'Experience instant responses and real-time processing for all your financial transactions.',
    },
    {
      icon: '🤖',
      title: 'AI-Powered',
      description: 'Advanced AI understands context and learns from your behavior to provide personalized assistance.',
    },
  ]

  return (
    <section ref={ref} className="relative py-32 px-6 sm:px-8 lg:px-12">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-20"
        >
          <motion.h2
            initial={{ opacity: 0, scale: 0.9 }}
            animate={isInView ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="text-5xl sm:text-6xl md:text-7xl font-bold mb-6"
          >
            <span className="gradient-text">Powerful Features</span>
            <br />
            <span className="text-white">At Your Fingertips</span>
          </motion.h2>
          <motion.p
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : { opacity: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="text-xl text-gray-400 max-w-2xl mx-auto"
          >
            Everything you need to manage your finances efficiently, all through voice interaction.
          </motion.p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <FeatureCard
              key={index}
              {...feature}
              delay={index * 0.1}
            />
          ))}
        </div>
      </div>

      {/* Floating particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => {
          const randomX = typeof window !== 'undefined' ? Math.random() * window.innerWidth : Math.random() * 1000
          const randomY = typeof window !== 'undefined' ? Math.random() * window.innerHeight : Math.random() * 1000
          return (
            <motion.div
              key={i}
              className="absolute w-2 h-2 bg-indigo-500/30 rounded-full"
              initial={{
                x: randomX,
                y: randomY,
              }}
              animate={{
                y: [null, typeof window !== 'undefined' ? Math.random() * window.innerHeight : randomY + 200],
                opacity: [0.3, 0.8, 0.3],
              }}
              transition={{
                duration: Math.random() * 10 + 10,
                repeat: Infinity,
                delay: Math.random() * 5,
              }}
            />
          )
        })}
      </div>
    </section>
  )
}

export default Features

