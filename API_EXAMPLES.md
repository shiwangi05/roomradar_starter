# Admin Room Management - API Examples and Tests

## Authentication
First, login as an admin to get a JWT token:

```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@college.com",
    "password": "admin123"
  }'
```

**Expected Response:**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "676123abc456def789",
    "name": "Admin User",
    "email": "admin@college.com",
    "role": "admin"
  }
}
```

## Create Room (Admin Only)

### Successful Room Creation
```bash
curl -X POST http://localhost:5000/api/rooms \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_JWT_TOKEN_HERE" \
  -d '{
    "number": "301",
    "building": "North Wing",
    "floor": 3,
    "type": "double",
    "capacity": 2,
    "notes": "Newly renovated room with modern amenities"
  }'
```

**Expected Success Response (201):**
```json
{
  "success": true,
  "message": "Room created successfully",
  "room": {
    "_id": "676456abc789def012",
    "number": "301",
    "building": "North Wing",
    "floor": 3,
    "type": "double",
    "capacity": 2,
    "notes": "Newly renovated room with modern amenities",
    "occupants": [],
    "isAvailable": true,
    "createdAt": "2025-12-05T10:30:00.000Z",
    "updatedAt": "2025-12-05T10:30:00.000Z"
  }
}
```

### Error Cases

#### 1. Missing Authentication
```bash
curl -X POST http://localhost:5000/api/rooms \
  -H "Content-Type: application/json" \
  -d '{"number": "302", "capacity": 2}'
```

**Expected Response (401):**
```json
{
  "message": "No token provided"
}
```

#### 2. Non-Admin User (Student Token)
```bash
curl -X POST http://localhost:5000/api/rooms \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer STUDENT_JWT_TOKEN_HERE" \
  -d '{"number": "303", "capacity": 2}'
```

**Expected Response (403):**
```json
{
  "message": "Access denied. Admin privileges required."
}
```

#### 3. Missing Required Fields
```bash
curl -X POST http://localhost:5000/api/rooms \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_JWT_TOKEN_HERE" \
  -d '{"building": "Main"}'
```

**Expected Response (400):**
```json
{
  "message": "Room number is required"
}
```

#### 4. Invalid Capacity
```bash
curl -X POST http://localhost:5000/api/rooms \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_JWT_TOKEN_HERE" \
  -d '{
    "number": "304",
    "capacity": 0
  }'
```

**Expected Response (400):**
```json
{
  "message": "Capacity must be a positive integer"
}
```

#### 5. Duplicate Room
```bash
curl -X POST http://localhost:5000/api/rooms \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ADMIN_JWT_TOKEN_HERE" \
  -d '{
    "number": "301",
    "building": "North Wing",
    "capacity": 1
  }'
```

**Expected Response (400):**
```json
{
  "message": "Room 301 in building North Wing already exists"
}
```

## Get All Rooms (Public)
```bash
curl http://localhost:5000/api/rooms
```

**Expected Response (200):**
```json
[
  {
    "_id": "676456abc789def012",
    "number": "301",
    "building": "North Wing",
    "floor": 3,
    "type": "double",
    "capacity": 2,
    "notes": "Newly renovated room with modern amenities",
    "occupants": [],
    "isAvailable": true,
    "createdAt": "2025-12-05T10:30:00.000Z",
    "updatedAt": "2025-12-05T10:30:00.000Z"
  }
]
```

## Frontend Integration Example

### React Component Usage
```jsx
import React, { useState } from 'react';
import AddRoomForm from '../components/AddRoomForm';

function AdminPanel() {
  const [rooms, setRooms] = useState([]);
  const user = JSON.parse(localStorage.getItem('user'));

  const handleRoomAdded = (newRoom) => {
    setRooms(prev => [newRoom, ...prev]);
    console.log('New room added:', newRoom);
  };

  // Only show form if user is admin
  if (user?.role !== 'admin') {
    return <div>Access denied. Admin only.</div>;
  }

  return (
    <div>
      <h2>Room Management</h2>
      <AddRoomForm 
        onAdded={handleRoomAdded}
        onCancel={() => console.log('Form cancelled')}
      />
      
      <div>
        <h3>Existing Rooms ({rooms.length})</h3>
        {rooms.map(room => (
          <div key={room._id}>
            Room {room.number} - {room.building} - Capacity: {room.capacity}
          </div>
        ))}
      </div>
    </div>
  );
}
```

## Testing Checklist

### Backend Tests
- [ ] Admin can create rooms with valid data
- [ ] Non-admin users get 403 forbidden
- [ ] Missing authentication gets 401 unauthorized
- [ ] Missing room number gets 400 validation error
- [ ] Invalid capacity (0 or negative) gets 400 validation error
- [ ] Duplicate room number in same building gets 400 duplicate error
- [ ] Created room has correct default values (isAvailable: true, occupants: [])

### Frontend Tests
- [ ] AddRoomForm renders correctly
- [ ] Form validation works (required fields, capacity >= 1)
- [ ] Success message shows after room creation
- [ ] Error messages display server validation errors
- [ ] Form resets after successful creation
- [ ] onAdded callback receives the new room data
- [ ] Form only visible to admin users

### Integration Tests
- [ ] Admin dashboard shows Add Room button
- [ ] Form toggles visibility when button clicked
- [ ] Room list refreshes after adding new room
- [ ] Toast notifications work for success/error cases
- [ ] Authorization header automatically included in API requests

## Environment Variables Required
```
JWT_SECRET=your_secret_key_here
MONGODB_URI=mongodb://localhost:27017/roomradar
```

## Database Schema Validation
The Room model should enforce:
- `number`: String, required
- `building`: String, default 'Main'  
- `floor`: Number, default 1
- `type`: String, enum ['single', 'double', 'suite'], default 'single'
- `capacity`: Number, required, min 1
- `notes`: String, optional
- `occupants`: Array of User ObjectIds
- `isAvailable`: Boolean, calculated based on capacity vs occupants