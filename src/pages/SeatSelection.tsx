import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, X } from 'lucide-react';
import Navbar from '../components/Navbar';
import { FlightData, PageType } from '../App';

interface SeatSelectionProps {
  flight: FlightData;
  onProceed: (seats: string[]) => void;
  onNavigate: (page: PageType) => void;
  onLoginClick?: () => void;
  user?: { name: string; email: string } | null;
  onLogout?: () => void;
}

export default function SeatSelection({ flight, onProceed, onNavigate, onLoginClick, user, onLogout }: SeatSelectionProps) {
  const [selectedSeats, setSelectedSeats] = useState<string[]>([]);

  const rows = 20;
  const columns = ['A', 'B', 'C', 'D', 'E', 'F'];
  
  // Simulate occupied seats
  const occupiedSeats = ['1A', '1B', '2C', '3D', '4E', '5F', '6A', '7B', '8C', '9D', '10E'];

  const getSeatPrice = (row: number) => {
    if (row <= 3) return 150; // Premium seats
    if (row <= 10) return 50; // Front seats
    return 0; // Standard seats
  };

  const getSeatClass = (seat: string) => {
    if (selectedSeats.includes(seat)) {
      return 'bg-blue-600 text-white border-blue-600 hover:bg-blue-700';
    }
    if (occupiedSeats.includes(seat)) {
      return 'bg-gray-300 text-gray-500 cursor-not-allowed';
    }
    const row = parseInt(seat.substring(0, seat.length - 1));
    if (row <= 3) {
      return 'bg-purple-100 border-purple-300 hover:bg-purple-200 text-purple-900';
    }
    if (row <= 10) {
      return 'bg-green-100 border-green-300 hover:bg-green-200 text-green-900';
    }
    return 'bg-white border-gray-300 hover:bg-gray-100 text-gray-900';
  };

  const handleSeatClick = (seat: string) => {
    if (occupiedSeats.includes(seat)) return;
    
    if (selectedSeats.includes(seat)) {
      setSelectedSeats(selectedSeats.filter(s => s !== seat));
    } else {
      setSelectedSeats([...selectedSeats, seat]);
    }
  };

  const totalSeatPrice = selectedSeats.reduce((sum, seat) => {
    const row = parseInt(seat.substring(0, seat.length - 1));
    return sum + getSeatPrice(row);
  }, 0);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar onNavigate={onNavigate} currentPage="seat-selection" onLoginClick={onLoginClick} user={user} onLogout={onLogout} />

      <div className="pt-20 pb-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Select Your Seats</h1>
            <p className="text-gray-600">Choose your preferred seats for the journey</p>
          </motion.div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Seat Map */}
            <div className="lg:col-span-2">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-2xl shadow-lg p-6"
              >
                {/* Legend */}
                <div className="flex flex-wrap gap-4 mb-6 pb-6 border-b border-gray-200">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-white border-2 border-gray-300 rounded"></div>
                    <span className="text-sm text-gray-600">Available</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-600 rounded"></div>
                    <span className="text-sm text-gray-600">Selected</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gray-300 rounded"></div>
                    <span className="text-sm text-gray-600">Occupied</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-purple-100 border-2 border-purple-300 rounded"></div>
                    <span className="text-sm text-gray-600">Premium (+$150)</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-green-100 border-2 border-green-300 rounded"></div>
                    <span className="text-sm text-gray-600">Front (+$50)</span>
                  </div>
                </div>

                {/* Aircraft Front */}
                <div className="text-center mb-6">
                  <div className="inline-block bg-gray-200 rounded-t-full px-8 py-3">
                    <span className="text-sm font-semibold text-gray-600">✈️ FRONT</span>
                  </div>
                </div>

                {/* Seat Grid */}
                <div className="space-y-3 max-h-[600px] overflow-y-auto">
                  {Array.from({ length: rows }, (_, i) => i + 1).map((row) => (
                    <div key={row} className="flex items-center justify-center gap-2">
                      <span className="w-8 text-center text-sm font-semibold text-gray-600">{row}</span>
                      
                      {/* Left side seats (A, B, C) */}
                      <div className="flex gap-2">
                        {columns.slice(0, 3).map((col) => {
                          const seat = `${row}${col}`;
                          return (
                            <button
                              key={seat}
                              onClick={() => handleSeatClick(seat)}
                              disabled={occupiedSeats.includes(seat)}
                              className={`w-10 h-10 rounded-lg border-2 font-semibold text-sm transition-all ${getSeatClass(seat)}`}
                            >
                              {col}
                            </button>
                          );
                        })}
                      </div>

                      {/* Aisle */}
                      <div className="w-8"></div>

                      {/* Right side seats (D, E, F) */}
                      <div className="flex gap-2">
                        {columns.slice(3).map((col) => {
                          const seat = `${row}${col}`;
                          return (
                            <button
                              key={seat}
                              onClick={() => handleSeatClick(seat)}
                              disabled={occupiedSeats.includes(seat)}
                              className={`w-10 h-10 rounded-lg border-2 font-semibold text-sm transition-all ${getSeatClass(seat)}`}
                            >
                              {col}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            {/* Summary Sidebar */}
            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-2xl shadow-lg p-6 sticky top-24"
              >
                <h3 className="text-xl font-bold text-gray-900 mb-6">Booking Summary</h3>

                {/* Flight Info */}
                <div className="bg-blue-50 rounded-xl p-4 mb-6">
                  <p className="text-sm text-gray-600 mb-1">Flight</p>
                  <p className="font-bold text-gray-900">{flight.airline}</p>
                  <p className="text-sm text-gray-600">{flight.flightNumber}</p>
                  <div className="mt-3 pt-3 border-t border-blue-200">
                    <p className="text-sm text-gray-600">{flight.from} → {flight.to}</p>
                  </div>
                </div>

                {/* Selected Seats */}
                <div className="mb-6">
                  <h4 className="font-semibold text-gray-900 mb-3">Selected Seats</h4>
                  {selectedSeats.length === 0 ? (
                    <p className="text-gray-500 text-sm">No seats selected</p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {selectedSeats.map((seat) => (
                        <div
                          key={seat}
                          className="bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm font-semibold flex items-center gap-2"
                        >
                          {seat}
                          <button
                            onClick={() => handleSeatClick(seat)}
                            className="hover:bg-blue-700 rounded-full p-0.5"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Price Breakdown */}
                <div className="space-y-3 mb-6">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Base Fare</span>
                    <span className="font-semibold text-gray-900">${flight.price}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Seat Selection</span>
                    <span className="font-semibold text-gray-900">${totalSeatPrice}</span>
                  </div>
                </div>

                <div className="border-t border-gray-200 pt-4 mb-6">
                  <div className="flex justify-between items-center">
                    <span className="text-lg font-bold text-gray-900">Total</span>
                    <span className="text-2xl font-bold text-blue-600">${flight.price + totalSeatPrice}</span>
                  </div>
                </div>

                <button
                  onClick={() => onProceed(selectedSeats)}
                  disabled={selectedSeats.length === 0}
                  className={`w-full py-4 rounded-xl font-semibold transition-all flex items-center justify-center gap-2 ${
                    selectedSeats.length === 0
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-gradient-to-r from-blue-600 to-blue-500 text-white hover:shadow-lg hover:scale-105'
                  }`}
                >
                  Proceed to Payment
                  <ArrowRight className="w-5 h-5" />
                </button>

                <p className="text-xs text-gray-500 text-center mt-4">
                  You can skip seat selection and choose later
                </p>
              </motion.div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
