const express = require('express');
const router  = express.Router();
const Product = require('../models/Product');

// GET /api/products
router.get('/', async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/products/bestsellers
// Returns: manual isBestSeller=true  OR  likes >= threshold, sorted by likes desc
// Falls back to all products (sorted by likes) if none qualify
router.get('/bestsellers', async (req, res) => {
  try {
    const threshold = parseInt(process.env.BESTSELLER_LIKES_THRESHOLD) || 5;

    let products = await Product.find({
      $or: [{ isBestSeller: true }, { likes: { $gte: threshold } }],
    }).sort({ likes: -1 }).limit(10);

    // Fallback: show top-liked products even if below threshold
    if (products.length === 0) {
      products = await Product.find().sort({ likes: -1 }).limit(10);
    }

    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/products/new-arrivals
router.get('/new-arrivals', async (req, res) => {
  try {
    const products = await Product.find({ isNewArrival: true })
      .sort({ createdAt: -1 })
      .limit(10);
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/products/category/:category
router.get('/category/:category', async (req, res) => {
  try {
    const products = await Product.find({ category: req.params.category })
      .sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/products/:id
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/products/:id/like  (increment)
router.post('/:id/like', async (req, res) => {
  try {
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $inc: { likes: 1 } },
      { new: true }
    );
    if (!product) return res.status(404).json({ error: 'Product not found' });

    // Auto-promote to bestseller when threshold reached
    const threshold = parseInt(process.env.BESTSELLER_LIKES_THRESHOLD) || 5;
    if (!product.isBestSeller && product.likes >= threshold) {
      product.isBestSeller = true;
      await product.save();
    }

    res.json({ success: true, likes: product.likes, product });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/products/:id/unlike  (decrement, min 0)
router.post('/:id/unlike', async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    if (product.likes > 0) product.likes -= 1;

    // Demote from auto-bestseller if below threshold (only if not manually set)
    const threshold = parseInt(process.env.BESTSELLER_LIKES_THRESHOLD) || 5;
    if (product.isBestSeller && product.likes < threshold) {
      // Only remove if it was auto-promoted (i.e. not explicitly set by admin)
      // We keep it simple: auto-demote always. Admin can re-toggle manually.
      product.isBestSeller = false;
    }

    await product.save();
    res.json({ success: true, likes: product.likes, product });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;