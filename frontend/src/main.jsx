import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'

// Protected Route Component
function ProtectedRoute({ children }) {
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user');
  
  console.log('ProtectedRoute check - Token:', token ? 'exists' : 'missing', 'User:', user ? 'exists' : 'missing');
  
  if (!token || !user) {
    console.log('Redirecting to login from ProtectedRoute');
    return <Navigate to="/login" replace />;
  }
  
  return children;
}

function App(){
  const [isLoggedIn, setIsLoggedIn] = React.useState(!!localStorage.getItem('token'));
  
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsLoggedIn(false);
    window.location.href = '/';
  };

  // Update login state when token changes
  React.useEffect(() => {
    const checkAuth = () => {
      setIsLoggedIn(!!localStorage.getItem('token'));
    };
    window.addEventListener('storage', checkAuth);
    return () => window.removeEventListener('storage', checkAuth);
  }, []);

  return (
    <BrowserRouter>
      <div style={{ padding: 20 }}>
        <nav style={{ 
          marginBottom: 20, 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'center',
          padding: '10px',
          backgroundColor: '#f8f9fa',
          borderRadius: '5px'
        }}>
          <div>
            <Link to="/" style={{ 
              textDecoration: 'none', 
              marginRight: '15px',
              color: '#007bff',
              fontWeight: 'bold'
            }}>
              Home
            </Link>
            {!isLoggedIn ? (
              <>
                <Link to="/login" style={{ 
                  textDecoration: 'none', 
                  marginRight: '15px',
                  color: '#007bff'
                }}>
                  Login
                </Link>
                <Link to="/register" style={{ 
                  textDecoration: 'none', 
                  marginRight: '15px',
                  color: '#007bff'
                }}>
                  Register
                </Link>
              </>
            ) : (
              <Link to="/dashboard" style={{ 
                textDecoration: 'none', 
                marginRight: '15px',
                color: '#007bff'
              }}>
                Dashboard
              </Link>
            )}
          </div>
          {isLoggedIn && (
            <button 
              onClick={handleLogout}
              style={{
                backgroundColor: '#dc3545',
                color: 'white',
                border: 'none',
                padding: '8px 16px',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Logout
            </button>
          )}
        </nav>
        <Routes>
          <Route path="/" element={<Home/>} />
          <Route path="/login" element={<Login/>} />
          <Route path="/register" element={<Register/>} />
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard/>
            </ProtectedRoute>
          } />
        </Routes>
      </div>
    </BrowserRouter>
  )
}

createRoot(document.getElementById('root')).render(<App />)
