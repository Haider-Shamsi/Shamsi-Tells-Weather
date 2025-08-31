import { useState, useEffect } from 'react'
import { fetchWeather, weatherCodeText, login } from './api'
import Background3D from './Background3D'

// Auth provider types
type AuthProvider = 'google' | 'facebook' | 'github' | 'guest'

// User interface
interface User {
  id: string;
  name: string;
  email: string;
  provider: AuthProvider;
  avatar?: string;
}

export default function App() {
  const [city, setCity] = useState('Karachi');
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [serverStatus, setServerStatus] = useState<'unknown' | 'online' | 'offline'>('unknown');
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Check if user is authenticated on component mount
  useEffect(() => {
    const checkAuth = () => {
      const token = localStorage.getItem('weather_app_token');
      const userData = localStorage.getItem('weather_app_user');

      if (token && userData) {
        setIsAuthenticated(true);
        setCurrentUser(JSON.parse(userData));
      }
      setAuthLoading(false);
    };

    checkAuth();
    checkServerStatus();
  }, []);

  const checkServerStatus = async () => {
    try {
      await fetchWeather('London').catch(() => {});
      setServerStatus('online');
    } catch (error) {
      setServerStatus('offline');
    }
  };

  const handleAuth = async (provider: AuthProvider) => {
    setAuthLoading(true);
    try {
      // Create mock user data based on provider
      const mockUsers: Record<AuthProvider, User> = {
        google: {
          id: 'google_12345',
          name: 'Google User',
          email: 'google.user@example.com',
          provider: 'google',
          avatar: 'https://cdn-icons-png.flaticon.com/512/300/300221.png'
        },
        facebook: {
          id: 'facebook_12345',
          name: 'Facebook User',
          email: 'facebook.user@example.com',
          provider: 'facebook',
          avatar: 'https://cdn-icons-png.flaticon.com/512/124/124010.png'
        },
        github: {
          id: 'github_12345',
          name: 'GitHub User',
          email: 'github.user@example.com',
          provider: 'github',
          avatar: 'https://cdn-icons-png.flaticon.com/512/733/733553.png'
        },
        guest: {
          id: 'guest_12345',
          name: 'Guest User',
          email: 'guest@example.com',
          provider: 'guest'
        }
      };

      const { token } = await login(provider);
      const user = mockUsers[provider];

      localStorage.setItem('weather_app_token', token);
      localStorage.setItem('weather_app_user', JSON.stringify(user));

      setIsAuthenticated(true);
      setCurrentUser(user);
      setErr('');

      // Show welcome message
      setErr(`Welcome, ${user.name}! This is a demo authentication.`);
      setTimeout(() => setErr(''), 3000);

    } catch (error: any) {
      setErr(error.message || 'Authentication failed');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('weather_app_token');
    localStorage.removeItem('weather_app_user');
    setIsAuthenticated(false);
    setCurrentUser(null);
    setData(null);
    setErr('You have been logged out. This was a demo authentication.');
    setTimeout(() => setErr(''), 3000);
  };

  const handleSearch = async (e?: React.FormEvent) => {
    e?.preventDefault();

    // Check if user is authenticated
    if (!isAuthenticated) {
      setErr('Please sign in to view weather data');
      return;
    }

    setErr('');
    setLoading(true);
    setData(null);
    try {
      const d = await fetchWeather(city);
      setData(d);
      setServerStatus('online');
    } catch (e: any) {
      if (e.message.includes('Cannot connect to server')) {
        setServerStatus('offline');
        setErr('Cannot connect to server. Please make sure the backend is running on port 5000.');
      } else {
        setErr(e?.response?.data?.error || 'Something went wrong');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        fontFamily: 'system-ui, Arial',
        background: 'transparent',
        position: 'relative',
        zIndex: 1,
        color: '#f1f1f1',
      }}
    >
      <Background3D />

      {serverStatus === 'offline' && (
        <div
          style={{
            position: 'fixed',
            top: 10,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 10,
            background: 'rgba(200, 0, 0, 0.8)',
            color: 'white',
            padding: '8px 16px',
            borderRadius: 8,
            fontSize: 14,
          }}
        >
          ⚠️ Backend server is offline. Please run: `python app.py`
        </div>
      )}

      {/* Auth panel on the right side */}
      <div
        style={{
          position: 'fixed',
          right: 20,
          top: '50%',
          transform: 'translateY(-50%)',
          zIndex: 2,
          background: 'rgba(15,15,15,0.85)',
          backdropFilter: 'blur(6px)',
          borderRadius: 16,
          padding: 20,
          border: '1px solid rgba(255,255,255,0.1)',
          minWidth: 200,
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
        }}
      >
        {authLoading ? (
          <div style={{ color: '#fff', textAlign: 'center' }}>Checking auth...</div>
        ) : isAuthenticated && currentUser ? (
          <>
            <div style={{ textAlign: 'center' }}>
              {currentUser.avatar && (
                <img
                  src={currentUser.avatar}
                  alt={currentUser.name}
                  style={{
                    width: 50,
                    height: 50,
                    borderRadius: '50%',
                    marginBottom: 8
                  }}
                />
              )}
              <div style={{ color: '#4db8ff', fontWeight: 'bold' }}>
                Welcome, {currentUser.name}!
              </div>
              <div style={{ fontSize: 12, opacity: 0.7, marginTop: 4 }}>
                ({currentUser.provider} demo)
              </div>
            </div>
            <button
              onClick={handleLogout}
              style={{
                padding: '8px 12px',
                borderRadius: 8,
                border: '1px solid #555',
                background: 'rgba(200,40,40,0.8)',
                color: '#fff',
                cursor: 'pointer',
              }}
            >
              Logout
            </button>
          </>
        ) : (
          <>
            <div style={{ color: '#fff', textAlign: 'center', marginBottom: 8 }}>
              Sign in to view weather
            </div>
            <div style={{ fontSize: 12, opacity: 0.7, textAlign: 'center', marginBottom: 12 }}>
              Demo authentication - no real accounts
            </div>
            <button
              onClick={() => handleAuth('google')}
              style={{
                padding: '8px 12px',
                borderRadius: 8,
                border: '1px solid #555',
                background: 'rgba(220,80,60,0.8)',
                color: '#fff',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                justifyContent: 'center'
              }}
            >
              <img src="https://cdn-icons-png.flaticon.com/512/300/300221.png" width="16" height="16" />
              Sign in with Google
            </button>
            <button
              onClick={() => handleAuth('facebook')}
              style={{
                padding: '8px 12px',
                borderRadius: 8,
                border: '1px solid #555',
                background: 'rgba(60,90,150,0.8)',
                color: '#fff',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                justifyContent: 'center'
              }}
            >
              <img src="https://cdn-icons-png.flaticon.com/512/124/124010.png" width="16" height="16" />
              Sign in with Facebook
            </button>
            <button
              onClick={() => handleAuth('github')}
              style={{
                padding: '8px 12px',
                borderRadius: 8,
                border: '1px solid #555',
                background: 'rgba(45,45,45,0.8)',
                color: '#fff',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                justifyContent: 'center'
              }}
            >
              <img src="https://cdn-icons-png.flaticon.com/512/733/733553.png" width="16" height="16" />
              Sign in with GitHub
            </button>
            <button
              onClick={() => handleAuth('guest')}
              style={{
                padding: '8px 12px',
                borderRadius: 8,
                border: '1px solid #555',
                background: 'rgba(80,80,80,0.8)',
                color: '#fff',
                cursor: 'pointer',
              }}
            >
              Continue as Guest
            </button>
          </>
        )}
      </div>

      {/* Main content center */}
      <div
        style={{
          maxWidth: 900,
          width: '100%',
          padding: 16,
          zIndex: 1,
        }}
      >
        <h1 style={{ marginBottom: 12, textAlign: 'center', color: '#fff' }}>
          Shamsi Tells Weather
        </h1>

        <form
          onSubmit={handleSearch}
          style={{ display: 'flex', gap: 8, marginBottom: 16 }}
        >
          <input
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Enter a city…"
            style={{
              flex: 1,
              padding: '10px 12px',
              borderRadius: 12,
              border: '1px solid #444',
              background: 'rgba(20,20,20,0.6)',
              color: '#fff',
            }}
          />
          <button
            type="submit"
            disabled={loading || !city.trim() || serverStatus === 'offline'}
            style={{
              padding: '10px 14px',
              borderRadius: 12,
              border: '1px solid #555',
              background: isAuthenticated && serverStatus !== 'offline'
                ? 'rgba(40,40,40,0.8)'
                : 'rgba(100,40,40,0.8)',
              color: '#fff',
              cursor: isAuthenticated && serverStatus !== 'offline' ? 'pointer' : 'not-allowed',
            }}
          >
            {loading ? 'Searching…' : 'Search'}
          </button>
        </form>

        {err && (
          <div
            style={{
              color: 'crimson',
              marginBottom: 12,
              textAlign: 'center',
            }}
          >
            {err}
          </div>
        )}

        {data && isAuthenticated && (
          <div
            style={{
              border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 16,
              padding: 16,
              boxShadow: '0 4px 20px rgba(0,0,0,0.6)',
              background: 'rgba(15,15,15,0.85)',
              backdropFilter: 'blur(6px)',
              color: '#f1f1f1',
            }}
          >
            <h2 style={{ marginTop: 0, textAlign: 'center', color: '#fff' }}>
              {data.resolved_name}
            </h2>

            {/* Current */}
            <section
              style={{
                display: 'flex',
                gap: 24,
                flexWrap: 'wrap',
                alignItems: 'baseline',
                justifyContent: 'center',
              }}
            >
              <div style={{ fontSize: 48, fontWeight: 700, color: '#4db8ff' }}>
                {Math.round(data.current.temperature)}°C
              </div>
              <div>
                <div>{weatherCodeText(data.current.weathercode)}</div>
                <div>Wind: {Math.round(data.current.windspeed)} km/h</div>
                <div>Time: {data.current.time}</div>
              </div>
            </section>

            {/* Next 7 days */}
            <h3 style={{ marginTop: 24, textAlign: 'center', color: '#ddd' }}>
              7-day forecast
            </h3>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(120px, 1fr))',
                gap: 12,
              }}
            >
              {data.daily.time.map((date: string, i: number) => (
                <div
                  key={date}
                  style={{
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: 12,
                    padding: 12,
                    textAlign: 'center',
                    background: 'rgba(30,30,30,0.7)',
                  }}
                >
                  <div style={{ fontWeight: 600, color: '#fff' }}>{date}</div>
                  <div style={{ fontSize: 12, opacity: 0.8 }}>
                    {weatherCodeText(data.daily.weathercode[i])}
                  </div>
                  <div style={{ marginTop: 6 }}>
                    <strong style={{ color: '#4db8ff' }}>
                      {Math.round(data.daily.temperature_2m_max[i])}°
                    </strong>{' '}
                    /{' '}
                    <span style={{ color: '#ff9966' }}>
                      {Math.round(data.daily.temperature_2m_min[i])}°
                    </span>
                  </div>
                  <div style={{ fontSize: 12 }}>
                    Precip: {data.daily.precipitation_sum[i]} mm
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {!data && !loading && !err && (
          <p style={{ opacity: 0.7, textAlign: 'center', color: '#aaa' }}>
            Try: Karachi, Lahore, Islamabad, London…
          </p>
        )}
      </div>
    </div>
  )
}