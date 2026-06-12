import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import HomePage from './pages/HomePage';
import SearchResults from './pages/SearchResults';
import FlightDetails from './pages/FlightDetails';
import SeatSelection from './pages/SeatSelection';
import Payment from './pages/Payment';
import MyBookings from './pages/MyBookings';
import AIAssistant from './pages/AIAssistant';
import AdminDashboard from './pages/AdminDashboard';
import MLInsights from './pages/MLInsights';
import Login from './pages/Login';
import Contact from './pages/Contact';
import Offers from './pages/Offers';
import Toast, { ToastData } from './components/Toast';

export type PageType = 
  | 'home' 
  | 'search-results' 
  | 'flight-details' 
  | 'seat-selection' 
  | 'payment' 
  | 'my-bookings' 
  | 'ai-assistant'
  | 'admin'
  | 'ml-insights'
  | 'contact'
  | 'offers';

export interface SearchData {
  from: string;
  to: string;
  departDate: string;
  returnDate: string;
  travelers: number;
  tripType: 'one-way' | 'round-trip' | 'multi-city';
}

export interface FlightData {
  id: string;
  airline: string;
  flightNumber: string;
  from: string;
  to: string;
  departTime: string;
  arrivalTime: string;
  duration: string;
  stops: number;
  price: number;
  aiScore?: number;
  aiInsight?: string;
  badge?: string;
}

export interface User {
  name: string;
  email: string;
}

function App() {
  const [currentPage, setCurrentPage] = useState<PageType>('home');
  const [searchData, setSearchData] = useState<SearchData | null>(null);
  const [selectedFlight, setSelectedFlight] = useState<FlightData | null>(null);
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
  const [showLogin, setShowLogin] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [toasts, setToasts] = useState<ToastData[]>([]);

  // Load user from localStorage on mount
  useEffect(() => {
    const savedUser = localStorage.getItem('aiflybook_user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        localStorage.removeItem('aiflybook_user');
      }
    }
  }, []);

  // Toast helper functions
  const addToast = (toast: Omit<ToastData, 'id'>) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newToast: ToastData = { ...toast, id };
    setToasts((prev) => [...prev, newToast]);

    // Auto-remove after 4 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const handleSearch = (data: SearchData) => {
    setSearchData(data);
    setCurrentPage('search-results');
  };

  const handleFlightSelect = (flight: FlightData) => {
    setSelectedFlight(flight);
    setCurrentPage('flight-details');
  };

  const handleProceedToSeatSelection = () => {
    setCurrentPage('seat-selection');
  };

  const handleProceedToPayment = (seats: string[]) => {
    setSelectedSeats(seats);
    setCurrentPage('payment');
  };

  const handleNavigate = (page: PageType) => {
    setCurrentPage(page);
    window.scrollTo(0, 0);
  };

  const handleLoginClick = () => {
    setShowLogin(true);
  };

  const handleLogin = (userData: User) => {
    setUser(userData);
    localStorage.setItem('aiflybook_user', JSON.stringify(userData));
    addToast({
      type: 'success',
      title: `Welcome, ${userData.name}!`,
      message: 'You have successfully signed in to AI FlyBook'
    });
  };

  const handleLogout = () => {
    const userName = user?.name;
    setUser(null);
    localStorage.removeItem('aiflybook_user');
    addToast({
      type: 'info',
      title: 'Signed Out',
      message: `Goodbye, ${userName}! Come back soon`
    });
    setCurrentPage('home');
  };

  const renderPage = () => {
    const pageProps = {
      onNavigate: handleNavigate,
      onLoginClick: handleLoginClick,
      user,
      onLogout: handleLogout
    };

    switch (currentPage) {
      case 'home':
        return <HomePage onSearch={handleSearch} {...pageProps} />;
      case 'search-results':
        return (
          <SearchResults
            searchData={searchData!}
            onFlightSelect={handleFlightSelect}
            {...pageProps}
          />
        );
      case 'flight-details':
        return (
          <FlightDetails
            flight={selectedFlight!}
            onProceed={handleProceedToSeatSelection}
            {...pageProps}
          />
        );
      case 'seat-selection':
        return (
          <SeatSelection
            flight={selectedFlight!}
            onProceed={handleProceedToPayment}
            {...pageProps}
          />
        );
      case 'payment':
        return (
          <Payment
            flight={selectedFlight!}
            seats={selectedSeats}
            searchData={searchData!}
            {...pageProps}
          />
        );
      case 'my-bookings':
        return <MyBookings {...pageProps} />;
      case 'ai-assistant':
        return <AIAssistant {...pageProps} />;
      case 'admin':
        return <AdminDashboard onNavigate={handleNavigate} />;
      case 'ml-insights':
        return <MLInsights {...pageProps} />;
      case 'contact':
        return <Contact {...pageProps} />;
      case 'offers':
        return <Offers {...pageProps} />;
      default:
        return <HomePage onSearch={handleSearch} {...pageProps} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-blue-50">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentPage}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {renderPage()}
        </motion.div>
      </AnimatePresence>

      {/* Login Modal */}
      <AnimatePresence>
        {showLogin && (
          <Login 
            onNavigate={handleNavigate} 
            onClose={() => setShowLogin(false)}
            onLogin={handleLogin}
          />
        )}
      </AnimatePresence>

      {/* Toast Notifications */}
      <Toast toasts={toasts} onRemove={removeToast} />
    </div>
  );
}

export default App;
