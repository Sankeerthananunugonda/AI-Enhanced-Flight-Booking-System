import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  CreditCard, Smartphone, Building, Wallet, CheckCircle, 
  Shield, Lock, Download, Ticket, Home
} from 'lucide-react';
import Navbar from '../components/Navbar';
import { FlightData, SearchData, PageType } from '../App';
import { 
  downloadTicket, generateBookingId, getAirportCode, 
  calculateBoardingTime, generateRandomGate 
} from '../utils/ticketDownload';

interface PaymentProps {
  flight: FlightData;
  seats: string[];
  searchData: SearchData;
  onNavigate: (page: PageType) => void;
  onLoginClick?: () => void;
  user?: { name: string; email: string } | null;
  onLogout?: () => void;
}

export default function Payment({ flight, seats, searchData, onNavigate, onLoginClick, user, onLogout }: PaymentProps) {
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'upi' | 'netbanking' | 'wallet'>('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [bookingId] = useState(() => generateBookingId());
  const [gate] = useState(() => generateRandomGate());

  const paymentMethods = [
    { id: 'card' as const, icon: CreditCard, label: 'Credit/Debit Card', description: 'Visa, Mastercard, Amex' },
    { id: 'upi' as const, icon: Smartphone, label: 'UPI', description: 'Google Pay, PhonePe, Paytm' },
    { id: 'netbanking' as const, icon: Building, label: 'Net Banking', description: 'All major banks' },
    { id: 'wallet' as const, icon: Wallet, label: 'Wallets', description: 'Paytm, Amazon Pay' },
  ];

  const seatPrice = seats.reduce((sum, seat) => {
    const row = parseInt(seat.substring(0, seat.length - 1));
    if (row <= 3) return sum + 150;
    if (row <= 10) return sum + 50;
    return sum;
  }, 0);

  const totalAmount = flight.price + seatPrice;

  const handlePayment = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setIsSuccess(true);
    }, 2000);
  };

  const handleDownloadTicket = () => {
    downloadTicket({
      bookingId,
      airline: flight.airline,
      flightNumber: flight.flightNumber,
      from: flight.from.split('(')[0].trim(),
      to: flight.to.split('(')[0].trim(),
      fromCode: getAirportCode(flight.from),
      toCode: getAirportCode(flight.to),
      departDate: searchData.departDate,
      departTime: flight.departTime,
      arrivalTime: flight.arrivalTime,
      duration: flight.duration,
      seat: seats.join(', ') || 'TBA',
      gate,
      boardingTime: calculateBoardingTime(flight.departTime),
      class: 'Economy',
      passenger: {
        name: user?.name || 'Guest Traveler',
        email: user?.email || 'guest@aiflybook.com'
      },
      price: flight.price
    });
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar onNavigate={onNavigate} currentPage="payment" onLoginClick={onLoginClick} />
        <div className="pt-20 pb-12">
          <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-2xl shadow-lg p-12 text-center"
            >
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="w-12 h-12 text-green-600" />
              </div>
              <h1 className="text-3xl font-bold text-gray-900 mb-4">Booking Confirmed!</h1>
              <p className="text-lg text-gray-600 mb-8">
                Your flight has been successfully booked
              </p>
              
              <div className="bg-blue-50 rounded-xl p-6 mb-6 text-left">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Booking ID</p>
                    <p className="font-bold text-gray-900">{bookingId}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Flight</p>
                    <p className="font-bold text-gray-900">{flight.flightNumber}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Route</p>
                    <p className="font-bold text-gray-900">{flight.from.split('(')[0]} → {flight.to.split('(')[0]}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Seats</p>
                    <p className="font-bold text-gray-900">{seats.join(', ') || 'Auto-assigned'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Gate</p>
                    <p className="font-bold text-gray-900">{gate}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600 mb-1">Passenger</p>
                    <p className="font-bold text-gray-900">{user?.name || 'Guest Traveler'}</p>
                  </div>
                </div>
              </div>

              {/* Download Ticket - Primary Action */}
              <button
                onClick={handleDownloadTicket}
                className="w-full bg-gradient-to-r from-green-600 to-emerald-600 text-white py-4 rounded-xl font-semibold hover:shadow-lg hover:scale-105 transition-all flex items-center justify-center gap-2 mb-4"
              >
                <Download className="w-5 h-5" />
                Download Ticket
              </button>

              <div className="grid grid-cols-2 gap-4">
                <button
                  onClick={() => onNavigate('my-bookings')}
                  className="flex items-center justify-center gap-2 border-2 border-blue-600 text-blue-600 py-3 rounded-xl font-semibold hover:bg-blue-50 transition-all"
                >
                  <Ticket className="w-4 h-4" />
                  My Bookings
                </button>
                <button
                  onClick={() => onNavigate('home')}
                  className="flex items-center justify-center gap-2 border-2 border-gray-300 text-gray-700 py-3 rounded-xl font-semibold hover:bg-gray-50 transition-all"
                >
                  <Home className="w-4 h-4" />
                  Book Another Flight
                </button>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar onNavigate={onNavigate} currentPage="payment" onLoginClick={onLoginClick} user={user} onLogout={onLogout} />

      <div className="pt-20 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Complete Your Payment</h1>
            <p className="text-gray-600">Choose your preferred payment method</p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Payment Form */}
            <div className="lg:col-span-2 space-y-6">
              {/* Payment Methods */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-2xl shadow-lg p-6"
              >
                <h2 className="text-xl font-bold text-gray-900 mb-6">Select Payment Method</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {paymentMethods.map((method) => (
                    <button
                      key={method.id}
                      onClick={() => setPaymentMethod(method.id)}
                      className={`p-4 rounded-xl border-2 transition-all text-left ${
                        paymentMethod === method.id
                          ? 'border-blue-600 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <method.icon className={`w-6 h-6 ${paymentMethod === method.id ? 'text-blue-600' : 'text-gray-400'}`} />
                        <div>
                          <p className="font-semibold text-gray-900">{method.label}</p>
                          <p className="text-sm text-gray-600">{method.description}</p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>

              {/* Payment Details */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-2xl shadow-lg p-6"
              >
                <h2 className="text-xl font-bold text-gray-900 mb-6">Payment Details</h2>

                {paymentMethod === 'card' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Card Number
                      </label>
                      <input
                        type="text"
                        placeholder="1234 5678 9012 3456"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Expiry Date
                        </label>
                        <input
                          type="text"
                          placeholder="MM/YY"
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          CVV
                        </label>
                        <input
                          type="text"
                          placeholder="123"
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Cardholder Name
                      </label>
                      <input
                        type="text"
                        placeholder="John Doe"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                )}

                {paymentMethod === 'upi' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        UPI ID
                      </label>
                      <input
                        type="text"
                        placeholder="yourname@upi"
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                )}

                {paymentMethod === 'netbanking' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select Bank
                      </label>
                      <select className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                        <option>State Bank of India</option>
                        <option>HDFC Bank</option>
                        <option>ICICI Bank</option>
                        <option>Axis Bank</option>
                        <option>Kotak Mahindra Bank</option>
                      </select>
                    </div>
                  </div>
                )}

                {paymentMethod === 'wallet' && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select Wallet
                      </label>
                      <select className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent">
                        <option>Paytm</option>
                        <option>Amazon Pay</option>
                        <option>PhonePe</option>
                        <option>Google Pay</option>
                      </select>
                    </div>
                  </div>
                )}
              </motion.div>

              {/* Security Info */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-green-50 rounded-2xl p-4 flex items-start gap-3"
              >
                <Shield className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-green-900 mb-1">Secure Payment</p>
                  <p className="text-sm text-green-700">
                    Your payment information is encrypted with bank-level security
                  </p>
                </div>
              </motion.div>
            </div>

            {/* Booking Summary */}
            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.4 }}
                className="bg-white rounded-2xl shadow-lg p-6 sticky top-24"
              >
                <h3 className="text-xl font-bold text-gray-900 mb-6">Booking Summary</h3>

                {/* Flight Details */}
                <div className="bg-blue-50 rounded-xl p-4 mb-6">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <p className="font-bold text-gray-900">{flight.airline}</p>
                      <p className="text-sm text-gray-600">{flight.flightNumber}</p>
                    </div>
                    <div className="text-4xl">✈️</div>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Route</span>
                      <span className="font-medium text-gray-900">{flight.from.split('(')[0]} → {flight.to.split('(')[0]}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Date</span>
                      <span className="font-medium text-gray-900">{searchData.departDate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Travelers</span>
                      <span className="font-medium text-gray-900">{searchData.travelers}</span>
                    </div>
                    {seats.length > 0 && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Seats</span>
                        <span className="font-medium text-gray-900">{seats.join(', ')}</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Price Breakdown */}
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Base Fare</span>
                    <span className="font-semibold text-gray-900">${flight.price}</span>
                  </div>
                  {seatPrice > 0 && (
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600">Seat Selection</span>
                      <span className="font-semibold text-gray-900">${seatPrice}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Taxes & Fees</span>
                    <span className="font-semibold text-gray-900">${(totalAmount * 0.15).toFixed(2)}</span>
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-4 mb-6">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold text-gray-900">Total Amount</span>
                    <span className="text-2xl font-bold text-blue-600">${(totalAmount * 1.15).toFixed(2)}</span>
                  </div>
                </div>

                <button
                  onClick={handlePayment}
                  disabled={isProcessing}
                  className={`w-full py-4 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 ${
                    isProcessing
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-gradient-to-r from-blue-600 to-blue-500 text-white hover:shadow-lg hover:scale-105'
                  }`}
                >
                  {isProcessing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      Processing...
                    </>
                  ) : (
                    <>
                      <Lock className="w-5 h-5" />
                      Pay ${(totalAmount * 1.15).toFixed(2)}
                    </>
                  )}
                </button>

                <div className="mt-4 flex items-center justify-center gap-2 text-sm text-gray-600">
                  <Lock className="w-4 h-4" />
                  <span>Secure encrypted payment</span>
                </div>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
