import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  LayoutDashboard, Plane, Calendar, Users, DollarSign, TrendingUp, 
  BarChart3, Menu, X, Settings, Bell, Search, Activity, Globe
} from 'lucide-react';
import { PageType } from '../App';

interface AdminDashboardProps {
  onNavigate: (page: PageType) => void;
}

export default function AdminDashboard({ onNavigate }: AdminDashboardProps) {
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const stats = [
    { 
      label: 'Total Flights', 
      value: '1,234', 
      change: '+12%', 
      icon: Plane, 
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50'
    },
    { 
      label: 'Total Bookings', 
      value: '8,567', 
      change: '+23%', 
      icon: Calendar, 
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-50'
    },
    { 
      label: 'Active Users', 
      value: '12,345', 
      change: '+8%', 
      icon: Users, 
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-50'
    },
    { 
      label: 'Revenue', 
      value: '$2.4M', 
      change: '+15%', 
      icon: DollarSign, 
      color: 'from-orange-500 to-orange-600',
      bgColor: 'bg-orange-50'
    },
  ];

  const sidebarItems = [
    { icon: LayoutDashboard, label: 'Dashboard', active: true },
    { icon: Plane, label: 'Flights', active: false },
    { icon: Calendar, label: 'Bookings', active: false },
    { icon: Users, label: 'Users', active: false },
    { icon: BarChart3, label: 'Analytics', active: false },
    { icon: Activity, label: 'AI Insights', active: false },
    { icon: Globe, label: 'Reports', active: false },
    { icon: Settings, label: 'Settings', active: false },
  ];

  const recentBookings = [
    { id: 'BK7F3G9H2K', user: 'John Doe', route: 'NYC → Paris', amount: '$899', status: 'confirmed' },
    { id: 'BK3M8P5T1N', user: 'Jane Smith', route: 'London → Dubai', amount: '$749', status: 'confirmed' },
    { id: 'BK9R2L6K4P', user: 'Mike Johnson', route: 'SF → Tokyo', amount: '$1,299', status: 'pending' },
    { id: 'BK5H7N3M9Q', user: 'Sarah Williams', route: 'Mumbai → Singapore', amount: '$549', status: 'confirmed' },
    { id: 'BK1W4Y8D6Z', user: 'Tom Brown', route: 'Boston → London', amount: '$1,099', status: 'cancelled' },
  ];

  const popularRoutes = [
    { route: 'New York → Paris', bookings: 1234, revenue: '$1.1M', trend: 'up' },
    { route: 'London → Dubai', bookings: 987, revenue: '$890K', trend: 'up' },
    { route: 'Tokyo → Singapore', bookings: 756, revenue: '$720K', trend: 'down' },
    { route: 'Mumbai → London', bookings: 654, revenue: '$680K', trend: 'up' },
  ];

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Top Navigation */}
      <div className="fixed top-0 left-0 right-0 z-50 bg-slate-800 border-b border-slate-700">
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-white hover:bg-slate-700 p-2 rounded-lg transition-colors"
            >
              {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
            <div 
              className="flex items-center gap-2 cursor-pointer"
              onClick={() => onNavigate('home')}
            >
              <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-400 rounded-xl flex items-center justify-center">
                <Plane className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">AI FlyBook</h1>
                <p className="text-xs text-gray-400">Admin Panel</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search..."
                className="pl-10 pr-4 py-2 bg-slate-700 text-white rounded-lg border border-slate-600 focus:ring-2 focus:ring-blue-500 focus:border-transparent w-64"
              />
            </div>
            <button className="relative text-white hover:bg-slate-700 p-2 rounded-lg transition-colors">
              <Bell className="w-6 h-6" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
            </button>
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold">
              A
            </div>
          </div>
        </div>
      </div>

      <div className="flex pt-16">
        {/* Sidebar */}
        {sidebarOpen && (
          <motion.div
            initial={{ x: -300 }}
            animate={{ x: 0 }}
            className="fixed left-0 top-16 bottom-0 w-64 bg-slate-800 border-r border-slate-700 overflow-y-auto"
          >
            <div className="p-4 space-y-2">
              {sidebarItems.map((item, index) => (
                <button
                  key={index}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                    item.active
                      ? 'bg-blue-600 text-white'
                      : 'text-gray-400 hover:bg-slate-700 hover:text-white'
                  }`}
                >
                  <item.icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {/* Main Content */}
        <div className={`flex-1 p-6 ${sidebarOpen ? 'ml-64' : 'ml-0'} transition-all`}>
          <div className="max-w-7xl mx-auto">
            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
              {stats.map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-slate-800 rounded-2xl p-6 border border-slate-700"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div className={`w-12 h-12 ${stat.bgColor} rounded-xl flex items-center justify-center`}>
                      <stat.icon className="w-6 h-6 text-blue-600" />
                    </div>
                    <span className="text-green-400 text-sm font-semibold flex items-center gap-1">
                      <TrendingUp className="w-4 h-4" />
                      {stat.change}
                    </span>
                  </div>
                  <p className="text-gray-400 text-sm mb-1">{stat.label}</p>
                  <p className="text-3xl font-bold text-white">{stat.value}</p>
                </motion.div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Booking Trends */}
              <div className="lg:col-span-2">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                  className="bg-slate-800 rounded-2xl p-6 border border-slate-700 mb-6"
                >
                  <h2 className="text-xl font-bold text-white mb-6">Booking Trends</h2>
                  <div className="h-64 flex items-end justify-between gap-2">
                    {[65, 85, 75, 95, 70, 90, 80, 100, 85, 95, 88, 92].map((height, index) => (
                      <div key={index} className="flex-1 flex flex-col items-center gap-2">
                        <div 
                          className="w-full bg-gradient-to-t from-blue-600 to-blue-400 rounded-t-lg transition-all hover:from-blue-500 hover:to-blue-300"
                          style={{ height: `${height}%` }}
                        ></div>
                        <span className="text-xs text-gray-400">{index + 1}</span>
                      </div>
                    ))}
                  </div>
                </motion.div>

                {/* Recent Bookings */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="bg-slate-800 rounded-2xl p-6 border border-slate-700"
                >
                  <h2 className="text-xl font-bold text-white mb-6">Recent Bookings</h2>
                  <div className="space-y-3">
                    {recentBookings.map((booking, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-4 bg-slate-700/50 rounded-xl hover:bg-slate-700 transition-colors"
                      >
                        <div>
                          <p className="font-semibold text-white">{booking.user}</p>
                          <p className="text-sm text-gray-400">{booking.id}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-white">{booking.route}</p>
                          <p className="text-sm text-gray-400">{booking.amount}</p>
                        </div>
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          booking.status === 'confirmed' ? 'bg-green-500/20 text-green-400' :
                          booking.status === 'pending' ? 'bg-yellow-500/20 text-yellow-400' :
                          'bg-red-500/20 text-red-400'
                        }`}>
                          {booking.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </motion.div>
              </div>

              {/* Sidebar Widgets */}
              <div className="space-y-6">
                {/* Popular Routes */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.4 }}
                  className="bg-slate-800 rounded-2xl p-6 border border-slate-700"
                >
                  <h2 className="text-xl font-bold text-white mb-6">High Demand Routes</h2>
                  <div className="space-y-4">
                    {popularRoutes.map((route, index) => (
                      <div key={index} className="pb-4 border-b border-slate-700 last:border-0">
                        <div className="flex items-center justify-between mb-2">
                          <p className="font-semibold text-white text-sm">{route.route}</p>
                          <TrendingUp className={`w-4 h-4 ${route.trend === 'up' ? 'text-green-400' : 'text-red-400'}`} />
                        </div>
                        <div className="flex justify-between text-sm text-gray-400">
                          <span>{route.bookings} bookings</span>
                          <span className="text-green-400">{route.revenue}</span>
                        </div>
                        <div className="mt-2 w-full bg-slate-700 rounded-full h-2">
                          <div 
                            className="bg-gradient-to-r from-blue-600 to-blue-400 h-2 rounded-full"
                            style={{ width: `${(route.bookings / 1234) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>

                {/* AI Predictions */}
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.5 }}
                  className="bg-gradient-to-br from-purple-600 to-pink-600 rounded-2xl p-6"
                >
                  <h2 className="text-xl font-bold text-white mb-4">AI Predictions</h2>
                  <div className="space-y-3">
                    <div className="bg-white/20 backdrop-blur-md rounded-xl p-4">
                      <p className="text-sm text-purple-100 mb-1">Occupancy Rate</p>
                      <p className="text-2xl font-bold text-white">87%</p>
                      <p className="text-xs text-purple-100 mt-1">Next 30 days</p>
                    </div>
                    <div className="bg-white/20 backdrop-blur-md rounded-xl p-4">
                      <p className="text-sm text-purple-100 mb-1">Revenue Forecast</p>
                      <p className="text-2xl font-bold text-white">$3.2M</p>
                      <p className="text-xs text-purple-100 mt-1">Next quarter</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => onNavigate('ml-insights')}
                    className="w-full mt-4 bg-white text-purple-600 py-2 rounded-xl font-semibold hover:shadow-lg transition-all"
                  >
                    View ML Insights
                  </button>
                </motion.div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
