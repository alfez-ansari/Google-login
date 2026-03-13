import { useState, useEffect } from 'react';

const API_URL = 'http://localhost:5000';

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Page load / redirect ke baad check: kya user login hai?
  useEffect(() => {
    fetch(API_URL + '/auth/me', { credentials: 'include' })
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => setUser(data.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  // URL me ?loggedin=1 aata hai jab Google login success hota hai
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('loggedin') === '1') {
      window.history.replaceState({}, '', '/');
      fetch(API_URL + '/auth/me', { credentials: 'include' })
        .then((res) => (res.ok ? res.json() : Promise.reject()))
        .then((data) => setUser(data.user))
        .catch(() => setUser(null));
    }
  }, []);

  const loginWithGoogle = () => {
    window.location.href = API_URL + '/auth/google';
  };

  const logout = () => {
    window.location.href = API_URL + '/auth/logout';
  };

  if (loading) {
    return (
      <div className="card">
        <p>Loading...</p>
      </div>
    );
  }

  if (user) {
    return (
      <div className="card logged-in">
        <img src={user.photo} alt={user.name} className="avatar" />
        <h1>Hello, {user.name}!</h1>
        <p className="email">{user.email}</p>
        <button onClick={logout} className="btn btn-logout">
          Logout
        </button>
      </div>
    );
  }

  return (
    <div className="card">
      <h1>Google Login</h1>
      <p className="hint">Sign in with your Google account</p>
      <button onClick={loginWithGoogle} className="btn btn-google">
        <span className="google-icon">G</span>
        Sign in with Google
      </button>
    </div>
  );
}

export default App;
