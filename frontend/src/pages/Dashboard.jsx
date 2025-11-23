import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import Sidebar from '../components/dashboard/Sidebar'
import DashboardContent from '../components/dashboard/DashboardContent'
import RightSidebar from '../components/dashboard/RightSidebar'
import Transactions from '../components/dashboard/Transactions'
import Documents from '../components/dashboard/Documents'
import Analytics from '../components/dashboard/Analytics'
import Calendar from '../components/dashboard/Calendar'
import Notifications from '../components/dashboard/Notifications'
import Settings from '../components/dashboard/Settings'
import VoiceAssistant from '../components/dashboard/VoiceAssistant'
import ChatAssistant from '../components/dashboard/ChatAssistant'

function Dashboard() {
  const [activeView, setActiveView] = useState('dashboard')
  const { currentUser, loading } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!loading && !currentUser) {
      navigate('/')
    }
  }, [currentUser, loading, navigate])

  if (loading) {
    return (
      <div className="min-h-screen bg-dark-bg flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    )
  }

  if (!currentUser) {
    return null
  }

  const renderContent = () => {
    switch (activeView) {
      case 'dashboard':
        return <DashboardContent />
      case 'transactions':
        return <Transactions />
      case 'documents':
        return <Documents />
      case 'analytics':
        return <Analytics />
      case 'calendar':
        return <Calendar />
      case 'notifications':
        return <Notifications />
      case 'settings':
        return <Settings />
      case 'voice':
        return <VoiceAssistant />
      case 'chat':
        return <ChatAssistant />
      default:
        return <DashboardContent />
    }
  }

  return (
    <div className="min-h-screen bg-dark-bg flex">
      <Sidebar activeView={activeView} setActiveView={setActiveView} />
      <div className="flex-1 flex flex-col ml-20 lg:ml-20">
        <div className="flex-1 flex flex-col lg:flex-row gap-6 p-4 sm:p-6">
          <div className="flex-1 min-w-0">
            {renderContent()}
          </div>
          {activeView === 'dashboard' && (
            <div className="hidden lg:block">
              <RightSidebar />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default Dashboard

