import { motion } from 'framer-motion';
import { 
  Clock, Briefcase, Shield, Coffee, Wifi, Monitor, 
  CheckCircle, ArrowRight, Sparkles, Calendar, MapPin
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { FlightData, PageType } from '../App';

interface FlightDetailsProps {
  flight: FlightData;
  onProceed: () => void;
  onNavigate: (page: PageType) => void;
  onLoginClick?: () => void;
  user?: { name: string; email: string } | null;
  onLogout?: () => void;
}

export default function FlightDetails({ flight, onProceed, onNavigate, onLoginClick, user, onLogout }: FlightDetailsProps) {
  const amenities = [
    { icon: Wifi, label: 'Wi-Fi Available' },
    { icon: Monitor, label: 'In-flight Entertainment' },
    { icon: Coffee, label: 'Complimentary Meals' },
    { icon: Briefcase, label: '30kg Baggage' },
  ];

  const fareBreakdown = [
    { label: 'Base Fare', amount: flight.price * 0.7 },
    { label: 'Taxes & Fees', amount: flight.price * 0.2 },
    { label: 'Convenience Fee', amount: flight.price * 0.1 },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar onNavigate={onNavigate} currentPage="flight-details" onLoginClick={onLoginClick} user={user} onLogout={onLogout} />

      <div className="pt-20 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Flight Details</h1>
            <p className="text-gray-600">Review your flight information before booking</p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Flight Summary */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-2xl shadow-lg p-6"
              >
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-900">Flight Summary</h2>
                  <div className="bg-gradient-to-r from-blue-600 to-blue-500 text-white px-4 py-2 rounded-xl text-sm font-semibold">
                    {flight.badge || 'Selected Flight'}
                  </div>
                </div>

                <div className="space-y-6">
                  {/* Airline & Flight Number */}
                  <div className="flex items-center gap-4">
                    <div className="text-5xl">✈️</div>
                    <div>
                      <h3 className="text-2xl font-bold text-gray-900">{flight.airline}</h3>
                      <p className="text-gray-600">{flight.flightNumber}</p>
                      <p className="text-sm text-gray-500">Boeing 787-9 Dreamliner</p>
                    </div>
                  </div>

                  {/* Route */}
                  <div className="bg-blue-50 rounded-xl p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <MapPin className="w-5 h-5 text-blue-600" />
                          <p className="text-sm text-gray-600">Departure</p>
                        </div>
                        <p className="text-3xl font-bold text-gray-900">{flight.departTime}</p>
                        <p className="text-gray-700 mt-1">{flight.from}</p>
                      </div>

                      <div className="flex flex-col items-center">
                        <Clock className="w-6 h-6 text-gray-400 mb-2" />
                        <p className="text-sm font-semibold text-gray-600">{flight.duration}</p>
                        <div className="w-24 h-0.5 bg-gray-300 my-2"></div>
                        <p className="text-xs text-gray-500">
                          {flight.stops === 0 ? 'Non-stop' : `${flight.stops} stop${flight.stops > 1 ? 's' : ''}`}
                        </p>
                      </div>

                      <div>
                        <div className="flex items-center gap-2 mb-2">
                          <MapPin className="w-5 h-5 text-blue-600" />
                          <p className="text-sm text-gray-600">Arrival</p>
                        </div>
                        <p className="text-3xl font-bold text-gray-900">{flight.arrivalTime}</p>
                        <p className="text-gray-700 mt-1">{flight.to}</p>
                      </div>
                    </div>
                  </div>

                  {/* Amenities */}
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-4">Flight Amenities</h3>
                    <div className="grid grid-cols-2 gap-3">
                      {amenities.map((amenity, index) => (
                        <div key={index} className="flex items-center gap-3 bg-gray-50 rounded-xl p-3">
                          <amenity.icon className="w-5 h-5 text-blue-600" />
                          <span className="text-sm text-gray-700">{amenity.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Baggage Details */}
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-4">Baggage Allowance</h3>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between bg-gray-50 rounded-xl p-4">
                        <div className="flex items-center gap-3">
                          <Briefcase className="w-5 h-5 text-blue-600" />
                          <div>
                            <p className="font-medium text-gray-900">Checked Baggage</p>
                            <p className="text-sm text-gray-600">Up to 30 kg</p>
                          </div>
                        </div>
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      </div>
                      <div className="flex items-center justify-between bg-gray-50 rounded-xl p-4">
                        <div className="flex items-center gap-3">
                          <Briefcase className="w-5 h-5 text-blue-600" />
                          <div>
                            <p className="font-medium text-gray-900">Cabin Baggage</p>
                            <p className="text-sm text-gray-600">Up to 7 kg</p>
                          </div>
                        </div>
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>

              {/* AI Travel Insight */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl shadow-lg p-6 text-white"
              >
                <div className="flex items-start gap-4">
                  <div className="bg-white/20 backdrop-blur-md rounded-xl p-3">
                    <Sparkles className="w-8 h-8" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold mb-3">AI Travel Insight</h3>
                    <p className="text-purple-100 leading-relaxed">
                      {flight.aiInsight || "This flight offers a cost-effective option with shorter layover duration and convenient departure timing. Based on historical data, this route has a 94% on-time performance rate and high passenger satisfaction scores."}
                    </p>
                    {flight.aiScore && (
                      <div className="mt-4 flex items-center gap-2">
                        <div className="flex-1 bg-white/20 rounded-full h-2">
                          <div 
                            className="bg-white h-2 rounded-full transition-all"
                            style={{ width: `${flight.aiScore}%` }}
                          ></div>
                        </div>
                        <span className="font-semibold">{flight.aiScore}% Match</span>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            </div>

            {/* Sidebar */}
            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-white rounded-2xl shadow-lg p-6 sticky top-24"
              >
                <h3 className="text-xl font-bold text-gray-900 mb-6">Fare Summary</h3>

                <div className="space-y-4 mb-6">
                  {fareBreakdown.map((item, index) => (
                    <div key={index} className="flex justify-between items-center">
                      <span className="text-gray-600">{item.label}</span>
                      <span className="font-semibold text-gray-900">${item.amount.toFixed(2)}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-gray-200 pt-4 mb-6">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold text-gray-900">Total Amount</span>
                    <span className="text-2xl font-bold text-blue-600">${flight.price}</span>
                  </div>
                  <p className="text-sm text-gray-500 mt-1">Price per person</p>
                </div>

                <button
                  onClick={onProceed}
                  className="w-full bg-gradient-to-r from-blue-600 to-blue-500 text-white py-4 rounded-xl font-semibold hover:shadow-lg hover:scale-105 transition-all flex items-center justify-center gap-2"
                >
                  Select Seats
                  <ArrowRight className="w-5 h-5" />
                </button>

                <div className="mt-6 space-y-3">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Shield className="w-4 h-4 text-green-500" />
                    <span>Free cancellation within 24 hours</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Calendar className="w-4 h-4 text-green-500" />
                    <span>Flexible date changes available</span>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
