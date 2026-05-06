const express  = require('express');
const router   = express.Router();
const Category = require('../models/Category');

// GET /api/categories → ['Saree', 'Kurti', ...]
router.get('/', async (req, res) => {
  try {
    const cats = await Category.find().sort({ name: 1 });
    res.json(cats.map((c) => c.name));
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;