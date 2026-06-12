# 🚀 Quick Start: Database Integration (5 Minutes)

## Fastest Way to Add Database - Using Firebase

### Step 1: Create Firebase Project (2 minutes)
1. Go to https://console.firebase.google.com
2. Click "Add project"
3. Enter project name: "ai-flybook"
4. Disable Google Analytics (optional)
5. Click "Create project"

### Step 2: Get Configuration (1 minute)
1. In Firebase Console, click the Web icon (</>) 
2. Register app name: "AI FlyBook"
3. Copy the `firebaseConfig` object
4. Click "Continue to console"

### Step 3: Enable Authentication (1 minute)
1. In Firebase Console, go to "Authentication"
2. Click "Get started"
3. Click "Sign-in method" tab
4. Enable:
   - ✅ Email/Password
   - ✅ Google
   - ✅ Facebook (optional)
5. Click "Save"

### Step 4: Setup Firestore Database (1 minute)
1. In Firebase Console, go to "Firestore Database"
2. Click "Create database"
3. Select "Start in test mode"
4. Choose location (closest to your users)
5. Click "Enable"

### Step 5: Install and Configure (<1 minute)

#### Install Firebase:
```bash
npm install firebase
```

#### Create Config File:
Create `src/config/firebase.ts`:

```typescript
import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "YOUR_PROJECT.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT.appspot.com",
  messagingSenderId: "YOUR_SENDER_ID",
  appId: "YOUR_APP_ID"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
```

### Step 6: Use in Login Component

Update `src/pages/Login.tsx`:

```typescript
import { auth } from '../config/firebase';
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword 
} from 'firebase/auth';

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();
  
  try {
    if (isSignUp) {
      await createUserWithEmailAndPassword(auth, formData.email, formData.password);
      alert('Account created successfully!');
    } else {
      await signInWithEmailAndPassword(auth, formData.email, formData.password);
      alert('Login successful!');
    }
    onClose();
  } catch (error: any) {
    alert(error.message);
  }
};
```

---

## ✅ That's It! You're Done!

Your database is now connected and authentication is working!

### Test It:
1. Run: `npm run dev`
2. Click "Login" button
3. Try creating an account
4. Check Firebase Console > Authentication to see your user

---

## 🎯 Next Steps (Optional):

### Save Contact Form Messages:
```typescript
import { db } from '../config/firebase';
import { collection, addDoc } from 'firebase/firestore';

await addDoc(collection(db, 'contacts'), {
  name: formData.name,
  email: formData.email,
  message: formData.message,
  createdAt: new Date()
});
```

### Save Bookings:
```typescript
await addDoc(collection(db, 'bookings'), {
  userId: auth.currentUser?.uid,
  flightId: flight.id,
  seats: selectedSeats,
  totalPrice: totalAmount,
  status: 'upcoming',
  createdAt: new Date()
});
```

### Get User Bookings:
```typescript
import { query, where, getDocs } from 'firebase/firestore';

const q = query(
  collection(db, 'bookings'),
  where('userId', '==', auth.currentUser?.uid)
);
const snapshot = await getDocs(q);
const bookings = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
```

---

## 🔐 Security Rules

In Firebase Console > Firestore Database > Rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /bookings/{booking} {
      allow read, write: if request.auth != null && 
                            request.auth.uid == resource.data.userId;
    }
    match /contacts/{contact} {
      allow create: if true;
      allow read, update, delete: if false;
    }
  }
}
```

---

## 📱 Production Checklist:

Before deploying:
- [ ] Move API keys to environment variables
- [ ] Update security rules
- [ ] Enable reCAPTCHA for auth
- [ ] Set up email verification
- [ ] Configure password reset
- [ ] Add error handling
- [ ] Test all features

---

## 🆘 Troubleshooting:

**"Firebase is not defined"**
- Make sure you ran `npm install firebase`
- Restart your dev server

**"Auth/configuration-not-found"**
- Check your firebaseConfig values
- Make sure you copied them correctly from Firebase Console

**"Permission denied"**
- Update Firestore security rules
- Make sure user is authenticated

---

## 💡 Pro Tips:

1. **Use Environment Variables**: Store API keys in `.env` file
2. **Error Handling**: Add try/catch blocks everywhere
3. **Loading States**: Show spinners while authenticating
4. **Persistent Login**: Firebase keeps users logged in automatically
5. **Offline Support**: Firebase works offline by default

---

## 📚 Full Documentation:

For complete setup guide, see: `database-setup.md`

For authentication examples, Firebase docs: https://firebase.google.com/docs/auth

---

**Total Setup Time: ~5 minutes** ⏱️

**You now have a fully functional database!** 🎉
