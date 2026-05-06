# Boutique Bloom - Frontend & Backend Integration Guide

## ✅ Completed Integration

### Backend Setup (Node.js + Express + MongoDB)

#### 1. **Product Model** (`backend/models/Product.js`)
- `name`: Product name (required)
- `description`: Product description
- `basePrice`: Base price (required)
- `category`: Product category
- `images`: Array of S3 URLs
- `likes`: Like count (default: 0) - **Used to calculate bestsellers**
- `isNewArrival`: Boolean flag for new arrivals
- `isBestSellerCalculated`: Virtual property (true if likes > 5)
- `createdAt`: Timestamp

#### 2. **API Routes**

**Admin Routes** (`/api/admin`)
- `POST /products` - Create new product with S3 image upload
- `PUT /products/:id` - Update product
- `DELETE /products/:id` - Delete product
- `GET /products` - Get all products (admin view)

**Product Routes** (`/api/products`)
- `GET /` - Get all products
- `GET /bestsellers` - Get bestsellers (sorted by likes, top 10)
- `GET /new-arrivals` - Get new arrivals
- `GET /category/:category` - Get products by category
- `GET /:id` - Get single product
- `POST /:id/like` - Increment likes ❤️
- `POST /:id/unlike` - Decrement likes

### Frontend Integration

#### 1. **API Service** (`frontend/src/services/api.ts`)
- Centralized axios instance pointing to `http://localhost:5000/api`
- Methods for all backend operations
- Proper content-type headers for file uploads

#### 2. **Components Updated**

**BestSellers Component** (`frontend/src/components/BestSellers.tsx`)
- Fetches bestsellers from `/api/products/bestsellers`
- Like/unlike functionality with visual feedback
- Displays like count
- Tracks liked products per session

**AllProducts Component** (`frontend/src/pages/AllProducts.tsx`)
- Fetches products by category
- Like functionality
- Shows bestsellers badge (auto-calculated: likes > 5)
- Shows new arrivals badge
- Like count display
- Supports grid/list view switching

**Admin Panel** (`frontend/src/pages/Admin.tsx`)
- Creates products via API
- Updates products via API
- Deletes products via API
- Displays like count for each product
- Fetches all products on mount
- Supports category management

---

## 🚀 How Bestsellers Are Calculated

**Bestsellers are automatically determined by LIKES:**
1. When a user clicks the ❤️ heart button, likes increment
2. Products with **> 5 likes** are marked as bestsellers
3. `/api/products/bestsellers` returns top 10 products sorted by likes
4. The "Best Seller" badge automatically appears on products with > 5 likes

---

## ⚙️ Setup Instructions

### Prerequisites
- Node.js installed
- MongoDB running locally or connection string
- AWS S3 bucket (optional, for image uploads)

### Backend Setup

1. **Install dependencies**
```bash
cd backend
npm install
```

2. **Configure environment variables** (`.env`)
```
MONGO_URI=mongodb://localhost:27017/boutique-bloom
PORT=5000
AWS_REGION=us-east-1
S3_BUCKET=boutique-bloom
```

3. **Start MongoDB**
```bash
mongod
```

4. **Start backend server**
```bash
node server.js
# Server runs on http://localhost:5000
```

### Frontend Setup

1. **Install dependencies**
```bash
cd frontend
bun install  # or npm install
```

2. **Start development server**
```bash
bun run dev  # or npm run dev
# Frontend runs on http://localhost:5173 (or next available port)
```

---

## 📋 Admin Panel Features

### Login
- Password: `vastradhya2026`

### Features Available
1. **Hero Slides Manager**
   - Add/Edit/Delete hero slides
   - Upload model images
   - Manage offers and descriptions

2. **Category Management**
   - Add new categories
   - Delete categories
   - Persisted in localStorage

3. **Product Management**
   - Add products with images
   - Edit existing products
   - Delete products
   - Mark as "New Arrival"
   - View like counts per product

---

## 🧪 Testing Functionality

### Test Bestsellers Feature
1. Go to Admin Panel (password: `vastradhya2026`)
2. Add a new product with name and price
3. Go to homepage
4. Click ❤️ heart icon on products (6+ times) to make them bestsellers
5. Check "Best Sellers" section - products with > 5 likes appear
6. Go to "All Products" page - bestsellers badge appears

### Test Like Functionality
1. On "All Products" page, click ❤️ on any product
2. Like count increments
3. Heart fills with red
4. If like count reaches > 5, "Best Seller" badge appears
5. Bestsellers section updates automatically

### Test Admin CRUD Operations
1. Add Product - Fill form and submit, check if it appears
2. Edit Product - Click edit, modify data, verify changes
3. Delete Product - Click delete, confirm removal
4. Verify products persist on page reload

---

## 🔧 API Examples

### Create Product
```bash
curl -X POST http://localhost:5000/api/admin/products \
  -F "name=Silk Saree" \
  -F "basePrice=150" \
  -F "category=Sarees" \
  -F "description=Beautiful silk saree" \
  -F "isNewArrival=true" \
  -F "images=@/path/to/image.jpg"
```

### Like a Product
```bash
curl -X POST http://localhost:5000/api/products/[ID]/like
```

### Get Bestsellers
```bash
curl http://localhost:5000/api/products/bestsellers
```

### Get Products by Category
```bash
curl http://localhost:5000/api/products/category/Sarees
```

---

## ✨ Key Features Summary

✅ **Dynamic Bestsellers** - Based on real likes
✅ **Like Tracking** - Per product, persists in database
✅ **Admin Panel** - Full CRUD operations
✅ **Image Upload** - S3 integration ready
✅ **Category Management** - Add/remove categories
✅ **New Arrivals** - Filter by isNewArrival flag
✅ **Real-time Updates** - Products update after likes
✅ **Responsive Design** - Works on all devices

---

## 🐛 Troubleshooting

### Backend not connecting
- Ensure MongoDB is running: `mongod`
- Check MONGO_URI in `.env`
- Verify port 5000 is available

### Images not uploading
- AWS S3 credentials not set (optional for testing, still works without)
- Check S3_BUCKET name in `.env`

### Products not showing
- Ensure backend is running on port 5000
- Check browser console for CORS errors
- Verify MongoDB connection

### Likes not persisting
- Check MongoDB connection
- Verify product ID format matches backend responses
- Check if likes increment in admin panel

---

## 📁 Project Structure

```
boutique-bloom/
├── backend/
│   ├── models/
│   │   └── Product.js
│   ├── routes/
│   │   ├── admin.js
│   │   └── products.js
│   ├── server.js
│   ├── package.json
│   └── .env
│
└── frontend/
    ├── src/
    │   ├── components/
    │   │   └── BestSellers.tsx
    │   ├── pages/
    │   │   ├── Admin.tsx
    │   │   └── AllProducts.tsx
    │   └── services/
    │       └── api.ts
    └── package.json
```

---

## 🎯 Next Steps

1. Test all functionality in both admin panel and frontend
2. Configure S3 bucket for production image uploads
3. Add user authentication for admin panel
4. Add tracking for user-specific likes (per user)
5. Add product reviews/ratings system
