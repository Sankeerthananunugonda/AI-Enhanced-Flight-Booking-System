import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Sparkles, Send, MapPin, TrendingUp, DollarSign, 
  Clock, Plane, Star, Award
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { PageType } from '../App';

interface AIAssistantProps {
  onNavigate: (page: PageType) => void;
  onLoginClick?: () => void;
  user?: { name: string; email: string } | null;
  onLogout?: () => void;
}

export default function AIAssistant({ onNavigate, onLoginClick, user, onLogout }: AIAssistantProps) {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    {
      type: 'ai',
      content: "Hello! I'm your AI Travel Assistant. I can help you find the best flights based on your preferences. What are you looking for today?"
    }
  ]);

  const preferences = {
    airlines: ['Air France', 'Emirates', 'British Airways'],
    timeSlots: ['Morning (6 AM - 12 PM)', 'Afternoon (12 PM - 6 PM)'],
    budget: '$500 - $1500',
    destinations: ['Paris', 'Dubai', 'London', 'Tokyo']
  };

  const recommendations = [
    {
      airline: 'Emirates',
      flightNumber: 'EK 5678',
      route: 'New York → Dubai',
      price: 749,
      duration: '14h 30m',
      confidence: 95,
      reason: 'Best match for your budget and preferred airline'
    },
    {
      airline: 'Air France',
      flightNumber: 'AF 1234',
      route: 'New York → Paris',
      price: 899,
      duration: '8h 15m',
      confidence: 92,
      reason: 'Excellent timing and one of your favorite airlines'
    },
    {
      airline: 'British Airways',
      flightNumber: 'BA 9012',
      route: 'Boston → London',
      price: 1299,
      duration: '7h 45m',
      confidence: 88,
      reason: 'Fastest route to one of your frequent destinations'
    }
  ];

  const handleSend = () => {
    if (!input.trim()) return;

    setMessages([
      ...messages,
      { type: 'user', content: input },
      { 
        type: 'ai', 
        content: `Based on your query "${input}", I recommend checking out our AI-powered flight recommendations below. I've analyzed your travel history and preferences to find the best options for you.`
      }
    ]);
    setInput('');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar onNavigate={onNavigate} currentPage="ai-assistant" onLoginClick={onLoginClick} user={user} onLogout={onLogout} />

      <div className="pt-20 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-8"
          >
            <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mx-auto mb-4">
              <Sparkles className="w-10 h-10 text-white" />
            </div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">AI Travel Assistant</h1>
            <p className="text-gray-600">Get personalized flight recommendations powered by AI</p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Chat Interface */}
            <div className="lg:col-span-2 space-y-6">
              {/* Messages */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-2xl shadow-lg p-6 h-[500px] flex flex-col"
              >
                <div className="flex-1 overflow-y-auto mb-4 space-y-4">
                  {messages.map((message, index) => (
                    <div
                      key={index}
                      className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                          message.type === 'user'
                            ? 'bg-blue-600 text-white'
                            : 'bg-gray-100 text-gray-900'
                        }`}
                      >
                        {message.type === 'ai' && (
                          <div className="flex items-center gap-2 mb-2">
                            <Sparkles className="w-4 h-4 text-purple-500" />
                            <span className="text-xs font-semibold text-purple-500">AI Assistant</span>
                          </div>
                        )}
                        <p className="text-sm leading-relaxed">{message.content}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Input */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                    placeholder="Ask me anything about flights..."
                    className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <button
                    onClick={handleSend}
                    className="bg-gradient-to-r from-blue-600 to-blue-500 text-white px-6 py-3 rounded-xl hover:shadow-lg transition-all"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              </motion.div>

              {/* Quick Actions */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-2xl shadow-lg p-6"
              >
                <h3 className="font-bold text-gray-900 mb-4">Quick Questions</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {[
                    'Find cheapest flights to Paris',
                    'Best time to book for summer',
                    'Compare airlines to Dubai',
                    'Show me direct flights only'
                  ].map((question, index) => (
                    <button
                      key={index}
                      onClick={() => setInput(question)}
                      className="px-4 py-3 bg-blue-50 text-blue-700 rounded-xl text-sm font-medium hover:bg-blue-100 transition-all text-left"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1 space-y-6">
              {/* User Preferences */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-2xl shadow-lg p-6"
              >
                <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Star className="w-5 h-5 text-yellow-500" />
                  Your Preferences
                </h3>

                <div className="space-y-4">
                  <div>
                    <p className="text-xs text-gray-500 mb-2 flex items-center gap-1">
                      <Plane className="w-3 h-3" />
                      Preferred Airlines
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {preferences.airlines.map((airline) => (
                        <span key={airline} className="bg-blue-100 text-blue-700 px-2 py-1 rounded-lg text-xs font-medium">
                          {airline}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500 mb-2 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Time Slots
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {preferences.timeSlots.map((slot) => (
                        <span key={slot} className="bg-green-100 text-green-700 px-2 py-1 rounded-lg text-xs font-medium">
                          {slot}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500 mb-2 flex items-center gap-1">
                      <DollarSign className="w-3 h-3" />
                      Budget Range
                    </p>
                    <span className="bg-purple-100 text-purple-700 px-2 py-1 rounded-lg text-xs font-medium">
                      {preferences.budget}
                    </span>
                  </div>

                  <div>
                    <p className="text-xs text-gray-500 mb-2 flex items-center gap-1">
                      <MapPin className="w-3 h-3" />
                      Frequent Destinations
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {preferences.destinations.map((dest) => (
                        <span key={dest} className="bg-orange-100 text-orange-700 px-2 py-1 rounded-lg text-xs font-medium">
                          {dest}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* AI Recommendations */}
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl shadow-lg p-6 text-white"
              >
                <h3 className="font-bold mb-4 flex items-center gap-2">
                  <Award className="w-5 h-5" />
                  Top Recommendations
                </h3>

                <div className="space-y-3">
                  {recommendations.map((rec, index) => (
                    <div key={index} className="bg-white/20 backdrop-blur-md rounded-xl p-3">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-semibold text-sm">{rec.airline}</p>
                          <p className="text-xs text-purple-100">{rec.flightNumber}</p>
                        </div>
                        <div className="bg-white/30 px-2 py-1 rounded-lg">
                          <p className="text-xs font-bold">{rec.confidence}%</p>
                        </div>
                      </div>
                      <p className="text-sm mb-1">{rec.route}</p>
                      <div className="flex justify-between items-center text-xs text-purple-100">
                        <span>${rec.price}</span>
                        <span>{rec.duration}</span>
                      </div>
                      <p className="text-xs text-purple-100 mt-2 italic">{rec.reason}</p>
                    </div>
                  ))}
                </div>

                <button 
                  onClick={() => onNavigate('search-results')}
                  className="w-full mt-4 bg-white text-purple-600 py-2 rounded-xl font-semibold hover:shadow-lg transition-all"
                >
                  View All Flights
                </button>
              </motion.div>
            </div>
          </div>

          {/* AI Insights */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-6 bg-white rounded-2xl shadow-lg p-6"
          >
            <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-blue-600" />
              AI Travel Insights
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-blue-50 rounded-xl p-4">
                <p className="text-sm text-gray-600 mb-1">Best Booking Time</p>
                <p className="text-2xl font-bold text-blue-600">6-8 weeks</p>
                <p className="text-xs text-gray-500 mt-1">before departure for best prices</p>
              </div>
              <div className="bg-green-50 rounded-xl p-4">
                <p className="text-sm text-gray-600 mb-1">Price Trend</p>
                <p className="text-2xl font-bold text-green-600">↓ 12%</p>
                <p className="text-xs text-gray-500 mt-1">Prices dropping this week</p>
              </div>
              <div className="bg-purple-50 rounded-xl p-4">
                <p className="text-sm text-gray-600 mb-1">Peak Season</p>
                <p className="text-2xl font-bold text-purple-600">Jun-Aug</p>
                <p className="text-xs text-gray-500 mt-1">Book early for summer travel</p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
