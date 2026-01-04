const mongoose = require('mongoose');

const RoomRequestSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  fromRoom: { type: mongoose.Schema.Types.ObjectId, ref: 'Room' },
  toRoom: { type: mongoose.Schema.Types.ObjectId, ref: 'Room' },
  type: { type: String, enum: ['room-change', 'maintenance', 'complaint'], default: 'room-change' },
  reason: String,
  status: { type: String, enum:['pending','approved','rejected','declined'], default: 'pending' },
  adminComment: String
}, { timestamps: true });

module.exports = mongoose.model('RoomRequest', RoomRequestSchema);
