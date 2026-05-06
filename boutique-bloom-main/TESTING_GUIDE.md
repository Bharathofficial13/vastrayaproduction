# MongoDB Atlas Connected - Testing Guide

## ✅ Current Status

✓ **MongoDB Atlas Connection**: ACTIVE  
✓ **Backend Server**: Running on port 5000  
✓ **Frontend Server**: Running on port 8081  
✓ **Collections**: Will auto-create when you add first product  

---

## 🚀 How to Add Your First Product

### Step 1: Open Admin Panel
1. Go to: **http://localhost:8081/admin**
2. Enter password: **`vastradhya2026`**
3. Click **"Add Product"** button

### Step 2: Fill the Product Form

**Required Fields:**
- **Product Name** - e.g., "Cotton Saree"
- **Base Price** - e.g., "150"
- **Category** - Select from dropdown or add new
- **Description** - Product description

**Optional:**
- **Images** - Upload product images
- **New Arrival** - Check if it's new

### Step 3: Submit

1. Click **"Add Product"** button
2. Wait for "Product created successfully!" message
3. New product appears in admin products list

---

## 🧪 Testing Step-by-Step

### Test 1: Create a Product
```
Admin Panel → Add Product → Fill form → Click "Add Product"
✓ Expected: "Product created successfully!" toast message
✓ Product appears in list below
```

### Test 2: Check Product in Database (Optional)
1. MongoDB Atlas Dashboard: https://cloud.mongodb.com
2. Collections → browse_collections → Products
3. Should see your product there

### Test 3: Like a Product
```
Home → Best Sellers (or All Products)
Click ❤️ heart icon 6+ times
✓ Expected: Like count increases
✓ After 5+ likes: "Best Seller" badge appears
```

### Test 4: Verify Bestsellers
```
Home → Best Sellers section
✓ Expected: Products with > 5 likes appear here
✓ "Best Seller" badge visible
```

---

## ❓ Troubleshooting

### Issue: "Failed to load resource: 500 error"

**Solution:**
1. Check browser console (F12 → Console tab)
2. Look for the actual error message
3. Common causes:
   - **Missing required fields** (Name, Price, Category)
   - **Empty form submission**
   - **Network timeout**

**Fix:**
- Ensure all required fields are filled
- Try adding product with minimal info (Name + Price only)

### Issue: "Database not connected"

**Solution:**
- Backend will auto-connect to MongoDB Atlas
- Wait 5-10 seconds after starting backend
- Check: http://localhost:5000/api/health
  - If `mongoConnected: true` → database is connected ✓

### Issue: Products not saving

**Solution 1: Check MongoDB Connection**
```powershell
# In backend terminal, look for:
✓ MongoDB Connected Successfully
# If you see this, database is working
```

**Solution 2: Try Again**
- MongoDB Atlas sometimes has slight delays
- Click "Add Product" again
- If still failing, check network tab in browser (F12)

**Solution 3: Check Admin Form**
- Make sure you're in the admin panel
- Logged in with correct password
- All required fields filled

---

## 📋 MongoDB Collections Auto-Created

When you submit your first product, these happen automatically:

1. **Database**: `boutique-bloom` (created)
2. **Collection**: `products` (created)
3. **Document**: Your product (inserted)

No manual setup needed! 🎉

---

## 🔍 How Collections Work in MongoDB

**Before adding first product:**
```
Database: boutique-bloom (exists but empty)
```

**After adding first product:**
```
Database: boutique-bloom
└─ Collection: products
   └─ Document 1: {name, price, likes, ...}
   └─ Document 2: {name, price, likes, ...}
   └─ ... more documents
```

---

## 🎯 Full Testing Checklist

- [ ] Backend running on port 5000
- [ ] Frontend running on port 8081
- [ ] Admin panel loads (password works)
- [ ] Can add product with name + price
- [ ] Product appears in admin list
- [ ] Can see product on homepage
- [ ] Can like product (❤️ icon)
- [ ] Like count increases
- [ ] After 6+ likes: "Best Seller" badge appears
- [ ] Bestsellers section shows product

---

## 📝 Quick Test Product

Try adding this product to test:

```
Name: "Silk Saree"
Price: 250
Category: "Sarees"
Description: "Beautiful traditional silk saree"
```

Then like it 6 times to see it become a bestseller.

---

## 🔧 Advanced: Check API Endpoints

**Test in browser or Postman:**

```
GET http://localhost:5000/api/products
→ Returns all products in database

GET http://localhost:5000/api/products/bestsellers
→ Returns top 10 products by likes

POST http://localhost:5000/api/products/[PRODUCT_ID]/like
→ Increment like count for product
```

---

## ✨ Next Steps After Testing

1. ✓ Add multiple products
2. ✓ Test like system thoroughly
3. ✓ Verify bestsellers calculations
4. ✓ Test category filtering
5. ✓ Test delete/edit operations
6. (Optional) Configure S3 for production uploads

---

## 🆘 Need Help?

If you still get errors:

1. **Check browser console** (F12 → Console)
2. **Check backend terminal** - look for error messages
3. **Verify MongoDB Atlas**:
   - Login to: https://cloud.mongodb.com
   - Check cluster status is "Running"
   - Network access: Check IP whitelist (allow 0.0.0.0/0 for testing)

