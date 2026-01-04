const router = require('express').Router();
const Room = require('../models/Room');
const auth = require('../middlewares/auth.middleware');

// public - list rooms, optionally ?available=true
router.get('/', async (req, res) => {
  try {
    const filter = {};
    if(req.query.available === 'true') filter.isAvailable = true;
    const rooms = await Room.find(filter).populate('occupants', 'name email');
    
    // Transform data to match frontend expectations
    const transformedRooms = rooms.map(room => ({
      _id: room._id,
      roomNumber: room.number,
      building: room.building || 'A',
      floor: room.floor || Math.floor(parseInt(room.number) / 100) || 1,
      type: room.type || 'single',
      capacity: room.capacity,
      amenities: room.amenities || ['WiFi', 'Study Desk', 'Wardrobe', 'Window View'],
      isOccupied: !room.isAvailable || room.occupants.length > 0,
      occupiedBy: room.occupants.length > 0 ? {
        _id: room.occupants[0]._id,
        name: room.occupants[0].name,
        email: room.occupants[0].email
      } : null,
      createdAt: room.createdAt,
      updatedAt: room.updatedAt
    }));
    
    res.json(transformedRooms);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// admin: create room
router.post('/', auth, async (req, res) => {
  try {
    if(req.user.role !== 'admin') return res.status(403).json({ message: 'Access denied. Admin privileges required.' });
    
    const { number, building, floor, type, capacity, notes } = req.body;

    // Validation
    if (!number) {
      return res.status(400).json({ message: 'Room number is required' });
    }

    if (!capacity || capacity < 1 || !Number.isInteger(Number(capacity))) {
      return res.status(400).json({ message: 'Capacity must be a positive integer' });
    }

    // Check for duplicate room
    const existingRoom = await Room.findOne({ number, building: building || 'Main' });
    if (existingRoom) {
      return res.status(400).json({ 
        message: `Room ${number} in building ${building || 'Main'} already exists` 
      });
    }

    // Create new room
    const roomData = {
      number,
      building: building || 'Main',
      floor: floor || 1,
      type: type || 'single',
      capacity: Number(capacity),
      notes: notes || '',
      occupants: [],
      isAvailable: Number(capacity) > 0
    };

    const room = await Room.create(roomData);
    
    res.status(201).json({
      success: true,
      message: 'Room created successfully',
      room: room
    });
  } catch (error) {
    console.error('Error creating room:', error);
    res.status(500).json({ message: 'Server error while creating room' });
  }
});

// admin: update room
router.put('/:id', auth, async (req, res) => {
  if(req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  try {
    const room = await Room.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if(!room) return res.status(404).json({ message: 'Room not found' });
    res.json(room);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// student: book/purchase room
router.post('/:roomId/book', auth, async (req, res) => {
  try {
    const room = await Room.findById(req.params.roomId);
    if (!room) return res.status(404).json({ message: 'Room not found' });
    if (!room.isAvailable || room.occupants.length >= room.capacity) {
      return res.status(400).json({ message: 'Room not available' });
    }
    
    // Check if user already has a room
    const existingRoom = await Room.findOne({ occupants: req.user.id });
    if (existingRoom) {
      return res.status(400).json({ message: 'You already have a room assigned' });
    }
    
    // Book the room
    room.occupants.push(req.user.id);
    if (room.occupants.length >= room.capacity) {
      room.isAvailable = false;
    }
    await room.save();
    
    res.json({ 
      message: 'Room booked successfully', 
      room: {
        _id: room._id,
        roomNumber: room.number,
        type: room.type,
        capacity: room.capacity
      }
    });
  } catch (error) {
    console.error('Booking error:', error);
    res.status(500).json({ error: error.message });
  }
});

// student: leave room
router.post('/:roomId/leave', auth, async (req, res) => {
  try {
    const room = await Room.findById(req.params.roomId);
    if (!room) return res.status(404).json({ message: 'Room not found' });
    
    // Remove user from room
    room.occupants = room.occupants.filter(id => id.toString() !== req.user.id);
    room.isAvailable = true;
    await room.save();
    
    // Update user's room
    const User = require('../models/User');
    const user = await User.findById(req.user.id);
    user.room = null;
    await user.save();
    
    res.json({ message: 'Left room successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// admin: remove user from room
router.post('/:roomId/remove-user', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Access denied. Admin only.' });
    }

    const { userId } = req.body;
    if (!userId) {
      return res.status(400).json({ message: 'User ID is required' });
    }

    const room = await Room.findById(req.params.roomId);
    if (!room) {
      return res.status(404).json({ message: 'Room not found' });
    }
    
    // Check if user is in this room
    const userInRoom = room.occupants.some(id => id.toString() === userId);
    if (!userInRoom) {
      return res.status(400).json({ message: 'User is not in this room' });
    }
    
    // Remove user from room
    room.occupants = room.occupants.filter(id => id.toString() !== userId);
    room.isAvailable = room.occupants.length < room.capacity;
    await room.save();
    
    // Update user's room reference if exists
    const User = require('../models/User');
    const user = await User.findById(userId);
    if (user && user.room && user.room.toString() === req.params.roomId) {
      user.room = null;
      await user.save();
    }
    
    res.json({ 
      message: 'User removed from room successfully',
      room: {
        _id: room._id,
        number: room.number,
        occupants: room.occupants.length,
        isAvailable: room.isAvailable
      }
    });
  } catch (error) {
    console.error('Remove user error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
