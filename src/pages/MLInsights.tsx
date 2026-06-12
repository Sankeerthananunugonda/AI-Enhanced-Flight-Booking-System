import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Brain, TrendingUp, BarChart3, PieChart, Target, Zap, 
  ArrowRight, Sparkles, Calendar, MapPin
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { PageType } from '../App';

interface MLInsightsProps {
  onNavigate: (page: PageType) => void;
  onLoginClick?: () => void;
  user?: { name: string; email: string } | null;
  onLogout?: () => void;
}

export default function MLInsights({ onNavigate, onLoginClick, user, onLogout }: MLInsightsProps) {
  const [selectedModel, setSelectedModel] = useState<'forecast' | 'occupancy' | 'revenue' | 'routes'>('forecast');

  const predictions = {
    forecast: {
      title: 'Booking Forecast',
      description: 'Random Forest model predicting flight bookings for the next 30 days',
      accuracy: 94.5,
      data: [
        { date: 'Week 1', predicted: 2340, actual: 2280, confidence: 92 },
        { date: 'Week 2', predicted: 2580, actual: 2610, confidence: 91 },
        { date: 'Week 3', predicted: 2890, actual: 2850, confidence: 93 },
        { date: 'Week 4', predicted: 3120, actual: null, confidence: 94 },
      ]
    },
    occupancy: {
      title: 'Seat Occupancy Prediction',
      description: 'ML model forecasting seat fill rates across routes',
      accuracy: 91.2,
      routes: [
        { route: 'NYC → Paris', occupancy: 87, trend: 'up' },
        { route: 'London → Dubai', occupancy: 92, trend: 'up' },
        { route: 'Tokyo → Singapore', occupancy: 78, trend: 'down' },
        { route: 'Mumbai → London', occupancy: 85, trend: 'stable' },
      ]
    },
    revenue: {
      title: 'Revenue Forecast',
      description: 'Predictive analytics for quarterly revenue projections',
      accuracy: 96.8,
      quarters: [
        { quarter: 'Q1 2024', revenue: 2.8, growth: 12 },
        { quarter: 'Q2 2024', revenue: 3.2, growth: 14 },
        { quarter: 'Q3 2024', revenue: 3.6, growth: 13 },
        { quarter: 'Q4 2024', revenue: 4.1, growth: 14 },
      ]
    },
    routes: {
      title: 'High Demand Routes',
      description: 'AI-powered route demand prediction and optimization',
      accuracy: 89.7,
      predictions: [
        { route: 'NYC → Paris', demand: 'High', score: 95, reason: 'Summer peak season approaching' },
        { route: 'London → Dubai', demand: 'Very High', score: 98, reason: 'Business travel surge expected' },
        { route: 'Tokyo → Singapore', demand: 'Medium', score: 72, reason: 'Stable booking patterns' },
        { route: 'Mumbai → London', demand: 'High', score: 88, reason: 'Holiday season bookings' },
      ]
    }
  };

  const aiFeatures = [
    {
      icon: Brain,
      title: 'Random Forest Model',
      description: 'Advanced ML algorithm for accurate predictions',
      color: 'from-purple-500 to-pink-500'
    },
    {
      icon: Target,
      title: 'High Accuracy',
      description: '94.5% prediction accuracy on average',
      color: 'from-blue-500 to-cyan-500'
    },
    {
      icon: Zap,
      title: 'Real-time Processing',
      description: 'Instant insights from live data streams',
      color: 'from-green-500 to-emerald-500'
    },
    {
      icon: BarChart3,
      title: 'Trend Analysis',
      description: 'Identify patterns and market trends',
      color: 'from-orange-500 to-red-500'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar onNavigate={onNavigate} currentPage="ml-insights" onLoginClick={onLoginClick} user={user} onLogout={onLogout} />

      <div className="pt-20 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Brain className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Machine Learning Insights</h1>
            <p className="text-gray-600">Advanced AI predictions powered by Random Forest algorithms</p>
          </motion.div>

          {/* AI Features */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {aiFeatures.map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-2xl transition-all"
              >
                <div className={`w-12 h-12 bg-gradient-to-br ${feature.color} rounded-xl flex items-center justify-center mb-4`}>
                  <feature.icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-bold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-sm text-gray-600">{feature.description}</p>
              </motion.div>
            ))}
          </div>

          {/* Model Selector */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-2xl shadow-lg p-2 mb-6 flex gap-2 flex-wrap"
          >
            {(['forecast', 'occupancy', 'revenue', 'routes'] as const).map((model) => (
              <button
                key={model}
                onClick={() => setSelectedModel(model)}
                className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                  selectedModel === model
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {predictions[model].title}
              </button>
            ))}
          </motion.div>

          {/* Prediction Display */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2">
              <motion.div
                key={selectedModel}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl shadow-lg p-6"
              >
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                      {predictions[selectedModel].title}
                    </h2>
                    <p className="text-gray-600">{predictions[selectedModel].description}</p>
                  </div>
                  <div className="text-center">
                    <div className="text-3xl font-bold text-purple-600">
                      {predictions[selectedModel].accuracy}%
                    </div>
                    <p className="text-sm text-gray-600">Accuracy</p>
                  </div>
                </div>

                {selectedModel === 'forecast' && (
                  <div className="space-y-4">
                    {predictions.forecast.data.map((item, index) => (
                      <div key={index} className="bg-gray-50 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <p className="font-semibold text-gray-900">{item.date}</p>
                            <p className="text-sm text-gray-600">Confidence: {item.confidence}%</p>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-purple-600">{item.predicted}</p>
                            <p className="text-xs text-gray-500">bookings</p>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="text-gray-600">Predicted</p>
                            <p className="font-semibold text-gray-900">{item.predicted}</p>
                          </div>
                          <div>
                            <p className="text-gray-600">Actual</p>
                            <p className="font-semibold text-gray-900">{item.actual || 'TBD'}</p>
                          </div>
                        </div>
                        <div className="mt-3 w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-gradient-to-r from-purple-600 to-pink-600 h-2 rounded-full"
                            style={{ width: `${item.confidence}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {selectedModel === 'occupancy' && (
                  <div className="space-y-4">
                    {predictions.occupancy.routes.map((item, index) => (
                      <div key={index} className="bg-gray-50 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <MapPin className="w-5 h-5 text-purple-600" />
                            <p className="font-semibold text-gray-900">{item.route}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <TrendingUp className={`w-5 h-5 ${
                              item.trend === 'up' ? 'text-green-500' : 
                              item.trend === 'down' ? 'text-red-500' : 
                              'text-gray-500'
                            }`} />
                            <span className="text-2xl font-bold text-purple-600">{item.occupancy}%</span>
                          </div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-3">
                          <div 
                            className={`h-3 rounded-full ${
                              item.occupancy >= 90 ? 'bg-gradient-to-r from-red-500 to-red-600' :
                              item.occupancy >= 80 ? 'bg-gradient-to-r from-orange-500 to-orange-600' :
                              'bg-gradient-to-r from-green-500 to-green-600'
                            }`}
                            style={{ width: `${item.occupancy}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {selectedModel === 'revenue' && (
                  <div className="space-y-4">
                    {predictions.revenue.quarters.map((item, index) => (
                      <div key={index} className="bg-gray-50 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <Calendar className="w-5 h-5 text-purple-600" />
                            <p className="font-semibold text-gray-900">{item.quarter}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-purple-600">${item.revenue}M</p>
                            <p className="text-sm text-green-600 flex items-center gap-1">
                              <TrendingUp className="w-4 h-4" />
                              +{item.growth}%
                            </p>
                          </div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-gradient-to-r from-purple-600 to-pink-600 h-2 rounded-full"
                            style={{ width: `${(item.revenue / 4.1) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {selectedModel === 'routes' && (
                  <div className="space-y-4">
                    {predictions.routes.predictions.map((item, index) => (
                      <div key={index} className="bg-gray-50 rounded-xl p-4">
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <p className="font-semibold text-gray-900">{item.route}</p>
                            <p className="text-sm text-gray-600 italic">{item.reason}</p>
                          </div>
                          <div className="text-right">
                            <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                              item.demand === 'Very High' ? 'bg-red-100 text-red-700' :
                              item.demand === 'High' ? 'bg-orange-100 text-orange-700' :
                              'bg-blue-100 text-blue-700'
                            }`}>
                              {item.demand}
                            </span>
                            <p className="text-sm text-gray-600 mt-1">Score: {item.score}</p>
                          </div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-gradient-to-r from-purple-600 to-pink-600 h-2 rounded-full"
                            style={{ width: `${item.score}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1 space-y-6">
              {/* AI Generator */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-gradient-to-br from-blue-600 to-blue-500 rounded-2xl shadow-lg p-6 text-white"
              >
                <Sparkles className="w-8 h-8 mb-4" />
                <h3 className="text-xl font-bold mb-2">AI Travel Insight Generator</h3>
                <p className="text-blue-100 text-sm mb-6">
                  Get personalized travel insights powered by generative AI
                </p>

                <div className="space-y-3 mb-6">
                  <input
                    type="text"
                    placeholder="Source City"
                    className="w-full px-4 py-2 rounded-xl bg-white/20 backdrop-blur-md border border-white/30 text-white placeholder-blue-200 focus:ring-2 focus:ring-white/50 focus:border-transparent"
                  />
                  <input
                    type="text"
                    placeholder="Destination City"
                    className="w-full px-4 py-2 rounded-xl bg-white/20 backdrop-blur-md border border-white/30 text-white placeholder-blue-200 focus:ring-2 focus:ring-white/50 focus:border-transparent"
                  />
                  <input
                    type="date"
                    className="w-full px-4 py-2 rounded-xl bg-white/20 backdrop-blur-md border border-white/30 text-white placeholder-blue-200 focus:ring-2 focus:ring-white/50 focus:border-transparent"
                  />
                </div>

                <button className="w-full bg-white text-blue-600 py-3 rounded-xl font-semibold hover:shadow-lg transition-all flex items-center justify-center gap-2">
                  Generate Insight
                  <ArrowRight className="w-5 h-5" />
                </button>
              </motion.div>

              {/* Model Stats */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.6 }}
                className="bg-white rounded-2xl shadow-lg p-6"
              >
                <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <PieChart className="w-5 h-5 text-purple-600" />
                  Model Performance
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Training Data</span>
                    <span className="font-semibold text-gray-900">100K+ records</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Model Type</span>
                    <span className="font-semibold text-gray-900">Random Forest</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Last Updated</span>
                    <span className="font-semibold text-gray-900">2 hours ago</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Predictions/Day</span>
                    <span className="font-semibold text-gray-900">50K+</span>
                  </div>
                </div>
              </motion.div>

              {/* Quick Actions */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.7 }}
                className="bg-white rounded-2xl shadow-lg p-6"
              >
                <h3 className="font-bold text-gray-900 mb-4">Quick Actions</h3>
                <div className="space-y-2">
                  <button 
                    onClick={() => onNavigate('admin')}
                    className="w-full px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium text-gray-700 transition-all text-left"
                  >
                    View Admin Dashboard
                  </button>
                  <button 
                    onClick={() => onNavigate('ai-assistant')}
                    className="w-full px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium text-gray-700 transition-all text-left"
                  >
                    AI Assistant
                  </button>
                  <button className="w-full px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm font-medium text-gray-700 transition-all text-left">
                    Export Report
                  </button>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
