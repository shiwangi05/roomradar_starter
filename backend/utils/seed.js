require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Room = require('../models/Room');

async function seed() {
  await mongoose.connect(process.env.MONGO_URI);
  await User.deleteMany({});
  await Room.deleteMany({});

  const adminPass = await bcrypt.hash('admin123', 10);
  const admin = await User.create({ name: 'Admin', email: 'admin@hostel.com', password: adminPass, role: 'admin' });

  // Create sample students
  const studentPass = await bcrypt.hash('student123', 10);
  const student1 = await User.create({ name: 'John Doe', email: 'john@student.com', password: studentPass, role: 'student' });
  const student2 = await User.create({ name: 'Jane Smith', email: 'jane@student.com', password: studentPass, role: 'student' });
  const student3 = await User.create({ name: 'Jack Wilson', email: 'jack@gmail.com', password: studentPass, role: 'student' });

  const rooms = [
    { 
      number: '101', 
      building: 'A', 
      floor: 1, 
      type: 'single', 
      capacity: 1, 
      occupants: [], 
      isAvailable: true,
      mainImage: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=400&h=300&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=300&fit=crop'
      ],
      description: 'Cozy single room with modern amenities and great natural light.',
      amenities: ['WiFi', 'Study Desk', 'Wardrobe', 'Window View']
    },
    { 
      number: '102', 
      building: 'A', 
      floor: 1, 
      type: 'double', 
      capacity: 2, 
      occupants: [], 
      isAvailable: true,
      mainImage: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=300&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=400&h=300&fit=crop'
      ],
      description: 'Spacious double room perfect for sharing with a roommate.',
      amenities: ['WiFi', 'Two Study Desks', 'Two Wardrobes', 'AC', 'Balcony']
    },
    { 
      number: '201', 
      building: 'B', 
      floor: 2, 
      type: 'single', 
      capacity: 1, 
      occupants: [], 
      isAvailable: true,
      mainImage: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=400&h=300&fit=crop',
      images: [
        'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=400&h=300&fit=crop',
        'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=400&h=300&fit=crop'
      ],
      description: 'Premium single room on the second floor with excellent facilities.',
      amenities: ['WiFi', 'AC', 'Study Desk', 'Wardrobe', 'Attached Bathroom', 'City View']
    }
  ];
  await Room.insertMany(rooms);

  console.log('Seed complete');
  process.exit(0);
}

seed();
