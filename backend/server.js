require('dotenv').config();
const express = require('express');
const cors = require('cors');
const session = require('express-session');
const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;

// .env me Google credentials honi chahiye (real values, placeholder nahi)
const noClientId = !process.env.GOOGLE_CLIENT_ID || process.env.GOOGLE_CLIENT_ID.includes('your_google_client');
const noClientSecret = !process.env.GOOGLE_CLIENT_SECRET || process.env.GOOGLE_CLIENT_SECRET.includes('your_google_client');
if (noClientId || noClientSecret) {
  console.error('\n❌ Error: Google credentials set nahi hain!');
  console.error('   1. Backend folder me .env file banao (ya .env.example copy karke .env banao)');
  console.error('   2. Google Cloud Console se Client ID & Secret lo (README.md me steps)');
  console.error('   3. .env me daalo: GOOGLE_CLIENT_ID=... aur GOOGLE_CLIENT_SECRET=...\n');
  process.exit(1);
}

const app = express();
const PORT = process.env.PORT || 5000;

// CORS - React app ko allow karna
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());

// Session - login state rakhne ke liye
app.use(session({
  secret: process.env.SESSION_SECRET || 'random-secret',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false } // production me true karna (HTTPS)
}));

app.use(passport.initialize());
app.use(passport.session());

// In-memory user (beginner ke liye; baad me database use karna)
let users = [];

passport.use(new GoogleStrategy({
  clientID: process.env.GOOGLE_CLIENT_ID,
  clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  callbackURL: `http://localhost:${PORT}/auth/google/callback`
}, (accessToken, refreshToken, profile, done) => {
  // Profile me user ki info aati hai
  let user = users.find(u => u.googleId === profile.id);
  if (!user) {
    user = {
      googleId: profile.id,
      name: profile.displayName,
      email: profile.emails?.[0]?.value || '',
      photo: profile.photos?.[0]?.value || ''
    };
    users.push(user);
  }
  return done(null, user);
}));

passport.serializeUser((user, done) => done(null, user.googleId));
passport.deserializeUser((googleId, done) => {
  const user = users.find(u => u.googleId === googleId);
  done(null, user || null);
});

// Route 1: Google se login start karo (frontend yahi hit karega)
app.get('/auth/google',
  passport.authenticate('google', { scope: ['profile', 'email'] })
);

// Route 2: Google login ke baad yahan redirect hoga
app.get('/auth/google/callback',
  passport.authenticate('google', { failureRedirect: process.env.FRONTEND_URL || 'http://localhost:5173' }),
  (req, res) => {
    // Success - frontend par redirect with token/success
    res.redirect((process.env.FRONTEND_URL || 'http://localhost:5173') + '?loggedin=1');
  }
);

// Route 3: Current user ka data (login check)
app.get('/auth/me', (req, res) => {
  if (req.isAuthenticated()) {
    return res.json({ user: req.user });
  }
  res.status(401).json({ message: 'Not logged in' });
});

// Route 4: Logout
app.get('/auth/logout', (req, res) => {
  req.logout((err) => {
    if (err) return res.status(500).json({ error: err });
    res.redirect(process.env.FRONTEND_URL || 'http://localhost:5173');
  });
});

app.listen(PORT, () => {
  console.log(`Backend chal raha hai: http://localhost:${PORT}`);
  if (!process.env.GOOGLE_CLIENT_ID) {
    console.warn('Warning: .env me GOOGLE_CLIENT_ID aur GOOGLE_CLIENT_SECRET set karo!');
  }
});
