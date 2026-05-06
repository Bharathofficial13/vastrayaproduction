# Quick Setup Guide - MongoDB & Testing

## ✅ Current Status
- ✓ Backend server running on `http://localhost:5000`
- ✓ Frontend running on `http://localhost:8081`
- ⏳ MongoDB needs to be started (optional for testing)

---

## 🚀 MongoDB Setup (Choose One)

### Option 1: Local MongoDB (Recommended for Development)

#### Windows

1. **Download MongoDB Community**
   - Visit: https://www.mongodb.com/try/download/community
   - Choose Windows, then download MSI installer

2. **Install MongoDB**
   - Run the installer
   - Choose "Custom" installation
   - Check "MongoDB Compass" (optional UI)
   - Install as Windows Service (recommended)

3. **Start MongoDB Service**
   ```powershell
   # If installed as service, it auto-starts
   # Or manually start:
   mongod
   ```

4. **Verify Connection**
   - MongoDB will run on `mongodb://localhost:27017`
   - .env file is already configured: `MONGO_URI=mongodb://localhost:27017/boutique-bloom`

#### macOS/Linux

```bash
# Using Homebrew (macOS)
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community

# Using apt (Ubuntu/Debian)
sudo apt-get install -y mongodb
sudo systemctl start mongodb
```

---

### Option 2: MongoDB Atlas (Cloud - No Installation Needed)

1. **Sign up at**: https://www.mongodb.com/cloud/atlas
2. **Create a free cluster**
3. **Get connection string** (looks like: `mongodb+srv://user:password@cluster.mongodb.net/boutique-bloom`)
4. **Update .env file**:
   ```
   MONGO_URI=mongodb+srv://user:password@cluster.mongodb.net/boutique-bloom
   ```
5. **Restart backend**: Ctrl+C, then run `node server.js`

---

## 🧪 Testing Without MongoDB (For Quick Testing)

The backend now runs **WITHOUT MongoDB** using in-memory storage. This is perfect for quick testing!

**Limitation**: Data won't persist after restart

---

## 🔧 How to Test the System

### 1. Verify Backend Connection
```bash
# In PowerShell/Terminal
curl http://localhost:5000/api/health
# Expected response: {"status":"ok","message":"Backend server is running"}
```

### 2. Test Admin Panel
1. Open browser: `http://localhost:8081/admin`
2. Password: `vastradhya2026`
3. Click "Add Product"
4. Fill form and upload an image
5. Click "Add Product" button

### 3. Test Bestsellers
1. Go to homepage: `http://localhost:8081`
2. On "Best Sellers" section, click ❤️ on any product 6+ times
3. Product like count increases
4. If likes > 5, "Best Seller" badge appears
5. Product appears in top bestsellers

### 4. Test All Products Page
1. Click "View All" on Best Sellers
2. Or navigate to "All Products"
3. Filter by category
4. Like products
5. See like counts and bestseller badges update

### 5. View Admin Products
1. Admin Panel → Products section
2. Shows all products with like counts
3. Can edit/delete products

---

## 📊 Current Data Storage

**Without MongoDB**: In-memory (resets on server restart)
**With MongoDB**: Persistent database

To switch from in-memory to MongoDB:
1. Start MongoDB locally or get Atlas connection string
2. Update `.env` file with `MONGO_URI`
3. Restart backend server

---

## 🐛 Troubleshooting

### Backend not responding
- Check if running: Open `http://localhost:5000/api/health`
- If not, restart: `node server.js`

### Frontend not connecting to backend
- Verify backend is running on port 5000
- Check browser console (F12) for CORS errors
- Both should be running on `localhost`

### Products not saving
- If MongoDB not connected, products exist only until server restart
- To persist: Set up MongoDB (see above options)

### Port already in use
**Backend Port 5000 already in use**:
```powershell
# Find process using port 5000
netstat -ano | findstr :5000
# Kill it (replace PID with actual number)
taskkill /PID [PID] /F
# Or change PORT in backend/.env
```

**Frontend Port 8081 already in use**:
- Vite will auto-try next port (8082, 8083, etc.)
- Check terminal for actual URL

---

## ✨ Feature Checklist

- [x] Backend API running
- [x] Frontend UI running
- [x] Admin Panel authentication
- [x] Product creation
- [x] Like/Unlike system
- [x] Bestsellers auto-calculation (likes > 5)
- [x] Category management
- [ ] MongoDB persistence (optional - in-memory works for testing)
- [ ] Image storage (works with base64 for now)

---

## 📝 Next Steps After Testing

1. **Start MongoDB** to enable data persistence
2. **Test full CRUD** (Create, Read, Update, Delete)
3. **Add more products** and test likes system
4. **Verify bestsellers** change dynamically
5. Configure **S3 for production** image uploads (optional)

