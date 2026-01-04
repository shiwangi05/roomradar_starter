const mongoose = require('mongoose');

const RoomSchema = new mongoose.Schema({
  number: { type: String, required: true },
  building: String,
  floor: Number,
  type: String,
  capacity: { type: Number, default: 1 },
  occupants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  isAvailable: { type: Boolean, default: true },
  images: [{ type: String }], // Array of image URLs
  mainImage: { type: String }, // Primary image URL
  description: String,
  amenities: [String] // Room amenities like 'WiFi', 'AC', 'Attached Bathroom', etc.
}, { timestamps: true });

module.exports = mongoose.model('Room', RoomSchema);
