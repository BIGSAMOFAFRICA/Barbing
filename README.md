# Smart Barber Booking App

A full-stack web application for barber booking with React frontend and Node.js backend. The app supports two user types: Clients and Barbers, with features like service booking, profile management, location mapping, and WhatsApp integration.

## Features

### For Clients
- **Role Selection**: Choose between Client and Barber roles
- **Account Creation**: Register with profile picture upload via Cloudinary
- **Service Browsing**: View available services (Haircut, Beard Trim, Home Service)
- **Booking System**: Select date, time, and enter Nigeria street address
- **Location Mapping**: See address displayed as marker on interactive map
- **Booking Management**: View booking history and status
- **WhatsApp Integration**: Automatic confirmation sent to barber

### For Barbers
- **Admin Dashboard**: Comprehensive booking management interface
- **Booking Table**: View all bookings with client profile pictures
- **Status Management**: Toggle booking status (Pending/Confirmed/Completed/Cancelled)
- **Location Viewing**: Interactive maps for home service locations
- **Analytics**: Summary panel with total bookings and earnings
- **Client Information**: Access to client details and contact information

### Technical Features
- **Modern UI**: Dark theme with gold accents, responsive design
- **Smooth Animations**: Framer Motion animations and hover effects
- **Mobile-First**: Optimized for mobile devices
- **Real-time Updates**: Live status updates and notifications
- **Secure Authentication**: JWT-based authentication system
- **Image Upload**: Cloudinary integration for profile pictures
- **Interactive Maps**: Leaflet maps for location visualization

## Technology Stack

### Frontend
- **React 18**: Modern React with hooks and Vite for fast development
- **Vite**: Lightning-fast build tool and dev server
- **Tailwind CSS**: Utility-first CSS framework
- **Framer Motion**: Smooth animations and transitions
- **React Router**: Client-side routing
- **Axios**: HTTP client for API calls
- **React Hot Toast**: Beautiful notifications
- **React Leaflet**: Interactive maps
- **Date-fns**: Date manipulation utilities

### Backend
- **Node.js**: JavaScript runtime
- **Express.js**: Web application framework
- **MongoDB**: NoSQL database with Mongoose ODM
- **JWT**: JSON Web Tokens for authentication
- **Bcrypt**: Password hashing
- **Cloudinary**: Image upload and management
- **Multer**: File upload middleware
- **CORS**: Cross-origin resource sharing

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- Cloudinary account (optional, mock upload available)

### 1. Clone and Install Dependencies

```bash
# Install root dependencies
npm install

# Install server dependencies
npm run install-server

# Install client dependencies
npm run install-client
```

### 2. Environment Configuration

Create `server/.env` file:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/barber-booking
JWT_SECRET=your_jwt_secret_key_here
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret
WHATSAPP_API_URL=https://api.whatsapp.com/send
```

### 3. Database Setup

Start MongoDB and the server will automatically connect. The app includes seed data for services.

### 4. Run the Application

```bash
# Run both frontend and backend concurrently
npm run dev

# Or run separately:
npm run server  # Backend only (port 5000)
npm run client  # Frontend only (port 3000)
```

### 5. Seed Services Data

Visit `http://localhost:5000/api/services/seed` to populate the database with default services.

## Usage Guide

### Getting Started
1. Visit `http://localhost:3000`
2. Choose your role (Client or Barber)
3. Create an account with profile picture
4. Complete your profile information

### For Clients
1. Browse available services on the dashboard
2. Click "Book Appointment" to start booking
3. Select service, date, and time
4. Enter your Nigeria street address
5. View location on map preview
6. Submit booking (WhatsApp notification sent to barber)
7. Track booking status on dashboard

### For Barbers
1. Access admin dashboard after login
2. View all bookings in the table format
3. See client profile pictures and information
4. Update booking status using dropdown
5. View home service locations on interactive maps
6. Monitor earnings and booking statistics

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/profile` - Update profile

### Bookings
- `POST /api/bookings` - Create booking
- `GET /api/bookings/client` - Get client bookings
- `GET /api/bookings/barber` - Get barber bookings
- `PUT /api/bookings/:id/status` - Update booking status
- `GET /api/bookings/stats` - Get barber statistics

### Services
- `GET /api/services` - Get all services
- `POST /api/services/seed` - Seed default services

### Upload
- `POST /api/upload/profile-picture` - Upload to Cloudinary
- `POST /api/upload/profile-picture-mock` - Mock upload for development

## Default Services

1. **Premium Haircut** - ₦3,500 (45 minutes)
   - Consultation & styling advice
   - Precision cut & styling
   - Hot towel finish
   - Hair wash included

2. **Beard Trim & Shape** - ₦2,500 (30 minutes)
   - Beard shaping & trimming
   - Mustache grooming
   - Beard oil application
   - Face cleansing

3. **Home Service** - ₦6,000 (60 minutes)
   - Service at your location
   - Full haircut service
   - Professional equipment
   - Travel included

## Customization

### Adding New Services
1. Use the `/api/services/seed` endpoint or add directly to MongoDB
2. Include: name, description, price, duration, icon, features

### Styling Customization
- Modify Tailwind config in `client/public/index.html`
- Update color scheme in the config object
- Customize animations and transitions

### Map Configuration
- Default location set to Lagos, Nigeria (6.5244, 3.3792)
- Modify coordinates in `MapComponent.js`
- Integrate with Google Maps API for real geocoding

## Deployment

### Frontend (Netlify/Vercel)
1. Build the client: `cd client && npm run build`
2. Deploy the `dist` folder

### Backend (Heroku/Railway)
1. Set environment variables
2. Deploy the `server` folder
3. Update client API base URL

### Database (MongoDB Atlas)
1. Create MongoDB Atlas cluster
2. Update `MONGODB_URI` in environment variables
3. Whitelist deployment server IP

## Security Features

- Password hashing with bcrypt
- JWT token authentication
- Input validation and sanitization
- CORS configuration
- File upload restrictions
- Environment variable protection

## Performance Optimizations

- Image optimization via Cloudinary
- Lazy loading for maps
- Efficient database queries with indexes
- Responsive image loading
- Minimal bundle size with code splitting

## Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge
- Mobile browsers (iOS Safari, Chrome Mobile)

## Contributing

1. Fork the repository
2. Create feature branch
3. Make changes with proper testing
4. Submit pull request with detailed description

## License

MIT License - see LICENSE file for details

## Support

For issues and questions:
- Create GitHub issue
- Check documentation
- Review API endpoints
- Test with provided sample data