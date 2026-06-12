# Database Setup Guide for AI FlyBook

## Overview
This guide will help you set up a database connection for the AI FlyBook application.

## Recommended Stack

### Option 1: Firebase (Easiest - No Backend Required)
Firebase provides authentication, real-time database, and hosting all in one.

#### Setup Steps:

1. **Create a Firebase Project**
   - Go to https://console.firebase.google.com
   - Click "Add project"
   - Follow the setup wizard

2. **Install Firebase**
   ```bash
   npm install firebase
   ```

3. **Create Firebase Config File**
   Create `src/config/firebase.ts`:
   ```typescript
   import { initializeApp } from 'firebase/app';
   import { getAuth } from 'firebase/auth';
   import { getFirestore } from 'firebase/firestore';

   const firebaseConfig = {
     apiKey: "YOUR_API_KEY",
     authDomain: "YOUR_AUTH_DOMAIN",
     projectId: "YOUR_PROJECT_ID",
     storageBucket: "YOUR_STORAGE_BUCKET",
     messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
     appId: "YOUR_APP_ID"
   };

   const app = initializeApp(firebaseConfig);
   export const auth = getAuth(app);
   export const db = getFirestore(app);
   ```

4. **Enable Authentication Methods**
   - In Firebase Console, go to Authentication
   - Enable Email/Password
   - Enable Google, Facebook, Apple sign-in as needed

---

### Option 2: Supabase (PostgreSQL with Real-time)
Supabase is an open-source Firebase alternative with PostgreSQL.

#### Setup Steps:

1. **Create Supabase Project**
   - Go to https://supabase.com
   - Create a new project

2. **Install Supabase**
   ```bash
   npm install @supabase/supabase-js
   ```

3. **Create Supabase Config**
   Create `src/config/supabase.ts`:
   ```typescript
   import { createClient } from '@supabase/supabase-js';

   const supabaseUrl = 'YOUR_SUPABASE_URL';
   const supabaseAnonKey = 'YOUR_SUPABASE_ANON_KEY';

   export const supabase = createClient(supabaseUrl, supabaseAnonKey);
   ```

---

### Option 3: MongoDB Atlas (Document Database)
MongoDB is great for flexible, scalable applications.

#### Setup Steps:

1. **Create MongoDB Atlas Account**
   - Go to https://www.mongodb.com/cloud/atlas
   - Create a free cluster

2. **Install MongoDB Driver**
   ```bash
   npm install mongodb
   ```

3. **Backend Setup Required**
   You'll need a Node.js/Express backend for MongoDB.

---

## Database Schema

### Users Collection/Table
```typescript
interface User {
  id: string;
  email: string;
  name: string;
  phone?: string;
  createdAt: Date;
  preferences?: {
    airlines: string[];
    timeSlots: string[];
    budget: string;
    destinations: string[];
  };
}
```

### Bookings Collection/Table
```typescript
interface Booking {
  id: string;
  userId: string;
  flightId: string;
  bookingDate: Date;
  travelDate: Date;
  passengers: number;
  seats: string[];
  totalPrice: number;
  status: 'upcoming' | 'completed' | 'cancelled';
  airline: string;
  flightNumber: string;
  route: string;
  destination: string;
  paymentMethod: string;
}
```

### Flights Collection/Table
```typescript
interface Flight {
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
  availableSeats: number;
  aiScore?: number;
  aiInsight?: string;
}
```

### Contact Messages Collection/Table
```typescript
interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone?: string;
  subject: string;
  message: string;
  createdAt: Date;
  status: 'new' | 'read' | 'responded';
}
```

---

## Integration with Login Page

### Using Firebase Authentication

1. **Update Login.tsx** to use Firebase:

```typescript
import { auth } from '../config/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  FacebookAuthProvider
} from 'firebase/auth';

// Email/Password Login
const handleEmailLogin = async (email: string, password: string) => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    console.log('User logged in:', userCredential.user);
    onClose();
  } catch (error) {
    console.error('Login error:', error);
    alert('Login failed. Please check your credentials.');
  }
};

// Email/Password Sign Up
const handleEmailSignUp = async (email: string, password: string, name: string) => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    // Update profile with name
    await updateProfile(userCredential.user, { displayName: name });
    console.log('User created:', userCredential.user);
    onClose();
  } catch (error) {
    console.error('Sign up error:', error);
    alert('Sign up failed. Please try again.');
  }
};

// Google Sign In
const handleGoogleSignIn = async () => {
  const provider = new GoogleAuthProvider();
  try {
    const result = await signInWithPopup(auth, provider);
    console.log('Google user:', result.user);
    onClose();
  } catch (error) {
    console.error('Google sign in error:', error);
  }
};

// Facebook Sign In
const handleFacebookSignIn = async () => {
  const provider = new FacebookAuthProvider();
  try {
    const result = await signInWithPopup(auth, provider);
    console.log('Facebook user:', result.user);
    onClose();
  } catch (error) {
    console.error('Facebook sign in error:', error);
  }
};
```

2. **Update the form submit handler**:
```typescript
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  
  if (isSignUp) {
    await handleEmailSignUp(formData.email, formData.password, formData.name);
  } else {
    await handleEmailLogin(formData.email, formData.password);
  }
};
```

3. **Update social login buttons**:
```typescript
<button
  onClick={handleGoogleSignIn}
  className="flex flex-col items-center justify-center gap-1 px-3 py-3 border-2 rounded-xl transition-all hover:bg-red-50 border-red-200"
>
  <span className="text-2xl">🔴</span>
  <span className="text-xs font-medium text-gray-700">Google</span>
</button>
```

---

## Contact Form Integration

### Using Firestore to Store Messages

```typescript
import { db } from '../config/firebase';
import { collection, addDoc, Timestamp } from 'firebase/firestore';

const handleContactSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  
  try {
    await addDoc(collection(db, 'contactMessages'), {
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      subject: formData.subject,
      message: formData.message,
      createdAt: Timestamp.now(),
      status: 'new'
    });
    
    setIsSubmitted(true);
    setTimeout(() => {
      setIsSubmitted(false);
      setFormData({ name: '', email: '', phone: '', subject: '', message: '' });
    }, 3000);
  } catch (error) {
    console.error('Error submitting contact form:', error);
    alert('Failed to send message. Please try again.');
  }
};
```

---

## Booking Management

### Save Booking to Database

```typescript
import { db } from '../config/firebase';
import { collection, addDoc, Timestamp } from 'firebase/firestore';

const createBooking = async (bookingData: any) => {
  try {
    const docRef = await addDoc(collection(db, 'bookings'), {
      ...bookingData,
      createdAt: Timestamp.now(),
      status: 'upcoming'
    });
    
    console.log('Booking created with ID:', docRef.id);
    return docRef.id;
  } catch (error) {
    console.error('Error creating booking:', error);
    throw error;
  }
};
```

### Fetch User Bookings

```typescript
import { collection, query, where, getDocs } from 'firebase/firestore';

const getUserBookings = async (userId: string) => {
  try {
    const q = query(
      collection(db, 'bookings'),
      where('userId', '==', userId)
    );
    
    const querySnapshot = await getDocs(q);
    const bookings = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    
    return bookings;
  } catch (error) {
    console.error('Error fetching bookings:', error);
    return [];
  }
};
```

---

## Environment Variables

Create a `.env` file in the root directory:

```env
# Firebase
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id

# Supabase (alternative)
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_anon_key

# MongoDB (if using)
VITE_MONGODB_URI=your_mongodb_connection_string
```

Update your config to use environment variables:

```typescript
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};
```

---

## Security Rules (Firebase)

Set up security rules in Firebase Console:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Users can only read/write their own bookings
    match /bookings/{bookingId} {
      allow read: if request.auth != null && 
                     resource.data.userId == request.auth.uid;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null && 
                               resource.data.userId == request.auth.uid;
    }
    
    // Anyone can read flights
    match /flights/{flightId} {
      allow read: if true;
      allow write: if false; // Only admins (via backend)
    }
    
    // Contact messages
    match /contactMessages/{messageId} {
      allow create: if true;
      allow read, update, delete: if false; // Admin only
    }
  }
}
```

---

## Next Steps

1. Choose your database provider (Firebase recommended for beginners)
2. Create an account and get API keys
3. Install the necessary packages
4. Create configuration files
5. Update Login.tsx with authentication logic
6. Update Contact.tsx with database saving
7. Add booking management to Payment.tsx
8. Test thoroughly

---

## Additional Resources

- **Firebase Docs**: https://firebase.google.com/docs
- **Supabase Docs**: https://supabase.com/docs
- **MongoDB Docs**: https://www.mongodb.com/docs/
- **React Firebase Hooks**: https://github.com/CSFrequency/react-firebase-hooks

---

**Ready-to-use code snippets are provided above. Simply copy and integrate them into your application!**
