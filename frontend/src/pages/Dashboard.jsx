import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import axios from '../api/axios';

// Student Dashboard Component
function StudentDashboard({ user, navigate }) {
  const [rooms, setRooms] = useState([]);
  const [myRequests, setMyRequests] = useState([]);
  const [myRoom, setMyRoom] = useState(null);
  const [activeTab, setActiveTab] = useState('browse');
  const [loading, setLoading] = useState(true);
  const [bookingRoom, setBookingRoom] = useState(null);
  const [showRequestForm, setShowRequestForm] = useState(false);
  const [requestForm, setRequestForm] = useState({
    type: 'room-change',
    requestedRoom: '',
    reason: ''
  });

  useEffect(() => {
    loadStudentData();
  }, []);

  const loadStudentData = async () => {
    try {
      const token = localStorage.getItem('token');
      const [roomsRes, requestsRes] = await Promise.all([
        axios.get('/rooms', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('/requests/my', { headers: { Authorization: `Bearer ${token}` } }).catch(() => ({ data: [] }))
      ]);
      
      setRooms(roomsRes.data);
      setMyRequests(requestsRes.data);
      
      // Find student's current room
      const currentRoom = roomsRes.data.find(room => 
        room.isOccupied && room.occupiedBy && room.occupiedBy._id === user.id
      );
      setMyRoom(currentRoom);
    } catch (error) {
      console.error('Error loading student data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookRoom = async (roomId) => {
    try {
      const token = localStorage.getItem('token');
      // If student already has a room, this is a room change request
      if (myRoom) {
        alert('You already have a room assigned. Please use the "Change Room" feature to request a different room.');
        setBookingRoom(null);
        return;
      }
      
      const response = await axios.post(`/rooms/${roomId}/book`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      alert('Room booked successfully! You have been assigned to this room.');
      loadStudentData(); // Reload data
      setBookingRoom(null);
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message;
      alert('Error booking room: ' + errorMessage);
      setBookingRoom(null);
    }
  };

  const handleSubmitRequest = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const requestData = {
        type: requestForm.type,
        reason: requestForm.reason,
        currentRoom: myRoom?._id,
        requestedRoom: requestForm.requestedRoom || undefined
      };

      await axios.post('/requests', requestData, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      alert('Request submitted successfully!');
      setShowRequestForm(false);
      setRequestForm({ type: 'room-change', requestedRoom: '', reason: '' });
      loadStudentData(); // Reload data
    } catch (error) {
      alert('Error submitting request: ' + (error.response?.data?.message || error.message));
    }
  };

  if (loading) return <div style={{ padding: '20px' }}>Loading student dashboard...</div>;

  return (
    <div style={{ padding: '20px', maxWidth: '1200px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1 style={{ color: '#007bff', margin: 0 }}>🏠 Student Dashboard</h1>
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

      <p>Welcome, <strong>{user.name}</strong>!</p>

      {/* Current Room Status */}
      {myRoom ? (
        <div style={{ 
          background: '#e7f3ff', 
          padding: '15px', 
          borderRadius: '8px', 
          border: '1px solid #007bff',
          marginBottom: '20px'
        }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#007bff' }}>📍 Your Current Room</h3>
          <p style={{ margin: 0 }}>
            <strong>Room {myRoom.roomNumber}</strong> - {myRoom.type} (Capacity: {myRoom.capacity})
          </p>
        </div>
      ) : (
        <div style={{ 
          background: '#fff3cd', 
          padding: '15px', 
          borderRadius: '8px', 
          border: '1px solid #856404',
          marginBottom: '20px'
        }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#856404' }}>⚠️ No Room Assigned</h3>
          <p style={{ margin: 0 }}>You don't have a room assigned yet. Browse available rooms to book one!</p>
        </div>
      )}

      {/* Tab Navigation */}
      <div style={{ display: 'flex', borderBottom: '2px solid #dee2e6', marginBottom: '20px' }}>
        <button 
          onClick={() => setActiveTab('browse')}
          style={{
            padding: '10px 20px',
            border: 'none',
            background: activeTab === 'browse' ? '#007bff' : 'transparent',
            color: activeTab === 'browse' ? 'white' : '#007bff',
            borderRadius: '5px 5px 0 0',
            cursor: 'pointer',
            marginRight: '10px'
          }}
        >
          Browse Rooms
        </button>
        <button 
          onClick={() => setActiveTab('requests')}
          style={{
            padding: '10px 20px',
            border: 'none',
            background: activeTab === 'requests' ? '#007bff' : 'transparent',
            color: activeTab === 'requests' ? 'white' : '#007bff',
            borderRadius: '5px 5px 0 0',
            cursor: 'pointer'
          }}
        >
          My Requests
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'browse' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2>🏠 Available Rooms</h2>
            <div style={{ display: 'flex', gap: '10px' }}>
              {myRoom && (
                <button 
                  onClick={() => {
                    setRequestForm({...requestForm, type: 'room-change'});
                    setShowRequestForm(true);
                  }}
                  style={{
                    backgroundColor: '#007bff',
                    color: 'white',
                    border: 'none',
                    padding: '10px 20px',
                    borderRadius: '5px',
                    cursor: 'pointer'
                  }}
                >
                  Change Room
                </button>
              )}
              <button 
                onClick={() => setShowRequestForm(true)}
                style={{
                  backgroundColor: '#28a745',
                  color: 'white',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '5px',
                  cursor: 'pointer'
                }}
              >
                Submit Request
              </button>
            </div>
          </div>
          
          <div style={{ display: 'grid', gap: '15px' }}>
            {rooms.map(room => (
              <div key={room._id} style={{ 
                background: '#f8f9fa', 
                padding: '15px', 
                borderRadius: '8px', 
                border: '1px solid #dee2e6',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <div>
                  <h3 style={{ margin: '0 0 5px 0' }}>Room {room.roomNumber}</h3>
                  <p style={{ margin: '0 0 5px 0' }}>Type: {room.type} | Capacity: {room.capacity}</p>
                  <p style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#6c757d' }}>
                    Amenities: {room.amenities?.join(', ') || 'Basic amenities'}
                  </p>
                  <p style={{ margin: 0, color: room.isOccupied ? '#dc3545' : '#28a745' }}>
                    Status: {room.isOccupied ? 'Occupied' : 'Available'}
                    {room.occupiedBy && ` (${room.occupiedBy.name})`}
                  </p>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '10px' }}>
                  <span style={{
                    padding: '5px 15px',
                    borderRadius: '20px',
                    fontSize: '12px',
                    background: room.isOccupied ? '#fee' : '#efe',
                    color: room.isOccupied ? '#dc3545' : '#28a745',
                    border: `1px solid ${room.isOccupied ? '#dc3545' : '#28a745'}`
                  }}>
                    {room.isOccupied ? 'OCCUPIED' : 'AVAILABLE'}
                  </span>
                  {!room.isOccupied && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                      {!myRoom ? (
                        <button 
                          onClick={() => setBookingRoom(room._id)}
                          style={{
                            backgroundColor: '#007bff',
                            color: 'white',
                            border: 'none',
                            padding: '8px 16px',
                            borderRadius: '5px',
                            cursor: 'pointer',
                            fontSize: '14px'
                          }}
                        >
                          Book Room
                        </button>
                      ) : (
                        <button 
                          onClick={() => {
                            setRequestForm({...requestForm, type: 'room-change', requestedRoom: room._id});
                            setShowRequestForm(true);
                          }}
                          style={{
                            backgroundColor: '#6c757d',
                            color: 'white',
                            border: 'none',
                            padding: '8px 16px',
                            borderRadius: '5px',
                            cursor: 'pointer',
                            fontSize: '14px'
                          }}
                        >
                          Request Change
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'requests' && (
        <div>
          <h2>📋 My Requests</h2>
          <div style={{ display: 'grid', gap: '15px' }}>
            {myRequests.map(request => (
              <div key={request._id} style={{ 
                background: '#f8f9fa', 
                padding: '15px', 
                borderRadius: '8px', 
                border: '1px solid #dee2e6'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                  <div>
                    <h4 style={{ margin: '0 0 5px 0' }}>{request.type} Request</h4>
                    <p style={{ margin: '0 0 5px 0', color: '#6c757d' }}>
                      Submitted: {new Date(request.createdAt).toLocaleDateString()}
                    </p>
                    {request.type === 'room-change' && (
                      <p style={{ margin: '0 0 10px 0', color: '#6c757d' }}>
                        From: Room {request.currentRoom?.roomNumber} → Room {request.requestedRoom?.roomNumber}
                      </p>
                    )}
                    <p style={{ margin: 0 }}><strong>Reason:</strong> {request.reason}</p>
                  </div>
                  <span style={{
                    padding: '5px 15px',
                    borderRadius: '20px',
                    fontSize: '12px',
                    background: request.status === 'pending' ? '#fff3cd' : request.status === 'approved' ? '#d4edda' : '#f8d7da',
                    color: request.status === 'pending' ? '#856404' : request.status === 'approved' ? '#155724' : '#721c24',
                    border: `1px solid ${request.status === 'pending' ? '#856404' : request.status === 'approved' ? '#155724' : '#721c24'}`
                  }}>
                    {request.status.toUpperCase()}
                  </span>
                </div>
                {request.adminResponse && (
                  <div style={{ marginTop: '10px', padding: '10px', background: '#e9ecef', borderRadius: '5px' }}>
                    <strong>Admin Response:</strong> {request.adminResponse}
                  </div>
                )}
              </div>
            ))}
            {myRequests.length === 0 && (
              <div style={{ textAlign: 'center', padding: '40px', color: '#6c757d' }}>
                No requests submitted yet.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Booking Confirmation Modal */}
      {bookingRoom && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            padding: '30px',
            borderRadius: '10px',
            maxWidth: '400px',
            width: '90%'
          }}>
            <h3>Confirm Room Booking</h3>
            <p>Are you sure you want to book Room {rooms.find(r => r._id === bookingRoom)?.roomNumber}?</p>
            <p><strong>Room Details:</strong></p>
            <ul style={{ textAlign: 'left', marginBottom: '20px' }}>
              <li>Type: {rooms.find(r => r._id === bookingRoom)?.type}</li>
              <li>Capacity: {rooms.find(r => r._id === bookingRoom)?.capacity}</li>
              <li>Amenities: {rooms.find(r => r._id === bookingRoom)?.amenities?.join(', ') || 'Basic amenities'}</li>
            </ul>
            <p style={{ color: '#dc3545', fontSize: '14px' }}>This action will assign you to this room.</p>
            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
              <button 
                onClick={() => setBookingRoom(null)}
                style={{
                  backgroundColor: '#6c757d',
                  color: 'white',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '5px',
                  cursor: 'pointer'
                }}
              >
                Cancel
              </button>
              <button 
                onClick={() => handleBookRoom(bookingRoom)}
                style={{
                  backgroundColor: '#007bff',
                  color: 'white',
                  border: 'none',
                  padding: '10px 20px',
                  borderRadius: '5px',
                  cursor: 'pointer'
                }}
              >
                Confirm Booking
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Request Form Modal */}
      {showRequestForm && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            padding: '30px',
            borderRadius: '10px',
            maxWidth: '500px',
            width: '90%'
          }}>
            <h3>Submit New Request</h3>
            <form onSubmit={handleSubmitRequest}>
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                  Request Type:
                </label>
                <select
                  value={requestForm.type}
                  onChange={(e) => setRequestForm({...requestForm, type: e.target.value})}
                  style={{
                    width: '100%',
                    padding: '8px',
                    border: '1px solid #dee2e6',
                    borderRadius: '5px'
                  }}
                >
                  <option value="room-change">Room Change</option>
                  <option value="maintenance">Maintenance Request</option>
                  <option value="complaint">Complaint</option>
                </select>
              </div>

              {requestForm.type === 'room-change' && (
                <div>
                  {myRoom && (
                    <div style={{ marginBottom: '15px', padding: '10px', background: '#e7f3ff', borderRadius: '5px' }}>
                      <strong>Current Room:</strong> Room {myRoom.roomNumber} ({myRoom.type})
                    </div>
                  )}
                  <div style={{ marginBottom: '15px' }}>
                    <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                      Requested Room:
                    </label>
                    <select
                      value={requestForm.requestedRoom}
                      onChange={(e) => setRequestForm({...requestForm, requestedRoom: e.target.value})}
                      style={{
                        width: '100%',
                        padding: '8px',
                        border: '1px solid #dee2e6',
                        borderRadius: '5px'
                      }}
                      required
                    >
                      <option value="">Select a room...</option>
                      {rooms.filter(room => !room.isOccupied && room._id !== myRoom?._id).map(room => (
                        <option key={room._id} value={room._id}>
                          Room {room.roomNumber} ({room.type}) - Capacity: {room.capacity}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                  Reason:
                </label>
                <textarea
                  value={requestForm.reason}
                  onChange={(e) => setRequestForm({...requestForm, reason: e.target.value})}
                  rows={4}
                  style={{
                    width: '100%',
                    padding: '8px',
                    border: '1px solid #dee2e6',
                    borderRadius: '5px',
                    resize: 'vertical'
                  }}
                  placeholder="Please explain your request..."
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button 
                  type="button"
                  onClick={() => setShowRequestForm(false)}
                  style={{
                    backgroundColor: '#6c757d',
                    color: 'white',
                    border: 'none',
                    padding: '10px 20px',
                    borderRadius: '5px',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  style={{
                    backgroundColor: '#28a745',
                    color: 'white',
                    border: 'none',
                    padding: '10px 20px',
                    borderRadius: '5px',
                    cursor: 'pointer'
                  }}
                >
                  Submit Request
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// Admin Dashboard Component
function AdminDashboard({ user, navigate }) {
  const [rooms, setRooms] = useState([]);
  const [requests, setRequests] = useState([]);
  const [stats, setStats] = useState({});
  const [activeTab, setActiveTab] = useState('rooms');
  const [loading, setLoading] = useState(true);
  const [showAddRoomForm, setShowAddRoomForm] = useState(false);
  const [newRoomForm, setNewRoomForm] = useState({
    number: '',
    building: 'A',
    floor: '1',
    type: 'single',
    capacity: '1',
    amenities: 'WiFi, Study Desk, Wardrobe'
  });

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    try {
      const token = localStorage.getItem('token');
      const [roomsRes, requestsRes] = await Promise.all([
        axios.get('/rooms', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('/requests', { headers: { Authorization: `Bearer ${token}` } })
      ]);
      
      setRooms(roomsRes.data);
      setRequests(requestsRes.data);
      
      // Calculate statistics
      const occupied = roomsRes.data.filter(room => room.isOccupied).length;
      const total = roomsRes.data.length;
      setStats({
        totalRooms: total,
        occupiedRooms: occupied,
        availableRooms: total - occupied,
        occupancyRate: total > 0 ? ((occupied / total) * 100).toFixed(1) : 0,
        pendingRequests: requestsRes.data.filter(req => req.status === 'pending').length
      });
    } catch (error) {
      console.error('Error loading admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestAction = async (requestId, action) => {
    try {
      const token = localStorage.getItem('token');
      let endpoint = `/requests/${requestId}`;
      
      // Use specific backend endpoints for approve/decline
      if (action === 'approved') {
        endpoint = `/requests/${requestId}/approve`;
      } else if (action === 'rejected' || action === 'declined') {
        endpoint = `/requests/${requestId}/decline`;
      }
      
      await axios.put(endpoint, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      alert(`Request ${action} successfully!`);
      loadAdminData(); // Reload data
    } catch (error) {
      console.error('Error updating request:', error);
      alert('Error updating request: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleRemoveUser = async (roomId, userId) => {
    console.log('Remove user called with:', { roomId, userId });
    
    if (!userId) {
      alert('Error: User ID not found. Please refresh and try again.');
      return;
    }
    
    if (!confirm('Are you sure you want to remove this user from the room?')) {
      return;
    }
    
    try {
      const token = localStorage.getItem('token');
      const url = `/rooms/${roomId}/remove-user`;
      console.log('Calling URL:', url);
      console.log('With data:', { userId });
      
      const response = await axios.post(url, 
        { userId }, 
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      console.log('Remove user response:', response.data);
      alert('User removed from room successfully!');
      loadAdminData(); // Reload data
    } catch (error) {
      console.error('Error removing user:', error);
      console.error('Error response:', error.response);
      alert('Error removing user: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleAddRoom = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');
      const amenitiesArray = newRoomForm.amenities.split(',').map(a => a.trim()).filter(a => a);
      
      await axios.post('/rooms', {
        number: newRoomForm.number,
        building: newRoomForm.building,
        floor: parseInt(newRoomForm.floor),
        type: newRoomForm.type,
        capacity: parseInt(newRoomForm.capacity),
        amenities: amenitiesArray
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      alert('Room added successfully!');
      setShowAddRoomForm(false);
      setNewRoomForm({
        number: '',
        building: 'A',
        floor: '1',
        type: 'single',
        capacity: '1',
        amenities: 'WiFi, Study Desk, Wardrobe'
      });
      loadAdminData(); // Reload data
    } catch (error) {
      console.error('Error adding room:', error);
      alert('Error adding room: ' + (error.response?.data?.message || error.message));
    }
  };

  if (loading) return <div style={{ padding: '20px' }}>Loading admin dashboard...</div>;

  return (
    <div style={{ padding: '20px', maxWidth: '1200px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <h1 style={{ color: '#dc3545', margin: 0 }}>🔧 Admin Dashboard</h1>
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

      <p>Welcome, <strong>{user.name}</strong>!</p>

      {/* Statistics Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '15px', marginBottom: '30px' }}>
        <div style={{ background: '#f8f9fa', padding: '20px', borderRadius: '8px', border: '1px solid #dee2e6' }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#495057' }}>Total Rooms</h3>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#007bff' }}>{stats.totalRooms}</div>
        </div>
        <div style={{ background: '#f8f9fa', padding: '20px', borderRadius: '8px', border: '1px solid #dee2e6' }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#495057' }}>Occupied</h3>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#dc3545' }}>{stats.occupiedRooms}</div>
        </div>
        <div style={{ background: '#f8f9fa', padding: '20px', borderRadius: '8px', border: '1px solid #dee2e6' }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#495057' }}>Available</h3>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#28a745' }}>{stats.availableRooms}</div>
        </div>
        <div style={{ background: '#f8f9fa', padding: '20px', borderRadius: '8px', border: '1px solid #dee2e6' }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#495057' }}>Occupancy Rate</h3>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#6f42c1' }}>{stats.occupancyRate}%</div>
        </div>
        <div style={{ background: '#f8f9fa', padding: '20px', borderRadius: '8px', border: '1px solid #dee2e6' }}>
          <h3 style={{ margin: '0 0 10px 0', color: '#495057' }}>Pending Requests</h3>
          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#fd7e14' }}>{stats.pendingRequests}</div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div style={{ display: 'flex', borderBottom: '2px solid #dee2e6', marginBottom: '20px' }}>
        <button 
          onClick={() => setActiveTab('rooms')}
          style={{
            padding: '10px 20px',
            border: 'none',
            background: activeTab === 'rooms' ? '#007bff' : 'transparent',
            color: activeTab === 'rooms' ? 'white' : '#007bff',
            borderRadius: '5px 5px 0 0',
            cursor: 'pointer',
            marginRight: '10px'
          }}
        >
          Manage Rooms
        </button>
        <button 
          onClick={() => setActiveTab('requests')}
          style={{
            padding: '10px 20px',
            border: 'none',
            background: activeTab === 'requests' ? '#007bff' : 'transparent',
            color: activeTab === 'requests' ? 'white' : '#007bff',
            borderRadius: '5px 5px 0 0',
            cursor: 'pointer'
          }}
        >
          Handle Requests
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === 'rooms' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0 }}>All Rooms</h2>
            <button
              onClick={() => setShowAddRoomForm(true)}
              style={{
                backgroundColor: '#28a745',
                color: 'white',
                border: 'none',
                padding: '10px 20px',
                borderRadius: '5px',
                cursor: 'pointer',
                fontWeight: 'bold'
              }}
            >
              + Add New Room
            </button>
          </div>
          <div style={{ 
            display: 'grid', 
            gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', 
            gap: '20px' 
          }}>
            {rooms.map(room => (
              <div key={room._id} style={{ 
                background: room.isOccupied ? '#ffe6e6' : '#e6f3ff', 
                padding: '20px', 
                borderRadius: '12px', 
                border: `2px solid ${room.isOccupied ? '#ff9999' : '#99ccff'}`,
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
              }}>
                <div style={{ marginBottom: '15px' }}>
                  <h3 style={{ 
                    margin: '0 0 15px 0', 
                    fontSize: '20px', 
                    fontWeight: 'bold',
                    color: '#333'
                  }}>
                    Room {room.roomNumber} - Building {room.building || 'A'}
                  </h3>
                  
                  <div style={{ marginBottom: '8px' }}>
                    <span style={{ fontWeight: 'bold', color: '#555' }}>Floor: </span>
                    <span>{room.floor || Math.floor(parseInt(room.roomNumber) / 100) || 1}</span>
                    <span style={{ margin: '0 15px', fontWeight: 'bold', color: '#555' }}>Type: </span>
                    <span>{room.type}</span>
                    <span style={{ margin: '0 15px', fontWeight: 'bold', color: '#555' }}>Capacity: </span>
                    <span>{room.capacity}</span>
                  </div>

                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    marginBottom: '10px' 
                  }}>
                    <span style={{ fontWeight: 'bold', color: '#555', marginRight: '8px' }}>Status: </span>
                    <div style={{ display: 'flex', alignItems: 'center' }}>
                      <div style={{
                        width: '12px',
                        height: '12px',
                        borderRadius: '50%',
                        backgroundColor: room.isOccupied ? '#dc3545' : '#28a745',
                        marginRight: '8px'
                      }}></div>
                      <span style={{ 
                        fontWeight: 'bold',
                        color: room.isOccupied ? '#dc3545' : '#28a745' 
                      }}>
                        {room.isOccupied ? 'Occupied' : 'Available'}
                      </span>
                    </div>
                  </div>

                  <div style={{ marginBottom: '15px' }}>
                    <span style={{ fontWeight: 'bold', color: '#555' }}>Occupancy: </span>
                    <span>
                      {room.isOccupied ? room.capacity : 0}/{room.capacity}
                    </span>
                  </div>

                  {room.isOccupied && room.occupiedBy && (
                    <div>
                      <div style={{ fontWeight: 'bold', color: '#555', marginBottom: '5px' }}>
                        Current Occupants:
                      </div>
                      <ul style={{ 
                        margin: '0 0 10px 0', 
                        paddingLeft: '20px',
                        listStyle: 'disc'
                      }}>
                        <li style={{ marginBottom: '2px' }}>
                          {room.occupiedBy.name || 'Unknown'} ({room.occupiedBy.email || 'No email'})
                        </li>
                      </ul>
                      {room.occupiedBy._id && (
                        <button
                          onClick={() => handleRemoveUser(room._id, room.occupiedBy._id)}
                          style={{
                            backgroundColor: '#dc3545',
                            color: 'white',
                            border: 'none',
                            padding: '6px 12px',
                            borderRadius: '5px',
                            cursor: 'pointer',
                            fontSize: '13px',
                            marginTop: '5px'
                          }}
                        >
                          Remove User
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'requests' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2>📋 Student Requests</h2>
            <span style={{ fontSize: '14px', color: '#6c757d' }}>
              Total: {requests.length} | Pending: {requests.filter(r => r.status === 'pending').length}
            </span>
          </div>
          <div style={{ display: 'grid', gap: '15px' }}>
            {requests.map(request => (
              <div key={request._id} style={{ 
                background: '#f8f9fa', 
                padding: '15px', 
                borderRadius: '8px', 
                border: '1px solid #dee2e6'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                  <div>
                    <h4 style={{ margin: '0 0 5px 0', textTransform: 'capitalize' }}>
                      {request.type?.replace('-', ' ') || 'General'} Request
                    </h4>
                    <p style={{ margin: '0 0 5px 0' }}>
                      <strong>From:</strong> {request.student?.name || 'Unknown Student'} 
                      {request.student?.email && ` (${request.student.email})`}
                    </p>
                    {request.type === 'room-change' && (
                      <p style={{ margin: '0 0 10px 0', color: '#6c757d' }}>
                        <strong>Room Change:</strong> {request.currentRoom?.roomNumber || 'No current room'} → {request.requestedRoom?.roomNumber || 'No destination'}
                      </p>
                    )}
                    <p style={{ margin: '0 0 10px 0', color: '#6c757d', fontSize: '12px' }}>
                      <strong>Submitted:</strong> {new Date(request.createdAt).toLocaleDateString()} at {new Date(request.createdAt).toLocaleTimeString()}
                    </p>
                    <p style={{ margin: 0 }}>
                      <strong>Reason:</strong> {request.reason || 'No reason provided'}
                    </p>
                  </div>
                  <span style={{
                    padding: '5px 15px',
                    borderRadius: '20px',
                    fontSize: '12px',
                    fontWeight: 'bold',
                    background: request.status === 'pending' ? '#fff3cd' : 
                               (request.status === 'approved') ? '#d4edda' : 
                               (request.status === 'rejected' || request.status === 'declined') ? '#f8d7da' : '#e9ecef',
                    color: request.status === 'pending' ? '#856404' : 
                           (request.status === 'approved') ? '#155724' : 
                           (request.status === 'rejected' || request.status === 'declined') ? '#721c24' : '#495057',
                    border: `1px solid ${request.status === 'pending' ? '#856404' : 
                                        (request.status === 'approved') ? '#155724' : 
                                        (request.status === 'rejected' || request.status === 'declined') ? '#721c24' : '#495057'}`
                  }}>
                    {request.status === 'declined' ? 'REJECTED' : request.status.toUpperCase()}
                  </span>
                </div>
                {request.status === 'pending' && (
                  <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
                    <button 
                      onClick={() => handleRequestAction(request._id, 'approved')}
                      style={{
                        backgroundColor: '#28a745',
                        color: 'white',
                        border: 'none',
                        padding: '8px 16px',
                        borderRadius: '5px',
                        cursor: 'pointer'
                      }}
                    >
                      ✓ Approve
                    </button>
                    <button 
                      onClick={() => handleRequestAction(request._id, 'rejected')}
                      style={{
                        backgroundColor: '#dc3545',
                        color: 'white',
                        border: 'none',
                        padding: '8px 16px',
                        borderRadius: '5px',
                        cursor: 'pointer'
                      }}
                    >
                      ✗ Reject
                    </button>
                  </div>
                )}
              </div>
            ))}
            {requests.length === 0 && (
              <div style={{ textAlign: 'center', padding: '40px', color: '#6c757d' }}>
                No requests found.
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add Room Form Modal */}
      {showAddRoomForm && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.5)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            padding: '30px',
            borderRadius: '10px',
            maxWidth: '500px',
            width: '90%',
            maxHeight: '90vh',
            overflowY: 'auto'
          }}>
            <h3 style={{ marginTop: 0 }}>Add New Room</h3>
            <form onSubmit={handleAddRoom}>
              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                  Room Number: <span style={{ color: 'red' }}>*</span>
                </label>
                <input
                  type="text"
                  value={newRoomForm.number}
                  onChange={(e) => setNewRoomForm({...newRoomForm, number: e.target.value})}
                  style={{
                    width: '100%',
                    padding: '8px',
                    border: '1px solid #dee2e6',
                    borderRadius: '5px'
                  }}
                  placeholder="e.g., 301"
                  required
                />
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                  Building:
                </label>
                <select
                  value={newRoomForm.building}
                  onChange={(e) => setNewRoomForm({...newRoomForm, building: e.target.value})}
                  style={{
                    width: '100%',
                    padding: '8px',
                    border: '1px solid #dee2e6',
                    borderRadius: '5px'
                  }}
                >
                  <option value="A">Building A</option>
                  <option value="B">Building B</option>
                  <option value="C">Building C</option>
                  <option value="D">Building D</option>
                </select>
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                  Floor:
                </label>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={newRoomForm.floor}
                  onChange={(e) => setNewRoomForm({...newRoomForm, floor: e.target.value})}
                  style={{
                    width: '100%',
                    padding: '8px',
                    border: '1px solid #dee2e6',
                    borderRadius: '5px'
                  }}
                  required
                />
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                  Room Type:
                </label>
                <select
                  value={newRoomForm.type}
                  onChange={(e) => setNewRoomForm({...newRoomForm, type: e.target.value})}
                  style={{
                    width: '100%',
                    padding: '8px',
                    border: '1px solid #dee2e6',
                    borderRadius: '5px'
                  }}
                >
                  <option value="single">Single</option>
                  <option value="double">Double</option>
                  <option value="triple">Triple</option>
                  <option value="suite">Suite</option>
                </select>
              </div>

              <div style={{ marginBottom: '15px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                  Capacity: <span style={{ color: 'red' }}>*</span>
                </label>
                <input
                  type="number"
                  min="1"
                  max="10"
                  value={newRoomForm.capacity}
                  onChange={(e) => setNewRoomForm({...newRoomForm, capacity: e.target.value})}
                  style={{
                    width: '100%',
                    padding: '8px',
                    border: '1px solid #dee2e6',
                    borderRadius: '5px'
                  }}
                  required
                />
              </div>

              <div style={{ marginBottom: '20px' }}>
                <label style={{ display: 'block', marginBottom: '5px', fontWeight: 'bold' }}>
                  Amenities (comma-separated):
                </label>
                <textarea
                  value={newRoomForm.amenities}
                  onChange={(e) => setNewRoomForm({...newRoomForm, amenities: e.target.value})}
                  rows={3}
                  style={{
                    width: '100%',
                    padding: '8px',
                    border: '1px solid #dee2e6',
                    borderRadius: '5px',
                    resize: 'vertical'
                  }}
                  placeholder="WiFi, Study Desk, Wardrobe, AC"
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button 
                  type="button"
                  onClick={() => setShowAddRoomForm(false)}
                  style={{
                    backgroundColor: '#6c757d',
                    color: 'white',
                    border: 'none',
                    padding: '10px 20px',
                    borderRadius: '5px',
                    cursor: 'pointer'
                  }}
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  style={{
                    backgroundColor: '#28a745',
                    color: 'white',
                    border: 'none',
                    padding: '10px 20px',
                    borderRadius: '5px',
                    cursor: 'pointer'
                  }}
                >
                  Add Room
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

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
  
  // Admin dashboard with full functionality
  if (user.role === 'admin') {
    return <AdminDashboard user={user} navigate={navigate} />;
  }

  // Student dashboard with full functionality
  return <StudentDashboard user={user} navigate={navigate} />;
}

export default Dashboard;