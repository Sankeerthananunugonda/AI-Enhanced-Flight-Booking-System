import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Filter, SlidersHorizontal, Plane, TrendingDown, 
  Zap, Star, Sparkles, ArrowRight
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { SearchData, FlightData, PageType } from '../App';

interface SearchResultsProps {
  searchData: SearchData;
  onFlightSelect: (flight: FlightData) => void;
  onNavigate: (page: PageType) => void;
  onLoginClick?: () => void;
  user?: { name: string; email: string } | null;
  onLogout?: () => void;
}

export default function SearchResults({ searchData, onFlightSelect, onNavigate, onLoginClick, user, onLogout }: SearchResultsProps) {
  const [priceRange, setPriceRange] = useState([0, 2000]);
  const [selectedStops, setSelectedStops] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState('recommended');

  const flights: FlightData[] = [
    {
      id: 'FL001',
      airline: 'Air France',
      flightNumber: 'AF 1234',
      from: searchData.from,
      to: searchData.to,
      departTime: '08:30 AM',
      arrivalTime: '10:45 PM',
      duration: '8h 15m',
      stops: 0,
      price: 899,
      aiScore: 95,
      aiInsight: 'Best balance between cost and travel duration',
      badge: 'AI Recommended'
    },
    {
      id: 'FL002',
      airline: 'Emirates',
      flightNumber: 'EK 5678',
      from: searchData.from,
      to: searchData.to,
      departTime: '11:00 AM',
      arrivalTime: '02:30 AM',
      duration: '9h 30m',
      stops: 1,
      price: 749,
      aiScore: 88,
      aiInsight: 'Great value with one convenient stop',
      badge: 'Best Value'
    },
    {
      id: 'FL003',
      airline: 'British Airways',
      flightNumber: 'BA 9012',
      from: searchData.from,
      to: searchData.to,
      departTime: '06:15 AM',
      arrivalTime: '08:00 PM',
      duration: '7h 45m',
      stops: 0,
      price: 1299,
      aiScore: 92,
      aiInsight: 'Fastest direct route available',
      badge: 'Fastest'
    },
    {
      id: 'FL004',
      airline: 'Lufthansa',
      flightNumber: 'LH 3456',
      from: searchData.from,
      to: searchData.to,
      departTime: '02:30 PM',
      arrivalTime: '05:15 AM',
      duration: '10h 45m',
      stops: 1,
      price: 599,
      aiScore: 75,
      aiInsight: 'Most affordable option with acceptable layover',
      badge: 'Cheapest'
    },
    {
      id: 'FL005',
      airline: 'Delta Airlines',
      flightNumber: 'DL 7890',
      from: searchData.from,
      to: searchData.to,
      departTime: '09:45 AM',
      arrivalTime: '11:30 PM',
      duration: '8h 45m',
      stops: 0,
      price: 979,
      aiScore: 90,
      badge: 'Most Popular'
    },
    {
      id: 'FL006',
      airline: 'Singapore Airlines',
      flightNumber: 'SQ 2345',
      from: searchData.from,
      to: searchData.to,
      departTime: '10:30 PM',
      arrivalTime: '06:45 PM',
      duration: '14h 15m',
      stops: 2,
      price: 549,
      aiScore: 68,
    },
  ];

  const airlines = [
    { name: 'Air France', logo: '🇫🇷' },
    { name: 'Emirates', logo: '🇦🇪' },
    { name: 'British Airways', logo: '🇬🇧' },
    { name: 'Lufthansa', logo: '🇩🇪' },
    { name: 'Delta Airlines', logo: '🇺🇸' },
    { name: 'Singapore Airlines', logo: '🇸🇬' },
  ];

  const getBadgeColor = (badge?: string) => {
    switch (badge) {
      case 'AI Recommended':
        return 'bg-gradient-to-r from-purple-500 to-pink-500';
      case 'Best Value':
        return 'bg-gradient-to-r from-green-500 to-emerald-500';
      case 'Fastest':
        return 'bg-gradient-to-r from-blue-500 to-cyan-500';
      case 'Cheapest':
        return 'bg-gradient-to-r from-orange-500 to-red-500';
      case 'Most Popular':
        return 'bg-gradient-to-r from-yellow-500 to-amber-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getBadgeIcon = (badge?: string) => {
    switch (badge) {
      case 'AI Recommended':
        return Sparkles;
      case 'Best Value':
        return Star;
      case 'Fastest':
        return Zap;
      case 'Cheapest':
        return TrendingDown;
      default:
        return Star;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar onNavigate={onNavigate} currentPage="search-results" onLoginClick={onLoginClick} user={user} onLogout={onLogout} />

      <div className="pt-20 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Search Summary */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-2xl shadow-lg p-6 mb-6"
          >
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  {searchData.from} → {searchData.to}
                </h1>
                <p className="text-gray-600">
                  {searchData.departDate} • {searchData.travelers} {searchData.travelers === 1 ? 'Traveler' : 'Travelers'} • {searchData.tripType.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button className="px-4 py-2 border border-gray-300 rounded-xl hover:bg-gray-50 transition-colors flex items-center gap-2">
                  <SlidersHorizontal className="w-4 h-4" />
                  Modify Search
                </button>
              </div>
            </div>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Filters Sidebar */}
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="lg:col-span-1"
            >
              <div className="bg-white rounded-2xl shadow-lg p-6 sticky top-24">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                    <Filter className="w-5 h-5" />
                    Filters
                  </h2>
                  <button className="text-blue-600 text-sm font-medium hover:underline">
                    Clear All
                  </button>
                </div>

                {/* Price Range */}
                <div className="mb-6 pb-6 border-b border-gray-200">
                  <h3 className="font-semibold text-gray-900 mb-3">Price Range</h3>
                  <div className="space-y-3">
                    <input
                      type="range"
                      min="0"
                      max="2000"
                      value={priceRange[1]}
                      onChange={(e) => setPriceRange([priceRange[0], parseInt(e.target.value)])}
                      className="w-full"
                    />
                    <div className="flex justify-between text-sm text-gray-600">
                      <span>${priceRange[0]}</span>
                      <span>${priceRange[1]}</span>
                    </div>
                  </div>
                </div>

                {/* Stops */}
                <div className="mb-6 pb-6 border-b border-gray-200">
                  <h3 className="font-semibold text-gray-900 mb-3">Stops</h3>
                  <div className="space-y-2">
                    {['Non-stop', '1 Stop', '2+ Stops'].map((stop) => (
                      <label key={stop} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={selectedStops.includes(stop)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedStops([...selectedStops, stop]);
                            } else {
                              setSelectedStops(selectedStops.filter(s => s !== stop));
                            }
                          }}
                          className="w-4 h-4 text-blue-600 rounded"
                        />
                        <span className="text-gray-700">{stop}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Airlines */}
                <div className="mb-6">
                  <h3 className="font-semibold text-gray-900 mb-3">Airlines</h3>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {airlines.map((airline) => (
                      <label key={airline.name} className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" className="w-4 h-4 text-blue-600 rounded" />
                        <span className="text-2xl">{airline.logo}</span>
                        <span className="text-gray-700 text-sm">{airline.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Results */}
            <div className="lg:col-span-3">
              {/* Sort Options */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl shadow-lg p-4 mb-6"
              >
                <div className="flex items-center justify-between">
                  <p className="text-gray-600">
                    <span className="font-semibold text-gray-900">{flights.length}</span> flights found
                  </p>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-600">Sort by:</span>
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="px-4 py-2 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      <option value="recommended">AI Recommended</option>
                      <option value="price-low">Price: Low to High</option>
                      <option value="price-high">Price: High to Low</option>
                      <option value="duration">Duration</option>
                      <option value="departure">Departure Time</option>
                    </select>
                  </div>
                </div>
              </motion.div>

              {/* Flight Cards */}
              <div className="space-y-4">
                {flights.map((flight, index) => (
                  <motion.div
                    key={flight.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all overflow-hidden border border-gray-100 group"
                  >
                    {flight.badge && (
                      <div className={`${getBadgeColor(flight.badge)} text-white px-4 py-2 flex items-center gap-2 text-sm font-semibold`}>
                        {(() => {
                          const Icon = getBadgeIcon(flight.badge);
                          return <Icon className="w-4 h-4" />;
                        })()}
                        {flight.badge}
                        {flight.aiScore && (
                          <span className="ml-auto">{flight.aiScore}% Match</span>
                        )}
                      </div>
                    )}
                    
                    <div className="p-6">
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                        {/* Airline Info */}
                        <div className="md:col-span-2">
                          <div className="text-4xl mb-2">
                            {airlines.find(a => a.name === flight.airline)?.logo || '✈️'}
                          </div>
                          <p className="font-semibold text-gray-900">{flight.airline}</p>
                          <p className="text-sm text-gray-500">{flight.flightNumber}</p>
                        </div>

                        {/* Flight Details */}
                        <div className="md:col-span-7">
                          <div className="flex items-center justify-between">
                            <div className="text-center">
                              <p className="text-2xl font-bold text-gray-900">{flight.departTime}</p>
                              <p className="text-sm text-gray-500 mt-1">{flight.from.split('(')[0]}</p>
                            </div>

                            <div className="flex-1 mx-4">
                              <div className="relative">
                                <div className="border-t-2 border-gray-300 border-dashed"></div>
                                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white px-3">
                                  <Plane className="w-5 h-5 text-gray-400 rotate-90" />
                                </div>
                              </div>
                              <div className="text-center mt-2">
                                <p className="text-sm text-gray-600 font-medium">{flight.duration}</p>
                                <p className="text-xs text-gray-500">
                                  {flight.stops === 0 ? 'Non-stop' : `${flight.stops} stop${flight.stops > 1 ? 's' : ''}`}
                                </p>
                              </div>
                            </div>

                            <div className="text-center">
                              <p className="text-2xl font-bold text-gray-900">{flight.arrivalTime}</p>
                              <p className="text-sm text-gray-500 mt-1">{flight.to.split('(')[0]}</p>
                            </div>
                          </div>

                          {/* AI Insight */}
                          {flight.aiInsight && (
                            <div className="mt-4 bg-blue-50 rounded-xl p-3 flex items-start gap-2">
                              <Sparkles className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                              <p className="text-sm text-blue-900">
                                <span className="font-semibold">AI Insight:</span> {flight.aiInsight}
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Price & Action */}
                        <div className="md:col-span-3 text-center md:text-right">
                          <div className="mb-4">
                            <p className="text-3xl font-bold text-gray-900">${flight.price}</p>
                            <p className="text-sm text-gray-500">per person</p>
                          </div>
                          <button
                            onClick={() => onFlightSelect(flight)}
                            className="w-full bg-gradient-to-r from-blue-600 to-blue-500 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg hover:scale-105 transition-all flex items-center justify-center gap-2"
                          >
                            Select Flight
                            <ArrowRight className="w-4 h-4" />
                          </button>
                          <button className="w-full mt-2 text-blue-600 text-sm font-medium hover:underline">
                            View Details
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
