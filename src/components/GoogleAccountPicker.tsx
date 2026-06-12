import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, ChevronRight, X } from 'lucide-react';

interface GoogleAccount {
  email: string;
  name: string;
  avatar?: string;
  color: string;
}

interface GoogleAccountPickerProps {
  onClose: () => void;
  onAccountSelect: (account: { name: string; email: string }) => void;
}

export default function GoogleAccountPicker({ onClose, onAccountSelect }: GoogleAccountPickerProps) {
  const [showAnotherAccount, setShowAnotherAccount] = useState(false);
  const [newEmail, setNewEmail] = useState('');

  // Simulated Google accounts (like a user who has multiple Google accounts signed in)
  const savedAccounts: GoogleAccount[] = [
    {
      email: 'john.doe@gmail.com',
      name: 'John Doe',
      color: 'bg-blue-500'
    },
    {
      email: 'john.doe.work@gmail.com',
      name: 'John Doe (Work)',
      color: 'bg-green-500'
    },
    {
      email: 'johnd.personal@gmail.com',
      name: 'Johnny D',
      color: 'bg-purple-500'
    }
  ];

  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const handleAccountClick = (account: GoogleAccount) => {
    onAccountSelect({
      name: account.name,
      email: account.email
    });
  };

  const handleAddAccount = () => {
    if (newEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
      const name = newEmail.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
      onAccountSelect({
        name,
        email: newEmail
      });
    } else {
      alert('Please enter a valid email address');
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden"
      >
        {/* Header with Google Logo */}
        <div className="p-8 text-center border-b border-gray-100">
          <div className="flex justify-center mb-6">
            {/* Google "G" Logo */}
            <svg className="w-12 h-12" viewBox="0 0 48 48">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
            </svg>
          </div>
          <h2 className="text-2xl font-normal text-gray-800 mb-1">Sign in</h2>
          <p className="text-sm text-gray-600">to continue to <span className="font-medium">AI FlyBook</span></p>
        </div>

        {!showAnotherAccount ? (
          <>
            {/* Accounts List */}
            <div className="py-2 max-h-[400px] overflow-y-auto">
              {savedAccounts.map((account, index) => (
                <button
                  key={index}
                  onClick={() => handleAccountClick(account)}
                  className="w-full flex items-center gap-4 px-6 py-3 hover:bg-gray-50 transition-colors text-left group"
                >
                  <div className={`w-10 h-10 ${account.color} rounded-full flex items-center justify-center text-white font-semibold text-sm shadow-sm`}>
                    {getInitials(account.name)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{account.name}</p>
                    <p className="text-sm text-gray-600 truncate">{account.email}</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                </button>
              ))}

              {/* Use another account */}
              <button
                onClick={() => setShowAnotherAccount(true)}
                className="w-full flex items-center gap-4 px-6 py-3 hover:bg-gray-50 transition-colors text-left group"
              >
                <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center group-hover:bg-gray-300 transition-colors">
                  <Plus className="w-5 h-5 text-gray-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-gray-900">Use another account</p>
                </div>
              </button>
            </div>

            {/* Footer info */}
            <div className="px-6 py-4 border-t border-gray-100 bg-gray-50">
              <p className="text-xs text-gray-600 leading-relaxed">
                To continue, Google will share your name, email address, language preference, and profile picture with AI FlyBook. Before using this app, you can review its{' '}
                <a href="#" className="text-blue-600 hover:underline">privacy policy</a> and{' '}
                <a href="#" className="text-blue-600 hover:underline">terms of service</a>.
              </p>
            </div>
          </>
        ) : (
          <>
            {/* Add Another Account Form */}
            <div className="p-6">
              <button
                onClick={() => setShowAnotherAccount(false)}
                className="mb-4 text-sm text-gray-600 hover:text-gray-900 flex items-center gap-1"
              >
                ← Back
              </button>

              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Sign in with another account
              </h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Email address
                  </label>
                  <input
                    type="email"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAddAccount()}
                    placeholder="your.email@gmail.com"
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                    autoFocus
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    Enter a Gmail address to continue
                  </p>
                </div>

                <button
                  onClick={handleAddAccount}
                  className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition-colors"
                >
                  Continue
                </button>
              </div>
            </div>
          </>
        )}

        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-full transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Bottom Links */}
        <div className="px-6 py-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-600">
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-gray-900">Help</a>
            <a href="#" className="hover:text-gray-900">Privacy</a>
            <a href="#" className="hover:text-gray-900">Terms</a>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
