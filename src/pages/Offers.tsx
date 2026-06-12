import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Tag, Clock, Gift, Sparkles, 
  Calendar, Plane, ArrowRight, Percent, Shield, Zap
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { PageType } from '../App';

interface OffersProps {
  onNavigate: (page: PageType) => void;
  onLoginClick?: () => void;
  user?: { name: string; email: string } | null;
  onLogout?: () => void;
}

export default function Offers({ onNavigate, onLoginClick, user, onLogout }: OffersProps) {
  const [activeTab, setActiveTab] = useState<'all' | 'flights' | 'seasonal' | 'exclusive'>('all');

  const offers = [
    {
      id: 1,
      title: 'Summer Sale 2024',
      description: 'Fly to Europe with up to 40% off on select routes',
      discount: '40% OFF',
      code: 'SUMMER40',
      validUntil: '2024-08-31',
      image: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?w=800&q=80',
      category: 'seasonal',
      color: 'from-orange-500 to-red-500',
      routes: ['New York → Paris', 'London → Rome', 'Boston → Barcelona'],
      terms: 'Valid for bookings until Aug 31, 2024. Travel dates: Jun 1 - Sep 30, 2024.',
      badge: 'Limited Time'
    },
    {
      id: 2,
      title: 'First Flight Special',
      description: 'Get 25% off on your first booking with AI FlyBook',
      discount: '25% OFF',
      code: 'FIRST25',
      validUntil: '2024-12-31',
      image: 'https://images.unsplash.com/photo-1464037866556-6812c9d1c72e?w=800&q=80',
      category: 'exclusive',
      color: 'from-purple-500 to-pink-500',
      routes: ['All Routes'],
      terms: 'Valid for new users only. One-time use per account.',
      badge: 'New Users'
    },
    {
      id: 3,
      title: 'Weekend Getaway',
      description: 'Book Friday to Sunday flights and save 30%',
      discount: '30% OFF',
      code: 'WEEKEND30',
      validUntil: '2024-07-31',
      image: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=800&q=80',
      category: 'flights',
      color: 'from-blue-500 to-cyan-500',
      routes: ['Domestic Flights', 'Short-haul International'],
      terms: 'Valid for weekend departures only. Minimum 2-day stay required.',
      badge: 'Weekend Only'
    },
    {
      id: 4,
      title: 'Business Class Upgrade',
      description: 'Upgrade to business class for just $199 extra',
      discount: '$199',
      code: 'BIZCLASS199',
      validUntil: '2024-09-30',
      image: 'https://images.unsplash.com/photo-1583992961571-3b8c8b7d7a4a?w=800&q=80',
      category: 'exclusive',
      color: 'from-green-500 to-emerald-500',
      routes: ['Long-haul International Flights'],
      terms: 'Subject to availability. Valid on economy bookings only.',
      badge: 'Premium'
    },
    {
      id: 5,
      title: 'Early Bird Special',
      description: 'Book 60 days in advance and save 35%',
      discount: '35% OFF',
      code: 'EARLY35',
      validUntil: '2024-12-31',
      image: 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?w=800&q=80',
      category: 'flights',
      color: 'from-yellow-500 to-orange-500',
      routes: ['All International Routes'],
      terms: 'Booking must be made at least 60 days before departure.',
      badge: 'Plan Ahead'
    },
    {
      id: 6,
      title: 'Family Travel Package',
      description: 'Book for 4+ travelers and get 20% off + free seat selection',
      discount: '20% OFF',
      code: 'FAMILY20',
      validUntil: '2024-10-31',
      image: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800&q=80',
      category: 'seasonal',
      color: 'from-pink-500 to-rose-500',
      routes: ['All Routes'],
      terms: 'Valid for groups of 4 or more travelers on the same booking.',
      badge: 'Group Deal'
    },
    {
      id: 7,
      title: 'Cyber Monday Mega Sale',
      description: 'Flash sale! 50% off on all routes for 24 hours only',
      discount: '50% OFF',
      code: 'CYBER50',
      validUntil: '2024-06-30',
      image: 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=800&q=80',
      category: 'exclusive',
      color: 'from-red-500 to-pink-500',
      routes: ['All Routes Worldwide'],
      terms: 'Limited quantity available. First come, first served.',
      badge: 'Flash Sale'
    },
    {
      id: 8,
      title: 'Student & Youth Discount',
      description: 'Under 26? Get 15% off on all bookings year-round',
      discount: '15% OFF',
      code: 'YOUTH15',
      validUntil: '2024-12-31',
      image: 'https://images.unsplash.com/photo-1523906834658-6e24ef2386f9?w=800&q=80',
      category: 'exclusive',
      color: 'from-indigo-500 to-purple-500',
      routes: ['All Routes'],
      terms: 'Valid student/youth ID required at check-in. Age under 26.',
      badge: 'Student'
    },
  ];

  const filteredOffers = activeTab === 'all' 
    ? offers 
    : offers.filter(offer => offer.category === activeTab);

  const benefits = [
    {
      icon: Percent,
      title: 'Best Prices Guaranteed',
      description: 'We match any lower price you find'
    },
    {
      icon: Shield,
      title: 'Secure Bookings',
      description: 'Protected payment processing'
    },
    {
      icon: Zap,
      title: 'Instant Confirmation',
      description: 'Get your tickets immediately'
    },
    {
      icon: Clock,
      title: 'Flexible Changes',
      description: '24-hour free cancellation'
    }
  ];

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    alert(`Promo code "${code}" copied to clipboard!`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar onNavigate={onNavigate} currentPage="home" onLoginClick={onLoginClick} user={user} onLogout={onLogout} />

      <div className="pt-20 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-orange-100 to-red-100 text-orange-700 px-4 py-2 rounded-full text-sm font-semibold mb-4">
              <Gift className="w-4 h-4" />
              Limited Time Offers
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Exclusive Flight Deals
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Save big on your next adventure with our special offers and promotional codes
            </p>
          </motion.div>

          {/* Benefits Bar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl shadow-lg p-6 mb-8"
          >
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {benefits.map((benefit, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <benefit.icon className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 text-sm">{benefit.title}</h3>
                    <p className="text-xs text-gray-600">{benefit.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Filter Tabs */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl shadow-lg p-2 mb-8 flex gap-2 flex-wrap"
          >
            {(['all', 'flights', 'seasonal', 'exclusive'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                  activeTab === tab
                    ? 'bg-gradient-to-r from-blue-600 to-blue-500 text-white shadow-lg'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                <span className="ml-2 text-sm">
                  ({tab === 'all' ? offers.length : offers.filter(o => o.category === tab).length})
                </span>
              </button>
            ))}
          </motion.div>

          {/* Offers Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
            {filteredOffers.map((offer, index) => (
              <motion.div
                key={offer.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * index }}
                className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all group"
              >
                {/* Image */}
                <div className="relative h-48 overflow-hidden">
                  <img
                    src={offer.image}
                    alt={offer.title}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent"></div>
                  
                  {/* Badge */}
                  <div className="absolute top-4 left-4 bg-white/90 backdrop-blur-md px-3 py-1.5 rounded-full">
                    <span className="text-sm font-bold text-gray-900 flex items-center gap-1">
                      <Tag className="w-4 h-4" />
                      {offer.badge}
                    </span>
                  </div>

                  {/* Discount */}
                  <div className={`absolute top-4 right-4 bg-gradient-to-r ${offer.color} text-white px-4 py-2 rounded-xl font-bold text-lg shadow-lg`}>
                    {offer.discount}
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{offer.title}</h3>
                  <p className="text-gray-600 text-sm mb-4">{offer.description}</p>

                  {/* Routes */}
                  <div className="mb-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Plane className="w-4 h-4 text-blue-600" />
                      <span className="text-xs font-semibold text-gray-700">Valid Routes:</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {offer.routes.map((route, idx) => (
                        <span key={idx} className="bg-blue-50 text-blue-700 px-2 py-1 rounded-lg text-xs font-medium">
                          {route}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Promo Code */}
                  <div className="bg-gradient-to-r from-gray-50 to-gray-100 rounded-xl p-4 mb-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs text-gray-600 mb-1">Promo Code</p>
                        <p className="text-lg font-bold text-gray-900 font-mono">{offer.code}</p>
                      </div>
                      <button
                        onClick={() => copyCode(offer.code)}
                        className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 transition-all text-sm"
                      >
                        Copy
                      </button>
                    </div>
                  </div>

                  {/* Valid Until */}
                  <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                    <Calendar className="w-4 h-4" />
                    <span>Valid until: {new Date(offer.validUntil).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
                  </div>

                  {/* Terms */}
                  <details className="mb-4">
                    <summary className="text-sm text-gray-600 cursor-pointer hover:text-gray-900">
                      Terms & Conditions
                    </summary>
                    <p className="text-xs text-gray-500 mt-2 pl-4">{offer.terms}</p>
                  </details>

                  {/* CTA */}
                  <button
                    onClick={() => onNavigate('home')}
                    className="w-full bg-gradient-to-r from-blue-600 to-blue-500 text-white py-3 rounded-xl font-semibold hover:shadow-lg hover:scale-105 transition-all flex items-center justify-center gap-2"
                  >
                    Book Now
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>

          {/* CTA Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-gradient-to-r from-blue-600 to-blue-500 rounded-3xl p-12 text-center text-white relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+PGRlZnM+PHBhdHRlcm4gaWQ9ImdyaWQiIHdpZHRoPSI2MCIgaGVpZ2h0PSI2MCIgcGF0dGVyblVuaXRzPSJ1c2VyU3BhY2VPblVzZSI+PHBhdGggZD0iTSAxMCAwIEwgMCAwIDAgMTAiIGZpbGw9Im5vbmUiIHN0cm9rZT0id2hpdGUiIHN0cm9rZS1vcGFjaXR5PSIwLjEiIHN0cm9rZS13aWR0aD0iMSIvPjwvcGF0dGVybj48L2RlZnM+PHJlY3Qgd2lkdGg9IjEwMCUiIGhlaWdodD0iMTAwJSIgZmlsbD0idXJsKCNncmlkKSIvPjwvc3ZnPg==')] opacity-30"></div>
            <div className="relative z-10">
              <Sparkles className="w-16 h-16 mx-auto mb-6" />
              <h2 className="text-4xl font-bold mb-4">Don't Miss Out!</h2>
              <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
                Subscribe to our newsletter and be the first to know about exclusive deals and limited-time offers
              </p>
              <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
                <input
                  type="email"
                  placeholder="Enter your email"
                  className="flex-1 px-6 py-4 rounded-xl text-gray-900 focus:ring-2 focus:ring-white focus:outline-none"
                />
                <button className="bg-white text-blue-600 px-8 py-4 rounded-xl font-semibold hover:shadow-2xl hover:scale-105 transition-all whitespace-nowrap">
                  Subscribe Now
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
