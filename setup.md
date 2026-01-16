# Smart Barber Booking App - Quick Setup Guide

## Prerequisites
- Node.js (v16+)
- MongoDB (local or cloud)
- Git

## Quick Start (5 minutes)

### 1. Install Dependencies
```bash
npm install
npm run install-all
```

### 2. Environment Setup
Create `server/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/barber-booking
JWT_SECRET=barber_secret_2024
CLOUDINARY_CLOUD_NAME=demo
CLOUDINARY_API_KEY=demo
CLOUDINARY_API_SECRET=demo
```

### 3. Start MongoDB
```bash
# If using local MongoDB
mongod

# Or use MongoDB Atlas (cloud)
# Update MONGODB_URI with your connection string
```

### 4. Run Application
```bash
npm run dev
```

This will start:
- Backend server on http://localhost:5000
- Vite dev server on http://localhost:3000

### 5. Seed Data
Visit: `http://localhost:5000/api/services/seed`

### 6. Test the App
1. Go to `http://localhost:3000`
2. Choose "Client" or "Barber"
3. Create account with any email/password
4. Upload profile picture (mock upload works)
5. Start booking!

## Test Accounts

Create these accounts for testing:

**Client Account:**
- Email: client@test.com
- Password: 123456
- Role: Client

**Barber Account:**
- Email: barber@test.com
- Password: 123456
- Role: Barber

## Default Services Available

1. **Premium Haircut** - ₦3,500 (45 min)
2. **Beard Trim & Shape** - ₦2,500 (30 min)
3. **Home Service** - ₦6,000 (60 min)

## Key URLs

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **Seed Services**: http://localhost:5000/api/services/seed

## Troubleshooting

### MongoDB Connection Issues
```bash
# Check if MongoDB is running
ps aux | grep mongod

# Start MongoDB service
brew services start mongodb-community  # macOS
sudo systemctl start mongod            # Linux
```

### Port Already in Use
```bash
# Kill process on port 3000 or 5000
lsof -ti:3000 | xargs kill -9
lsof -ti:5000 | xargs kill -9
```

### Dependencies Issues
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
rm -rf client/node_modules client/package-lock.json
rm -rf server/node_modules server/package-lock.json
npm run install-all
```

## Production Deployment

### Environment Variables for Production
```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/barber-booking
JWT_SECRET=your_super_secure_jwt_secret
CLOUDINARY_CLOUD_NAME=your_cloudinary_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### Build for Production
```bash
cd client
npm run build
# Output will be in client/dist/

# Preview production build locally
npm run preview
```

## Features to Test

### Client Flow
1. ✅ Role selection
2. ✅ Account registration with profile picture
3. ✅ Service browsing
4. ✅ Booking form with address and map
5. ✅ Booking confirmation
6. ✅ Dashboard with booking history

### Barber Flow
1. ✅ Barber dashboard
2. ✅ Booking management table
3. ✅ Status updates
4. ✅ Client profile pictures
5. ✅ Map views for home services
6. ✅ Earnings and statistics

### Technical Features
1. ✅ Responsive design
2. ✅ Smooth animations
3. ✅ Interactive maps
4. ✅ Image upload (mock)
5. ✅ WhatsApp integration (mock)
6. ✅ Real-time updates

## Next Steps

1. **Customize Services**: Modify services in the database
2. **Add Real Cloudinary**: Set up actual Cloudinary account
3. **WhatsApp Integration**: Implement real WhatsApp Business API
4. **Payment Integration**: Add payment processing
5. **Email Notifications**: Set up email confirmations
6. **Advanced Maps**: Integrate Google Maps API

## Support

If you encounter issues:
1. Check the console for errors
2. Verify MongoDB is running
3. Ensure all dependencies are installed
4. Check port availability
5. Review environment variables

The app is designed to work out of the box with minimal setup!