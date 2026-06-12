import { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, Users, Download, Eye, Settings, CheckCircle, XCircle, Clock } from 'lucide-react';
import Navbar from '../components/Navbar';
import { PageType } from '../App';
import { 
  downloadTicket, getAirportCode, calculateBoardingTime, generateRandomGate 
} from '../utils/ticketDownload';

interface MyBookingsProps {
  onNavigate: (page: PageType) => void;
  onLoginClick?: () => void;
  user?: { name: string; email: string } | null;
  onLogout?: () => void;
}

export default function MyBookings({ onNavigate, onLoginClick, user, onLogout }: MyBookingsProps) {
  const [activeTab, setActiveTab] = useState<'upcoming' | 'completed' | 'cancelled'>('upcoming');

  const bookings = [
    {
      id: 'BK7F3G9H2K',
      destination: 'Paris',
      landmark: 'Eiffel Tower',
      image: 'https://images.unsplash.com/photo-1511739001486-6bfe10ce785f?w=800&q=80',
      route: 'New York (JFK) → Paris (CDG)',
      airline: 'Air France',
      flightNumber: 'AF 1234',
      date: '2024-06-15',
      time: '08:30 AM',
      passengers: 2,
      price: 1798,
      seats: '12A, 12B',
      status: 'upcoming',
      badge: 'Confirmed'
    },
    {
      id: 'BK3M8P5T1N',
      destination: 'Dubai',
      landmark: 'Burj Khalifa',
      image: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=800&q=80',
      route: 'London (LHR) → Dubai (DXB)',
      airline: 'Emirates',
      flightNumber: 'EK 5678',
      date: '2024-07-20',
      time: '11:00 AM',
      passengers: 1,
      price: 749,
      seats: '8C',
      status: 'upcoming',
      badge: 'Confirmed'
    },
    {
      id: 'BK9R2L6K4P',
      destination: 'Tokyo',
      landmark: 'Tokyo Tower',
      image: 'https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&q=80',
      route: 'San Francisco (SFO) → Tokyo (NRT)',
      airline: 'ANA',
      flightNumber: 'NH 7890',
      date: '2024-05-10',
      time: '02:30 PM',
      passengers: 3,
      price: 2547,
      seats: '15A, 15B, 15C',
      status: 'completed',
      badge: 'Completed'
    },
    {
      id: 'BK5H7N3M9Q',
      destination: 'Singapore',
      landmark: 'Marina Bay Sands',
      image: 'https://images.unsplash.com/photo-1525625293386-3f8f99389edd?w=800&q=80',
      route: 'Mumbai (BOM) → Singapore (SIN)',
      airline: 'Singapore Airlines',
      flightNumber: 'SQ 2345',
      date: '2024-04-22',
      time: '10:30 PM',
      passengers: 2,
      price: 1098,
      seats: '20D, 20E',
      status: 'completed',
      badge: 'Completed'
    },
    {
      id: 'BK1W4Y8D6Z',
      destination: 'London',
      landmark: 'Big Ben',
      image: 'https://images.unsplash.com/photo-1513635269975-59663e0ac1ad?w=800&q=80',
      route: 'Boston (BOS) → London (LHR)',
      airline: 'British Airways',
      flightNumber: 'BA 9012',
      date: '2024-03-15',
      time: '06:15 AM',
      passengers: 1,
      price: 1299,
      seats: '5A',
      status: 'cancelled',
      badge: 'Cancelled'
    },
  ];

  const filteredBookings = bookings.filter(booking => booking.status === activeTab);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'upcoming':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'completed':
        return <Clock className="w-5 h-5 text-blue-500" />;
      case 'cancelled':
        return <XCircle className="w-5 h-5 text-red-500" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'upcoming':
        return 'bg-green-100 text-green-700';
      case 'completed':
        return 'bg-blue-100 text-blue-700';
      case 'cancelled':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar onNavigate={onNavigate} currentPage="my-bookings" onLoginClick={onLoginClick} user={user} onLogout={onLogout} />

      <div className="pt-20 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <h1 className="text-3xl font-bold text-gray-900 mb-2">My Bookings</h1>
            <p className="text-gray-600">Manage and track all your flight bookings</p>
          </motion.div>

          {/* Tabs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl shadow-lg p-2 mb-6 flex gap-2"
          >
            {(['upcoming', 'completed', 'cancelled'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 px-6 py-3 rounded-xl font-semibold transition-all ${
                  activeTab === tab
                    ? 'bg-blue-600 text-white shadow-lg'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                <span className="ml-2 text-sm">
                  ({bookings.filter(b => b.status === tab).length})
                </span>
              </button>
            ))}
          </motion.div>

          {/* Bookings Grid */}
          {filteredBookings.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-2xl shadow-lg p-12 text-center"
            >
              <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-10 h-10 text-gray-400" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">No {activeTab} bookings</h3>
              <p className="text-gray-600 mb-6">You don't have any {activeTab} bookings at the moment</p>
              <button
                onClick={() => onNavigate('home')}
                className="bg-gradient-to-r from-blue-600 to-blue-500 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg hover:scale-105 transition-all"
              >
                Book a Flight
              </button>
            </motion.div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredBookings.map((booking, index) => (
                <motion.div
                  key={booking.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 * index }}
                  className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all group"
                >
                  {/* Destination Image */}
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={booking.image}
                      alt={booking.landmark}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                    <div className="absolute bottom-4 left-4 text-white">
                      <h3 className="text-2xl font-bold mb-1">{booking.destination}</h3>
                      <p className="text-sm text-gray-200">{booking.landmark}</p>
                    </div>
                    <div className={`absolute top-4 right-4 ${getStatusColor(booking.status)} px-3 py-1.5 rounded-full text-sm font-semibold flex items-center gap-1`}>
                      {getStatusIcon(booking.status)}
                      {booking.badge}
                    </div>
                  </div>

                  {/* Booking Details */}
                  <div className="p-6">
                    {/* Flight Info */}
                    <div className="mb-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <p className="font-bold text-gray-900 text-lg">{booking.airline}</p>
                          <p className="text-sm text-gray-600">{booking.flightNumber}</p>
                        </div>
                        <div className="text-3xl">✈️</div>
                      </div>
                      <p className="text-sm text-gray-700 mb-1">{booking.route}</p>
                    </div>

                    {/* Details Grid */}
                    <div className="grid grid-cols-2 gap-4 mb-4 pb-4 border-b border-gray-200">
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Booking ID</p>
                        <p className="font-semibold text-gray-900 text-sm">{booking.id}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Travel Date</p>
                        <p className="font-semibold text-gray-900 text-sm">{booking.date}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Departure</p>
                        <p className="font-semibold text-gray-900 text-sm">{booking.time}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Passengers</p>
                        <p className="font-semibold text-gray-900 text-sm flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          {booking.passengers}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Seats</p>
                        <p className="font-semibold text-gray-900 text-sm">{booking.seats}</p>
                      </div>
                      <div>
                        <p className="text-xs text-gray-500 mb-1">Total Fare</p>
                        <p className="font-semibold text-blue-600 text-sm">${booking.price}</p>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="grid grid-cols-3 gap-2">
                      <button className="flex items-center justify-center gap-1 px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all">
                        <Eye className="w-4 h-4" />
                        Details
                      </button>
                      <button className="flex items-center justify-center gap-1 px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 transition-all">
                        <Settings className="w-4 h-4" />
                        Manage
                      </button>
                      <button 
                        onClick={() => downloadTicket({
                          bookingId: booking.id,
                          airline: booking.airline,
                          flightNumber: booking.flightNumber,
                          from: booking.route.split('→')[0].trim(),
                          to: booking.route.split('→')[1].trim(),
                          fromCode: getAirportCode(booking.route.split('→')[0].trim()),
                          toCode: getAirportCode(booking.route.split('→')[1].trim()),
                          departDate: booking.date,
                          departTime: booking.time,
                          arrivalTime: '10:45 PM',
                          duration: '8h 15m',
                          seat: booking.seats,
                          gate: generateRandomGate(),
                          boardingTime: calculateBoardingTime(booking.time),
                          class: 'Economy',
                          passenger: {
                            name: user?.name || 'Guest Traveler',
                            email: user?.email || 'guest@aiflybook.com'
                          },
                          price: booking.price
                        })}
                        className="flex items-center justify-center gap-1 px-3 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition-all"
                      >
                        <Download className="w-4 h-4" />
                        Ticket
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
