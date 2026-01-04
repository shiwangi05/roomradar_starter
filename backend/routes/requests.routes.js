const router = require('express').Router();
const RoomRequest = require('../models/RoomRequest');
const Room = require('../models/Room');
const User = require('../models/User');
const mongoose = require('mongoose');
const auth = require('../middlewares/auth.middleware');

// create request (student)
router.post('/', auth, async (req, res) => {
  try {
    const { toRoom, requestedRoom, reason, type, currentRoom } = req.body;
    
    // Handle both frontend formats - use requestedRoom if toRoom is not provided
    const destinationRoomId = toRoom || requestedRoom;
    
    const user = await User.findById(req.user.id);
    if(!user) return res.status(400).json({ message: 'User not found' });
    
    // Check if user already has a pending request
    const existingRequest = await RoomRequest.findOne({
      user: user._id,
      status: 'pending'
    });
    if(existingRequest) {
      return res.status(400).json({ message: 'You already have a pending request' });
    }
    
    // For room change requests, check if destination room exists
    if (type === 'room-change') {
      if (!destinationRoomId) {
        return res.status(400).json({ message: 'Destination room is required for room change requests' });
      }
      
      const destinationRoom = await Room.findById(destinationRoomId);
      if(!destinationRoom) {
        return res.status(400).json({ message: 'Destination room not found' });
      }
      
      // Check if user is trying to request the same room they're in
      const userCurrentRoom = currentRoom || user.room;
      if(userCurrentRoom && userCurrentRoom.toString() === destinationRoomId) {
        return res.status(400).json({ message: 'You are already in this room' });
      }
    }
    
    // Get user's current room from occupants if not in user model
    let fromRoom = currentRoom || user.room;
    if (!fromRoom) {
      const currentRoomDoc = await Room.findOne({ occupants: user._id });
      fromRoom = currentRoomDoc?._id;
    }
    
    const request = await RoomRequest.create({ 
      user: user._id, 
      fromRoom, 
      toRoom: type === 'room-change' ? destinationRoomId : null, 
      reason: reason || 'No reason provided',
      type: type || 'room-change'
    });
    
    // Populate the request for response
    await request.populate([
      { path: 'user', select: 'name email' },
      { path: 'fromRoom', select: 'number building' },
      { path: 'toRoom', select: 'number building' }
    ]);
    
    return res.json(request);
  } catch (err) { 
    console.error('Create request error:', err.message);
    return res.status(500).json({ error: err.message }); 
  }
});

// list requests - admin sees all, students see their own
router.get('/', auth, async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === 'student') {
      filter.user = req.user.id;
    } else if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' });
    }
    
    const list = await RoomRequest.find(filter)
      .populate('user', 'name email')
      .populate('toRoom', 'number building floor type')
      .populate('fromRoom', 'number building floor type')
      .sort({ createdAt: -1 });
    
    // Transform data to match frontend expectations
    const transformedRequests = list.map(request => ({
      _id: request._id,
      type: request.type || 'room-change',
      reason: request.reason,
      status: request.status,
      student: request.user,
      currentRoom: request.fromRoom ? {
        roomNumber: request.fromRoom.number,
        type: request.fromRoom.type
      } : null,
      requestedRoom: request.toRoom ? {
        roomNumber: request.toRoom.number,
        type: request.toRoom.type
      } : null,
      adminResponse: request.adminComment,
      createdAt: request.createdAt,
      updatedAt: request.updatedAt
    }));
    
    res.json(transformedRequests);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// admin approve
router.put('/:id/approve', auth, async (req, res) => {
  if(req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  
  try {
    const reqObj = await RoomRequest.findById(req.params.id);
    if(!reqObj || reqObj.status !== 'pending') {
      return res.status(400).json({ error: 'Request not found or not pending' });
    }
    
    const user = await User.findById(reqObj.user);
    if(!user) return res.status(400).json({ error: 'User not found' });
    
    const to = await Room.findById(reqObj.toRoom);
    if(!to) return res.status(400).json({ error: 'Destination room not found' });
    
    // Check capacity
    if(to.occupants.length >= to.capacity) {
      return res.status(400).json({ error: 'Destination room is full' });
    }
    
    // Check if user is already in destination room
    if(user.room && user.room.toString() === to._id.toString()) {
      return res.status(400).json({ error: 'User is already in the requested room' });
    }

    // Remove from current room if exists
    if(user.room) {
      const currentRoom = await Room.findById(user.room);
      if(currentRoom) {
        currentRoom.occupants = currentRoom.occupants.filter(
          occupant => occupant.toString() !== user._id.toString()
        );
        currentRoom.isAvailable = currentRoom.occupants.length < currentRoom.capacity;
        await currentRoom.save();
      }
    }
    
    // Add to new room (check if not already there)
    const isAlreadyInRoom = to.occupants.some(occupant => 
      occupant.toString() === user._id.toString()
    );
    
    if(!isAlreadyInRoom) {
      to.occupants.push(user._id);
    }
    to.isAvailable = to.occupants.length < to.capacity;
    await to.save();

    // Update user's room
    user.room = to._id;
    await user.save();

    // Update request status
    reqObj.status = 'approved';
    await reqObj.save();

    res.json({ 
      message: 'Request approved successfully', 
      request: reqObj 
    });
  } catch (err) {
    console.error('Approval error:', err);
    res.status(500).json({ error: err.message });
  }
});

// admin decline
router.put('/:id/decline', auth, async (req, res) => {
  if(req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' });
  try {
    const reqObj = await RoomRequest.findById(req.params.id);
    if(!reqObj) return res.status(404).json({ message: 'Request not found' });
    if(reqObj.status !== 'pending') {
      return res.status(400).json({ message: 'Request is not pending' });
    }
    
    reqObj.status = 'declined';
    reqObj.adminComment = req.body.adminComment || '';
    await reqObj.save();
    
    res.json({ 
      message: 'Request declined successfully', 
      request: reqObj 
    });
  } catch (error) {
    console.error('Decline error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

// get my requests (student)
router.get('/my', auth, async (req, res) => {
  try {
    const requests = await RoomRequest.find({ user: req.user.id })
      .populate([
        { path: 'user', select: 'name email' },
        { path: 'fromRoom', select: 'number building type' },
        { path: 'toRoom', select: 'number building type' }
      ])
      .sort({ createdAt: -1 });
    
    // Transform data to match frontend expectations
    const transformedRequests = requests.map(request => ({
      _id: request._id,
      type: request.type || 'room-change',
      reason: request.reason,
      status: request.status,
      student: request.user,
      currentRoom: request.fromRoom ? {
        roomNumber: request.fromRoom.number,
        type: request.fromRoom.type
      } : null,
      requestedRoom: request.toRoom ? {
        roomNumber: request.toRoom.number,
        type: request.toRoom.type
      } : null,
      adminResponse: request.adminComment,
      createdAt: request.createdAt,
      updatedAt: request.updatedAt
    }));
    
    res.json(transformedRequests);
  } catch (error) {
    console.error('Get my requests error:', error);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
