import Sidebar from '../components/dashboard/Sidebar'
import DashboardContent from '../components/dashboard/DashboardContent'
import RightSidebar from '../components/dashboard/RightSidebar'

function Dashboard() {
  return (
    <div className="min-h-screen bg-dark-bg flex">
      <Sidebar />
      <div className="flex-1 flex flex-col ml-20 lg:ml-20">
        <div className="flex-1 flex flex-col lg:flex-row gap-6 p-4 sm:p-6">
          <div className="flex-1 min-w-0">
            <DashboardContent />
          </div>
          <div className="hidden lg:block">
            <RightSidebar />
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard

