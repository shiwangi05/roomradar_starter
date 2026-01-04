# 🏠 RoomRadar - Hostel Room Management System

A comprehensive full-stack MERN (MongoDB, Express.js, React, Node.js) application designed for efficient hostel room management. Features separate admin and student dashboards with real-time room booking, occupancy tracking, and request management system.

## 📸 Screenshots

### Admin Dashboard
![Admin Dashboard](./screenshots/admin-dashboard.png)
*Manage rooms, view occupancy statistics, and handle student requests*

### Student Dashboard
![Student Dashboard](./screenshots/student-dashboard.png)
*Browse and book available rooms, submit maintenance requests*

### Login Page
![Login Page](./screenshots/login.png)
*Secure authentication with role-based access*

---

## ✨ Features

### Admin Dashboard
- **Room Management**: View all rooms with detailed information (building, floor, type, capacity, occupancy status)
- **Occupancy Statistics**: Monitor room availability and occupancy in real-time
- **Add New Rooms**: Create new rooms with amenities, capacity, and building details
- **Remove Users**: Remove students from rooms and update availability status
- **Request Handling**: 
  - View and manage student requests (room changes, maintenance, complaints)
  - Approve or decline requests with one click
  - Track request status and history

### Student Dashboard
- **Browse Rooms**: View available rooms with detailed information
  - Room number, building, floor, and type
  - Amenities (WiFi, AC, Study Desk, etc.)
  - Capacity and current occupancy
- **Book Rooms**: Select and book available rooms
- **Submit Requests**:
  - Room change requests (with destination room selection)
  - Maintenance requests
  - General complaints
- **Track Requests**: View status of submitted requests (pending/approved/declined)

## 🛠️ Technology Stack

### Backend
- **Runtime**: Node.js (v21.7.3+)
- **Framework**: Express.js 4.18.2
- **Database**: MongoDB with Mongoose ODM 7.5.0
- **Authentication**: JWT (jsonwebtoken 9.0.0)
- **Security**: 
  - bcryptjs 2.4.3 for password hashing
  - Helmet.js 6.0.1 for HTTP headers security
  - CORS enabled
- **Validation**: express-validator 6.15.0
- **Logging**: Morgan 1.10.0
- **Environment**: dotenv 16.0.3

### Frontend
- **Library**: React 18.2.0
- **Build Tool**: Vite 5.0.0
- **Routing**: React Router DOM 6.30.2
- **HTTP Client**: Axios 1.13.2
- **UI/UX**: 
  - React Toastify 9.1.3 for notifications
  - Modern, responsive card-based layouts
  - Inline styled components
  - Mobile-friendly design

### Development Tools
- **Hot Reload**: Nodemon 2.0.22 (backend)
- **Fast Refresh**: Vite HMR (frontend)
- **Version Control**: Git

## Project Structure

```
roomradar_starter/
├── backend/
│   ├── config/
│   │   └── db.js                 # MongoDB connection
│   ├── controllers/
│   │   └── auth.controller.js    # Authentication logic
│   ├── middlewares/
│   │   └── auth.middleware.js    # JWT verification
│   ├── models/
│   │   ├── User.js               # User schema (admin/student)
│   │   ├── Room.js               # Room schema
│   │   └── RoomRequest.js        # Request schema
│   ├── routes/
│   │   ├── auth.routes.js        # Login/Register endpoints
│   │   ├── rooms.routes.js       # Room CRUD & booking
│   │   └── requests.routes.js    # Request management
│   ├── utils/
│   │   └── seed.js               # Database seeding script
│   ├── server.js                 # Express app entry point
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── api/
    │   │   └── axios.js          # Axios configuration
    │   ├── pages/
    │   │   ├── Home.jsx          # Landing page
    │   │   ├── Login.jsx         # Login/Register page
    │   │   └── Dashboard.jsx     # Main dashboard (Admin/Student)
    │   └── main.jsx              # React entry point
    ├── index.html
    └── package.json
```

## 🚀 Installation & Setup

### Prerequisites
- **Node.js**: v14.0.0 or higher (v21.7.3 recommended)
- **npm**: v6.0.0 or higher
- **MongoDB**: 
  - Local installation running on port 27017, OR
  - MongoDB Atlas cloud database
- **Git**: For cloning the repository
- **Code Editor**: VS Code recommended

### Step 1: Clone the Repository
```bash
git clone <repository-url>
cd roomradar_starter
```

### Step 2: Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory:

**For Local MongoDB:**
```env
MONGO_URI=mongodb://localhost:27017/roomradar
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
PORT=5000
NODE_ENV=development
```

**For MongoDB Atlas:**
```env
MONGO_URI=mongodb+srv://username:password@cluster0.xxxxx.mongodb.net/roomradar
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
PORT=5000
NODE_ENV=development
```

> ⚠️ **Important**: Replace `your_super_secret_jwt_key_change_this_in_production` with a strong secret key. Never commit `.env` files to version control!

Seed the database with sample data:
```bash
npm run seed
```

Start the backend server:
```bash
npm start
```

Backend will run on `http://localhost:5000`

### Step 3: Frontend Setup
```bash
cd ../frontend
npm install
```

Start the frontend development server:
```bash
npm run dev
```

Frontend will run on `http://localhost:5173`

## 🔐 Default Login Credentials

These accounts are automatically created when you run the seed script:

### Admin Account
- **Email**: `admin@hostel.com`
- **Password**: `admin123`
- **Access**: Full system administration

### Student Accounts
| Name | Email | Password | Status |
|------|-------|----------|--------|
| John Doe | `john@student.com` | `student123` | Active |
| Jane Smith | `jane@student.com` | `student123` | Active |
| Jack Wilson | `jack@gmail.com` | `student123` | Active |

> 📝 **Note**: Change these default credentials in production environments!

## 📡 API Endpoints

Base URL: `http://localhost:5000/api`

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user

### Rooms (Protected)
- `GET /api/rooms` - List all rooms
- `GET /api/rooms?available=true` - List available rooms only
- `POST /api/rooms` - Create new room (Admin only)
- `POST /api/rooms/:roomId/book` - Book a room (Student)
- `POST /api/rooms/:roomId/remove-user` - Remove user from room (Admin only)
- `POST /api/rooms/:roomId/leave` - Leave current room (Student)

### Requests (Protected)
- `POST /api/requests` - Submit new request (Student)
- `GET /api/requests/my` - Get user's own requests (Student)
- `GET /api/requests` - Get all requests (Admin)
- `PUT /api/requests/:id/approve` - Approve request (Admin)
- `PUT /api/requests/:id/decline` - Decline request (Admin)

## 🗄️ Database Schema

### User Model
```javascript
{
  name: String,
  email: String (unique),
  password: String (hashed),
  role: String (admin/student),
  room: ObjectId (reference to Room)
}
```

### Room Model
```javascript
{
  number: String (unique),
  building: String,
  floor: Number,
  type: String (single/double/triple),
  capacity: Number,
  occupants: [ObjectId] (references to Users),
  isAvailable: Boolean,
  amenities: [String],
  mainImage: String,
  images: [String],
  description: String
}
```

### RoomRequest Model
```javascript
{
  user: ObjectId (reference to User),
  fromRoom: ObjectId (reference to Room),
  toRoom: ObjectId (reference to Room, optional),
  type: String (room-change/maintenance/complaint),
  reason: String,
  status: String (pending/approved/declined),
  timestamps: true
}
```

## 📖 Usage Guide

### For Students
1. Login with student credentials
2. Browse available rooms in the "Available Rooms" section
3. Click "Book Room" to reserve an available room
4. Submit requests using the request form:
   - Select request type (Room Change, Maintenance, Complaint)
   - For room changes, select destination room
   - Provide detailed reason
5. Track your requests in the "My Requests" section

### For Admins
1. Login with admin credentials
2. View all rooms with occupancy details
3. Add new rooms using the "Add New Room" button
4. Remove users from occupied rooms using the "Remove User" button
5. Review student requests in the "Student Requests" section
6. Approve or decline requests with action buttons

## 💻 Development

### Backend Development
```bash
cd backend
npm run dev  # Uses nodemon for auto-reload
```

### Frontend Development
```bash
cd frontend
npm run dev  # Vite hot reload enabled
```

### Database Reset
To reset the database with fresh sample data:
```bash
cd backend
npm run seed
```

## 🔒 Security Features

- **Authentication**: JSON Web Token (JWT) based authentication system
- **Password Security**: bcryptjs hashing with salt rounds
- **Route Protection**: Middleware-based route guarding
- **Role-Based Access Control (RBAC)**: Admin and Student roles with different permissions
- **Token Management**: 
  - Secure token storage in localStorage
  - Token expiration and automatic validation
  - Authorization headers on protected endpoints
- **HTTP Security**: Helmet.js for setting security headers
- **CORS Protection**: Configured Cross-Origin Resource Sharing
- **Input Validation**: express-validator for request validation
- **Environment Variables**: Sensitive data stored in .env files

## 🚀 Future Enhancements

### High Priority
- [ ] Email notifications for request status updates
- [ ] Payment gateway integration for room booking fees
- [ ] Advanced search and filtering (by building, floor, amenities)
- [ ] Image upload for room photos
- [ ] Real-time notifications using WebSocket

### Medium Priority
- [ ] Maintenance staff role and assignment system
- [ ] Analytics dashboard with charts and statistics
- [ ] Export reports (PDF/Excel)
- [ ] Room availability calendar view
- [ ] QR code for room identification

### Low Priority
- [ ] Mobile app (React Native)
- [ ] Dark mode theme
- [ ] Multi-language support
- [ ] In-app chat support
- [ ] Integration with hostel mess/cafeteria system
- [ ] Visitor management system

## 🔧 Troubleshooting

### Port Already in Use
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Linux/Mac
lsof -i :5000
kill -9 <PID>
```

### MongoDB Connection Error
- Ensure MongoDB is running: `mongod` or check MongoDB service
- Verify MONGO_URI in `.env` file
- Check MongoDB connection string format

### Frontend API Errors
- Verify backend is running on port 5000
- Check axios base URL in `frontend/src/api/axios.js`
- Clear browser localStorage and refresh
- Check browser console for detailed error messages
- Verify CORS is enabled on backend

### "Cannot GET /" Error
- Make sure you're accessing the frontend at `http://localhost:5173`
- Backend API is at `http://localhost:5000/api`
- Check if both servers are running

### Authentication Issues
- Clear browser localStorage: `localStorage.clear()`
- Check JWT_SECRET is set in backend .env
- Verify token format in Authorization header
- Re-run seed script if admin account is missing

## 🌐 Deployment

### Backend Deployment (Render/Railway/Heroku)

1. Create account on deployment platform
2. Connect your GitHub repository
3. Set environment variables:
   - `MONGO_URI`
   - `JWT_SECRET`
   - `PORT`
   - `NODE_ENV=production`
4. Deploy from main branch

### Frontend Deployment (Vercel/Netlify)

1. Create account on deployment platform
2. Connect your GitHub repository
3. Set build settings:
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`
4. Set environment variable:
   - `VITE_API_URL=https://your-backend-url.com/api`
5. Deploy from main branch

### Environment Variables for Production

Backend `.env`:
```env
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/roomradar
JWT_SECRET=your_very_strong_production_secret_key_min_32_chars
PORT=5000
NODE_ENV=production
```

Frontend (set in deployment platform):
```env
VITE_API_URL=https://your-backend-domain.com/api
```

---

## 📊 Project Statistics

- **Total Files**: 20+
- **Backend Routes**: 3 main route files
- **API Endpoints**: 15+
- **React Components**: 3 main pages
- **Database Models**: 3 schemas
- **Lines of Code**: 2000+ (approx.)

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a new branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

### Coding Standards
- Use ES6+ syntax
- Follow existing code style
- Add comments for complex logic
- Test before submitting PR

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👥 Authors

**Your Name**
- GitHub: [@yourusername](https://github.com/yourusername)
- Email: your.email@example.com

---

## 🙏 Acknowledgments

- Thanks to all contributors who helped with this project
- Inspired by modern hostel management systems
- Built with ❤️ using MERN Stack

---

## 📞 Support

For issues, questions, or suggestions:
- Create an issue in the [GitHub repository](https://github.com/yourusername/roomradar)
- Email: support@roomradar.com
- Documentation: [Wiki](https://github.com/yourusername/roomradar/wiki)

---

## ⭐ Show Your Support

Give a ⭐️ if this project helped you!

---

<div align="center">
  <sub>Built with ❤️ by [Your Name/Team]</sub>
</div>
