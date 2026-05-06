const express  = require('express');
const router   = express.Router();
const path     = require('path');
const multer   = require('multer');
const Product  = require('../models/Product');
const Category = require('../models/Category');
//test
// ── S3 / multer setup ─────────────────────────────────────────────────────────
const s3Ready =
  !!(process.env.AWS_ACCESS_KEY_ID &&
     process.env.AWS_SECRET_ACCESS_KEY &&
     process.env.AWS_REGION &&
     process.env.S3_BUCKET);

let upload;
let s3Client;
let DeleteObjectCommand;

if (s3Ready) {
  try {
    const { S3Client, DeleteObjectCommand: DOC } = require('@aws-sdk/client-s3');
    const multerS3 = require('multer-s3');
    DeleteObjectCommand = DOC;

    s3Client = new S3Client({
      region: process.env.AWS_REGION,
      credentials: {
        accessKeyId:     process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
      },
    });

    upload = multer({
      storage: multerS3({
        s3,
        bucket:      process.env.S3_BUCKET,
        contentType: multerS3.AUTO_CONTENT_TYPE,
        key: (_req, file, cb) => {
          const ext = path.extname(file.originalname).toLowerCase();
          cb(null, `products/${Date.now()}-${Math.random().toString(36).slice(2, 9)}${ext}`);
        },
      }),
      fileFilter: (_req, file, cb) => {
        if (!file.mimetype.startsWith('image/')) return cb(new Error('Only images allowed'));
        cb(null, true);
      },
      limits: { fileSize: 10 * 1024 * 1024 },
    });
    console.log('✓ S3 upload configured');
  } catch (err) {
    console.warn('⚠ S3 init failed – falling back to base64:', err.message);
    upload = multer({ storage: multer.memoryStorage() });
  }
} else {
  console.warn('⚠ AWS credentials not set – base64 mode (dev)');
  upload = multer({ storage: multer.memoryStorage() });
}

// Use upload.any() so we can capture dynamic field names (colorImages_0, colorImages_1 …)
const uploadAny = upload.any();

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Converts a single multer file to { url, key } */
const fileToAsset = (file) => {
  if (file.location) return { url: file.location, key: file.key };
  return {
    url: `data:${file.mimetype};base64,${file.buffer.toString('base64')}`,
    key: null,
  };
};

/** Delete one S3 key silently */
const deleteS3Key = async (key) => {
  if (!s3Client || !key) return;
  try {
    await s3Client.send(new DeleteObjectCommand({ Bucket: process.env.S3_BUCKET, Key: key }));
  } catch (err) {
    console.error('S3 delete error:', err.message);
  }
};

/** Delete all S3 keys in a product (base images + all color images) */
const deleteAllProductKeys = async (product) => {
  for (const key of product.s3Keys || []) await deleteS3Key(key);
  for (const color of product.colors || [])
    for (const key of color.s3Keys || []) await deleteS3Key(key);
};

// ── Auth middleware ───────────────────────────────────────────────────────────
const adminAuth = (req, res, next) => {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) return next();
  if (req.headers['x-admin-password'] !== expected)
    return res.status(401).json({ error: 'Unauthorized' });
  next();
};

// ── Parse color variant data from request ─────────────────────────────────────
/**
 * colorsData: JSON string array
 * [
 *   { name, hex, price, keepImages: ['url1', 'url2'], keepS3Keys: ['key1', 'key2'] }
 * ]
 * colorImages_0, colorImages_1 … : uploaded files for each color
 */
const parseColors = (body, files = []) => {
  let colorsData = [];
  try {
    if (body.colorsData) colorsData = JSON.parse(body.colorsData);
  } catch { colorsData = []; }

  return colorsData.map((c, idx) => {
    const colorFiles = files.filter((f) => f.fieldname === `colorImages_${idx}`);
    const newAssets  = colorFiles.map(fileToAsset);

    return {
      name:   c.name?.trim() || 'Default',
      hex:    c.hex || '#000000',
      price:  c.price != null && c.price !== '' ? parseFloat(c.price) : undefined,
      images: [...(c.keepImages || []), ...newAssets.map((a) => a.url)],
      s3Keys: [...(c.keepS3Keys || []), ...newAssets.map((a) => a.key).filter(Boolean)],
    };
  });
};

// ═══════════════════════════════════════════════════════════════════════════════
//  PRODUCTS
// ═══════════════════════════════════════════════════════════════════════════════

// GET /api/admin/products
router.get('/products', adminAuth, async (req, res) => {
  try {
    const products = await Product.find().sort({ createdAt: -1 });
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/admin/products
router.post('/products', adminAuth, uploadAny, async (req, res) => {
  try {
    const { name, description, basePrice, category, isNewArrival, isBestSeller } = req.body;

    if (!name || !basePrice || !category)
      return res.status(400).json({ error: 'name, basePrice and category are required' });

    // Base images (fieldname = 'images')
    const baseFiles  = (req.files || []).filter((f) => f.fieldname === 'images');
    const baseAssets = baseFiles.map(fileToAsset);

    // Color variants
    const colors = parseColors(req.body, req.files || []);

    const product = await Product.create({
      name:         name.trim(),
      description:  description?.trim() || '',
      basePrice:    parseFloat(basePrice),
      category:     category.trim(),
      images:       baseAssets.map((a) => a.url),
      s3Keys:       baseAssets.map((a) => a.key).filter(Boolean),
      colors,
      isNewArrival: isNewArrival === 'true',
      isBestSeller: isBestSeller === 'true',
    });

    // Upsert category
    await Category.findOneAndUpdate(
      { name: category.trim() },
      { name: category.trim() },
      { upsert: true, new: true }
    );

    res.status(201).json({ success: true, product });
  } catch (err) {
    console.error('Create product error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/admin/products/:id
router.put('/products/:id', adminAuth, uploadAny, async (req, res) => {
  try {
    const {
      name, description, basePrice, category,
      isNewArrival, isBestSeller,
      removeImages, // JSON array of base image URLs to remove
    } = req.body;

    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });

    if (name)                      product.name         = name.trim();
    if (description !== undefined) product.description  = description.trim();
    if (basePrice)                 product.basePrice    = parseFloat(basePrice);
    if (isNewArrival !== undefined) product.isNewArrival = isNewArrival === 'true';
    if (isBestSeller !== undefined) product.isBestSeller = isBestSeller === 'true';

    if (category) {
      product.category = category.trim();
      await Category.findOneAndUpdate({ name: category.trim() }, { name: category.trim() }, { upsert: true });
    }

    // Remove selected base images
    if (removeImages) {
      let toRemove;
      try { toRemove = JSON.parse(removeImages); } catch { toRemove = []; }
      for (const url of toRemove) {
        const idx = product.images.indexOf(url);
        if (idx !== -1) {
          await deleteS3Key(product.s3Keys[idx] || null);
          product.images.splice(idx, 1);
          product.s3Keys.splice(idx, 1);
        }
      }
    }

    // Append new base images
    const newBaseFiles = (req.files || []).filter((f) => f.fieldname === 'images');
    if (newBaseFiles.length) {
      const assets = newBaseFiles.map(fileToAsset);
      product.images = [...product.images, ...assets.map((a) => a.url)];
      product.s3Keys = [...product.s3Keys, ...assets.map((a) => a.key).filter(Boolean)];
    }

    // Handle colors: delete old color S3 keys for any colors being replaced
    const oldColors = product.colors || [];
    const newColors  = parseColors(req.body, req.files || []);

    if (req.body.colorsData !== undefined) {
      // Determine which old color images are no longer kept
      let keptUrls = [];
      try {
        const colorsData = JSON.parse(req.body.colorsData || '[]');
        keptUrls = colorsData.flatMap((c) => c.keepImages || []);
      } catch {}

      // Delete S3 keys for removed color images
      for (const oldColor of oldColors) {
        for (let i = 0; i < oldColor.images.length; i++) {
          if (!keptUrls.includes(oldColor.images[i])) {
            await deleteS3Key(oldColor.s3Keys?.[i] || null);
          }
        }
      }

      product.colors = newColors;
    }

    await product.save();
    res.json({ success: true, product });
  } catch (err) {
    console.error('Update product error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/admin/products/:id
router.delete('/products/:id', adminAuth, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    await deleteAllProductKeys(product);
    await product.deleteOne();
    res.json({ success: true, message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ═══════════════════════════════════════════════════════════════════════════════
//  CATEGORIES
// ═══════════════════════════════════════════════════════════════════════════════

router.get('/categories', adminAuth, async (req, res) => {
  try {
    res.json(await Category.find().sort({ name: 1 }));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/categories', adminAuth, async (req, res) => {
  try {
    const { name } = req.body;
    if (!name?.trim()) return res.status(400).json({ error: 'Category name is required' });
    const cat = await Category.findOneAndUpdate(
      { name: name.trim() }, { name: name.trim() }, { upsert: true, new: true }
    );
    res.status(201).json({ success: true, category: cat });
  } catch (err) {
    if (err.code === 11000) return res.status(400).json({ error: 'Category already exists' });
    res.status(500).json({ error: err.message });
  }
});

router.delete('/categories/:id', adminAuth, async (req, res) => {
  try {
    const cat = await Category.findByIdAndDelete(req.params.id);
    if (!cat) return res.status(404).json({ error: 'Category not found' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;