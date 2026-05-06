const mongoose = require('mongoose');

const ColorVariantSchema = new mongoose.Schema(
  {
    name:   { type: String, required: true, trim: true },
    hex:    { type: String, default: '#000000' },
    price:  { type: Number, min: 0 },        // undefined → falls back to basePrice
    images: { type: [String], default: [] }, // Public URLs
    s3Keys: { type: [String], default: [] }, // S3 keys for deletion
  },
  { _id: false }
);

const ProductSchema = new mongoose.Schema(
  {
    name:         { type: String, required: true, trim: true },
    description:  { type: String, default: '' },
    basePrice:    { type: Number, required: true, min: 0 },
    category:     { type: String, required: true, trim: true },
    images:       { type: [String], default: [] }, // Default / cover images
    s3Keys:       { type: [String], default: [] },
    colors:       { type: [ColorVariantSchema], default: [] }, // ← NEW
    likes:        { type: Number, default: 0, min: 0 },
    isNewArrival: { type: Boolean, default: false },
    isBestSeller: { type: Boolean, default: false },
  },
  { timestamps: true }
);

ProductSchema.virtual('isAutoBestSeller').get(function () {
  const threshold = parseInt(process.env.BESTSELLER_LIKES_THRESHOLD) || 5;
  return this.likes >= threshold;
});

ProductSchema.set('toJSON',   { virtuals: true });
ProductSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Product', ProductSchema);