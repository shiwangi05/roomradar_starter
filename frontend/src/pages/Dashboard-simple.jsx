import { useNavigate } from 'react-router-dom';

// Main Dashboard Component
function Dashboard() {
  const navigate = useNavigate();
  
  // Get user from localStorage immediately
  const token = localStorage.getItem('token');
  const userData = localStorage.getItem('user');
  
  // If no auth, redirect immediately
  if (!token || !userData) {
    navigate('/login');
    return <div>Redirecting to login...</div>;
  }
  
  const user = JSON.parse(userData);
  
  // Simple admin dashboard
  if (user.role === 'admin') {
    return (
      <div style={{ padding: '20px' }}>
        <h1 style={{ color: '#dc3545' }}>🔧 Admin Dashboard</h1>
        <p>Welcome, <strong>{user.name}</strong>! You are logged in as an admin.</p>
        <div style={{ marginTop: '20px' }}>
          <h2>Admin Features:</h2>
          <ul>
            <li>Manage all rooms</li>
            <li>View occupancy statistics</li>
            <li>Handle student requests</li>
          </ul>
          <div style={{ marginTop: '20px' }}>
            <button onClick={() => {
              localStorage.removeItem('token');
              localStorage.removeItem('user');
              navigate('/login');
            }} style={{
              backgroundColor: '#dc3545',
              color: 'white',
              border: 'none',
              padding: '10px 20px',
              borderRadius: '5px',
              cursor: 'pointer'
            }}>
              Logout
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Simple student dashboard
  return (
    <div style={{ padding: '20px' }}>
      <h1 style={{ color: '#007bff' }}>🏠 Student Dashboard</h1>
      <p>Welcome, <strong>{user.name}</strong>! You are logged in as a student.</p>
      <div style={{ marginTop: '20px' }}>
        <h2>Available Features:</h2>
        <ul>
          <li>Browse available rooms</li>
          <li>Book a room</li>
          <li>Submit change requests</li>
        </ul>
        <div style={{ marginTop: '20px' }}>
          <button onClick={() => {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            navigate('/login');
          }} style={{
            backgroundColor: '#dc3545',
            color: 'white',
            border: 'none',
            padding: '10px 20px',
            borderRadius: '5px',
            cursor: 'pointer'
          }}>
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;