import { motion } from 'framer-motion'
import { useState } from 'react'

const Settings = () => {
  const [activeTab, setActiveTab] = useState('integrations')

  const integrations = [
    {
      id: 'snowflake',
      name: 'Snowflake',
      description: 'Data warehouse connection for financial analytics',
      status: 'Connected',
      icon: '❄️',
      color: 'from-blue-500 to-cyan-500',
      lastSync: '2024-01-11 09:15 AM',
      config: {
        account: 'your-account.snowflakecomputing.com',
        database: 'FINANCIAL_DB',
        schema: 'PRODUCTION',
        warehouse: 'COMPUTE_WH'
      }
    },
    {
      id: 'tableau',
      name: 'Tableau',
      description: 'Business intelligence and data visualization',
      status: 'Connected',
      icon: '📊',
      color: 'from-purple-500 to-pink-500',
      lastSync: '2024-01-11 08:30 AM',
      config: {
        server: 'tableau.yourcompany.com',
        site: 'Default',
        dashboards: 4
      }
    },
    {
      id: 'oracle',
      name: 'Oracle Financial Services',
      description: 'Enterprise financial management system',
      status: 'Connected',
      icon: '🔷',
      color: 'from-orange-500 to-red-500',
      lastSync: '2024-01-11 09:00 AM',
      config: {
        instance: 'oracle-financial.yourcompany.com',
        modules: ['GL', 'AP', 'AR', 'Cash Management']
      }
    },
    {
      id: 'razorpay',
      name: 'Razorpay',
      description: 'Payment gateway and transaction management',
      status: 'Connected',
      icon: '💳',
      color: 'from-indigo-500 to-purple-500',
      lastSync: '2024-01-11 08:00 AM',
      config: {
        merchantId: 'rzp_****1234',
        mode: 'Live',
        webhooks: 'Enabled'
      }
    }
  ]

  const preferences = [
    { id: 'notifications', label: 'Email Notifications', description: 'Receive email alerts for important financial events', enabled: true },
    { id: 'sms', label: 'SMS Alerts', description: 'Get SMS notifications for critical transactions', enabled: false },
    { id: 'autoSync', label: 'Auto Sync', description: 'Automatically sync data from connected sources', enabled: true },
    { id: 'reports', label: 'Weekly Reports', description: 'Receive weekly financial summary reports', enabled: true },
    { id: 'backup', label: 'Auto Backup', description: 'Automatically backup financial data daily', enabled: true }
  ]

  const securitySettings = [
    { id: '2fa', label: 'Two-Factor Authentication', description: 'Add an extra layer of security to your account', enabled: true },
    { id: 'session', label: 'Session Timeout', description: 'Automatically log out after 30 minutes of inactivity', enabled: true },
    { id: 'ip', label: 'IP Whitelist', description: 'Restrict access to specific IP addresses', enabled: false },
    { id: 'audit', label: 'Audit Logs', description: 'Track all account activities and changes', enabled: true }
  ]

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6"
      >
        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">Settings</h1>
        <p className="text-gray-400 text-sm sm:text-base">Manage your account settings and integrations</p>
      </motion.div>

      {/* Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="flex gap-2 border-b border-white/10"
      >
        {['integrations', 'preferences', 'security', 'profile'].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-3 font-medium transition-all border-b-2 ${
              activeTab === tab
                ? 'border-indigo-500 text-white'
                : 'border-transparent text-gray-400 hover:text-white'
            }`}
          >
            {tab.charAt(0).toUpperCase() + tab.slice(1)}
          </button>
        ))}
      </motion.div>

      {/* Integrations Tab */}
      {activeTab === 'integrations' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="space-y-4"
        >
          <div className="glass-effect rounded-2xl p-6 border border-white/10">
            <h3 className="text-xl font-bold text-white mb-4">Connected Integrations</h3>
            <div className="space-y-4">
              {integrations.map((integration, index) => (
                <motion.div
                  key={integration.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  className="p-4 rounded-xl bg-dark-card border border-white/10 hover:border-indigo-500/50 transition-all"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${integration.color} flex items-center justify-center text-2xl`}>
                        {integration.icon}
                      </div>
                      <div>
                        <h4 className="text-white font-semibold text-lg mb-1">{integration.name}</h4>
                        <p className="text-gray-400 text-sm">{integration.description}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded text-sm border border-green-500/30">
                        {integration.status}
                      </span>
                      <button className="px-4 py-2 rounded-lg bg-dark-card border border-white/10 text-white text-sm hover:bg-dark-card/80 transition-colors">
                        Configure
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-white/10">
                    {Object.entries(integration.config).map(([key, value]) => (
                      <div key={key}>
                        <p className="text-gray-400 text-xs mb-1">{key.charAt(0).toUpperCase() + key.slice(1)}</p>
                        <p className="text-white text-sm">{Array.isArray(value) ? value.join(', ') : value}</p>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 pt-4 border-t border-white/10">
                    <p className="text-gray-400 text-xs">Last Sync: {integration.lastSync}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <div className="glass-effect rounded-2xl p-6 border border-white/10">
            <h3 className="text-xl font-bold text-white mb-4">Available Integrations</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {['QuickBooks', 'Xero', 'Stripe', 'PayPal'].map((name, index) => (
                <motion.div
                  key={name}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  className="p-4 rounded-xl bg-dark-card border border-white/10 hover:border-indigo-500/50 transition-all cursor-pointer"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-white font-semibold mb-1">{name}</h4>
                      <p className="text-gray-400 text-sm">Click to connect</p>
                    </div>
                    <button className="px-4 py-2 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 text-white text-sm font-medium hover:opacity-90 transition-opacity">
                      Connect
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* Preferences Tab */}
      {activeTab === 'preferences' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-effect rounded-2xl p-6 border border-white/10"
        >
          <h3 className="text-xl font-bold text-white mb-6">Notification Preferences</h3>
          <div className="space-y-4">
            {preferences.map((pref, index) => (
              <motion.div
                key={pref.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + index * 0.1 }}
                className="flex items-center justify-between p-4 rounded-xl bg-dark-card border border-white/10"
              >
                <div className="flex-1">
                  <h4 className="text-white font-semibold mb-1">{pref.label}</h4>
                  <p className="text-gray-400 text-sm">{pref.description}</p>
                </div>
                <button
                  className={`relative w-14 h-8 rounded-full transition-colors ${
                    pref.enabled ? 'bg-indigo-500' : 'bg-gray-600'
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 w-6 h-6 rounded-full bg-white transition-transform ${
                      pref.enabled ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
                </button>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Security Tab */}
      {activeTab === 'security' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-effect rounded-2xl p-6 border border-white/10"
        >
          <h3 className="text-xl font-bold text-white mb-6">Security Settings</h3>
          <div className="space-y-4">
            {securitySettings.map((setting, index) => (
              <motion.div
                key={setting.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 + index * 0.1 }}
                className="flex items-center justify-between p-4 rounded-xl bg-dark-card border border-white/10"
              >
                <div className="flex-1">
                  <h4 className="text-white font-semibold mb-1">{setting.label}</h4>
                  <p className="text-gray-400 text-sm">{setting.description}</p>
                </div>
                <button
                  className={`relative w-14 h-8 rounded-full transition-colors ${
                    setting.enabled ? 'bg-indigo-500' : 'bg-gray-600'
                  }`}
                >
                  <span
                    className={`absolute top-1 left-1 w-6 h-6 rounded-full bg-white transition-transform ${
                      setting.enabled ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  />
                </button>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      {/* Profile Tab */}
      {activeTab === 'profile' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="glass-effect rounded-2xl p-6 border border-white/10"
        >
          <h3 className="text-xl font-bold text-white mb-6">Profile Settings</h3>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-gray-400 text-sm">Full Name</label>
              <input
                type="text"
                defaultValue="John Doe"
                className="w-full px-4 py-3 rounded-xl bg-dark-card border border-white/10 text-white focus:outline-none focus:border-indigo-500/50"
              />
            </div>
            <div className="space-y-2">
              <label className="text-gray-400 text-sm">Email</label>
              <input
                type="email"
                defaultValue="john.doe@example.com"
                className="w-full px-4 py-3 rounded-xl bg-dark-card border border-white/10 text-white focus:outline-none focus:border-indigo-500/50"
              />
            </div>
            <div className="space-y-2">
              <label className="text-gray-400 text-sm">Company</label>
              <input
                type="text"
                defaultValue="Your Company Inc."
                className="w-full px-4 py-3 rounded-xl bg-dark-card border border-white/10 text-white focus:outline-none focus:border-indigo-500/50"
              />
            </div>
            <div className="space-y-2">
              <label className="text-gray-400 text-sm">Timezone</label>
              <select className="w-full px-4 py-3 rounded-xl bg-dark-card border border-white/10 text-white focus:outline-none focus:border-indigo-500/50">
                <option>UTC (Coordinated Universal Time)</option>
                <option>EST (Eastern Standard Time)</option>
                <option>PST (Pacific Standard Time)</option>
              </select>
            </div>
            <button className="px-6 py-3 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 text-white font-semibold hover:opacity-90 transition-opacity">
              Save Changes
            </button>
          </div>
        </motion.div>
      )}
    </div>
  )
}

export default Settings

