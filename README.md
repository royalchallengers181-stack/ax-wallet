# 💎 AX Wallet — Full Stack Fintech App

> India's smartest digital wallet | AX Coins | Razorpay | Firebase OTP

---

## 📁 Project Structure

```
ax-wallet/
├── backend/               # Node.js + Express API
│   ├── models/            # MongoDB schemas
│   │   ├── User.js
│   │   ├── Transaction.js
│   │   └── Support.js
│   ├── routes/            # API endpoints
│   │   ├── auth.js        # OTP login/register
│   │   ├── payment.js     # Razorpay integration
│   │   ├── wallet.js      # Balance & transactions
│   │   ├── support.js     # Support tickets
│   │   └── admin.js       # Admin panel API
│   ├── middleware/
│   │   └── auth.js        # JWT middleware
│   ├── config/
│   │   ├── firebase.js    # Firebase Admin SDK
│   │   └── razorpay.js    # Razorpay instance
│   ├── server.js          # Express entry point
│   ├── .env.example       # Environment template
│   └── package.json
│
└── frontend/              # React.js app
    ├── public/
    │   ├── index.html
    │   └── manifest.json
    ├── src/
    │   ├── config/
    │   │   ├── api.js     # Axios instance
    │   │   └── firebase.js
    │   ├── context/
    │   │   └── AuthContext.js
    │   ├── pages/
    │   │   ├── LoginPage.js
    │   │   ├── DashboardPage.js
    │   │   ├── AddMoneyPage.js
    │   │   ├── TransactionsPage.js
    │   │   ├── ProfilePage.js
    │   │   ├── ReferralPage.js
    │   │   ├── SupportPage.js
    │   │   └── AdminPage.js
    │   ├── components/
    │   │   ├── BottomNav.js
    │   │   └── ProtectedRoute.js
    │   ├── styles/
    │   │   └── global.css
    │   ├── App.js
    │   └── index.js
    ├── .env.example
    └── package.json
```

---

## ⚙️ SETUP — Step by Step

### 1. Firebase Setup

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
2. Create a new project (e.g., "ax-wallet")
3. Enable **Phone Authentication**:
   - Authentication → Sign-in method → Phone → Enable
4. Add test phone numbers if needed (for development)
5. Get **Web App Config** (Project Settings → Your Apps → Web):
   - Copy `apiKey`, `authDomain`, `projectId`, `appId`
6. Get **Admin SDK credentials** (Project Settings → Service Accounts → Generate new private key):
   - Download JSON and extract `project_id`, `client_email`, `private_key`

---

### 2. Razorpay Setup

1. Sign up at [razorpay.com](https://razorpay.com)
2. Go to Settings → API Keys → Generate Test Key
3. Copy `Key ID` and `Key Secret`
4. For production: Complete KYC and generate Live keys

---

### 3. MongoDB Setup

**Option A — Local:**
```bash
# Install MongoDB and start
brew install mongodb-community  # macOS
mongod --dbpath /data/db
# URI: mongodb://localhost:27017/ax-wallet
```

**Option B — MongoDB Atlas (Recommended):**
1. Go to [mongodb.com/atlas](https://www.mongodb.com/atlas)
2. Create free cluster
3. Database Access → Add user with password
4. Network Access → Allow `0.0.0.0/0`
5. Get connection string: `mongodb+srv://user:pass@cluster.mongodb.net/ax-wallet`

---

### 4. Backend Setup

```bash
cd ax-wallet/backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env with your credentials:
nano .env
```

**.env file:**
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb+srv://user:pass@cluster.mongodb.net/ax-wallet
JWT_SECRET=your_random_long_secret_here
JWT_EXPIRES_IN=7d

RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
RAZORPAY_KEY_SECRET=your_razorpay_secret

FIREBASE_PROJECT_ID=your-firebase-project-id
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxx@your-project.iam.gserviceaccount.com
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYOUR_PRIVATE_KEY_HERE\n-----END PRIVATE KEY-----\n"

ADMIN_SECRET_KEY=your_admin_secret_choose_strong_key
FRONTEND_URL=http://localhost:3000
```

```bash
# Start backend (development)
npm run dev

# Start backend (production)
npm start
```

Backend runs on: `http://localhost:5000`

---

### 5. Frontend Setup

```bash
cd ax-wallet/frontend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env:
nano .env
```

**.env file:**
```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_FIREBASE_API_KEY=AIzaSy_your_key
REACT_APP_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your-project-id
REACT_APP_FIREBASE_APP_ID=1:123456789:web:abcdef
REACT_APP_RAZORPAY_KEY_ID=rzp_test_xxxxxxxxxxxx
REACT_APP_WHATSAPP_NUMBER=919876543210
```

```bash
# Start frontend
npm start
```

Frontend runs on: `http://localhost:3000`

---

## 🌐 API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/verify-otp` | Verify Firebase OTP, login/register |
| PUT | `/api/auth/profile` | Update name/email |
| GET | `/api/auth/me` | Get current user |

### Wallet
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/wallet/balance` | Get wallet balance |
| GET | `/api/wallet/transactions` | Get transaction history |
| GET | `/api/wallet/referral-stats` | Get referral data |

### Payment
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/payment/create-order` | Create Razorpay order |
| POST | `/api/payment/verify` | Verify & credit wallet |

### Support
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/support` | Submit support ticket |

### Admin (requires Admin JWT)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/admin/login` | Admin login with secret key |
| GET | `/api/admin/stats` | Dashboard stats |
| GET | `/api/admin/users` | List all users |
| PUT | `/api/admin/users/:id/block` | Block/unblock user |
| POST | `/api/admin/users/:id/credit` | Credit/debit user |
| GET | `/api/admin/transactions` | All transactions |
| GET | `/api/admin/support` | Support tickets |

---

## 🚀 Deployment

### Backend → Railway / Render

**Railway:**
```bash
# Install Railway CLI
npm install -g @railway/cli
railway login
railway init
railway up
```
Set all `.env` variables in Railway dashboard.

**Render:**
1. Connect GitHub repo
2. New Web Service → select `backend/` folder
3. Build: `npm install` | Start: `npm start`
4. Add environment variables

---

### Frontend → Vercel

```bash
# Install Vercel CLI
npm install -g vercel
cd frontend
vercel

# Set environment variables in Vercel dashboard
# Update REACT_APP_API_URL to your backend URL
```

Or via Vercel dashboard:
1. Import GitHub repo
2. Root directory: `frontend`
3. Add all `REACT_APP_*` variables

---

### Update CORS after deployment

In `backend/server.js`, add your Vercel URL:
```js
origin: ['https://your-app.vercel.app', 'http://localhost:3000']
```

---

## 🔐 Security Checklist

- [x] Firebase OTP phone verification
- [x] JWT token-based sessions (7 day expiry)
- [x] Razorpay signature verification (HMAC SHA256)
- [x] Idempotency keys prevent duplicate transactions
- [x] Rate limiting on all API routes (100 req/15min)
- [x] Stricter rate limit on auth routes (10 req/10min)
- [x] Input validation on all endpoints
- [x] User block system for suspicious activity
- [x] Admin routes protected by separate secret key
- [x] CORS restricted to frontend domain

---

## 💡 Business Logic

### Add Money Flow
```
User enters amount → Create Razorpay order (backend)
→ Open Razorpay checkout (frontend)
→ Payment success → Verify signature (backend)
→ Credit wallet balance
→ If amount ≥ ₹100 → Add 4% bonus AX Coins
→ Store transaction record
```

### Referral Flow
```
User A shares referral code
→ User B signs up with code
→ User B OTP verified
→ User A gets ₹50 credited instantly
→ Transaction recorded as referral_bonus
→ Duplicate referrals prevented via DB uniqueness
```

### AX Coins
- 1 AX Coin = 1 INR (always)
- Balance displayed as ₹ (INR equivalent)
- All internal calculations in INR
- Bonus coins credited as separate transactions

---

## 🧪 Test Credentials

**Razorpay Test Cards:**
- Success: `4111 1111 1111 1111` | Any future date | CVV: any 3 digits
- UPI Test: `success@razorpay`
- Failed: `4000 0000 0000 0002`

**Firebase Test Phone (add in Firebase Console):**
- Phone: `+91 9999999999`
- OTP: `123456`

**Admin Panel:**
- Go to `/admin`
- Use `ADMIN_SECRET_KEY` from your `.env`

---

## 📞 Support

For issues, open a GitHub issue or contact: support@axwallet.in
