import { Plane, Calendar, Sparkles, Gift, Phone, LogIn, Menu, X } from 'lucide-react';
import { useState } from 'react';
import { PageType } from '../App';

import UserDropdown from './UserDropdown';

interface NavbarProps {
  onNavigate: (page: PageType) => void;
  currentPage?: PageType;
  onLoginClick?: () => void;
  user?: {
    name: string;
    email: string;
  } | null;
  onLogout?: () => void;
}

export default function Navbar({ onNavigate, currentPage, onLoginClick, user, onLogout }: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { name: 'Home', icon: Plane, page: 'home' as PageType },
    { name: 'Flights', icon: Plane, page: 'search-results' as PageType },
    { name: 'My Trips', icon: Calendar, page: 'my-bookings' as PageType },
    { name: 'AI Assistant', icon: Sparkles, page: 'ai-assistant' as PageType },
    { name: 'Offers', icon: Gift, page: 'offers' as PageType },
    { name: 'Contact', icon: Phone, page: 'contact' as PageType },
  ];

  return (
    <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <div 
            className="flex items-center gap-2 cursor-pointer group"
            onClick={() => onNavigate('home')}
          >
            <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-blue-400 rounded-xl flex items-center justify-center transform group-hover:scale-105 transition-transform">
              <Plane className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-blue-400 bg-clip-text text-transparent">
                AI FlyBook
              </h1>
              <p className="text-xs text-gray-500 -mt-1">Smart Travel</p>
            </div>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <button
                key={item.name}
                onClick={() => onNavigate(item.page)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all ${
                  currentPage === item.page
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:bg-blue-50 hover:text-blue-600'
                }`}
              >
                <item.icon className="w-4 h-4" />
                <span className="font-medium text-sm">{item.name}</span>
              </button>
            ))}
          </div>

          {/* User Dropdown or Login Button */}
          <div className="hidden md:flex items-center gap-3">
            {user ? (
              <UserDropdown 
                user={user} 
                onLogout={() => onLogout && onLogout()} 
                onNavigate={onNavigate}
              />
            ) : (
              <button 
                onClick={() => onLoginClick && onLoginClick()}
                className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-xl font-medium hover:shadow-lg hover:scale-105 transition-all"
              >
                <LogIn className="w-4 h-4" />
                Login
              </button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            className="md:hidden p-2 rounded-lg hover:bg-gray-100"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-t border-gray-200">
          <div className="px-4 py-3 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.name}
                onClick={() => {
                  onNavigate(item.page);
                  setMobileMenuOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
                  currentPage === item.page
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-600 hover:bg-blue-50'
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span className="font-medium">{item.name}</span>
              </button>
            ))}
            {user ? (
              <div className="space-y-1">
                <div className="flex items-center gap-3 px-4 py-3 bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                    {user.name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-gray-900 truncate">{user.name}</p>
                    <p className="text-xs text-gray-600 truncate">{user.email}</p>
                  </div>
                </div>
                <button
                  onClick={() => {
                    onLogout && onLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 bg-red-50 text-red-600 rounded-lg font-medium hover:bg-red-100 transition-all"
                >
                  <LogIn className="w-5 h-5 rotate-180" />
                  Sign Out
                </button>
              </div>
            ) : (
              <button 
                onClick={() => {
                  onLoginClick && onLoginClick();
                  setMobileMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-3 bg-gradient-to-r from-blue-600 to-blue-500 text-white rounded-lg font-medium"
              >
                <LogIn className="w-5 h-5" />
                Login
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
