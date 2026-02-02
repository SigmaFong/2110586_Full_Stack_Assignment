import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true
    },
    category: {
      type: String,
      required: true
    },
    originalPrice: {
      type: Number,
      required: true,
      min: 0
    },
    discountPercent: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    }
  },
  {
    timestamps: true,
    toJSON: { virtuals: true }, 
    toObject: { virtuals: true }
  }
);

/**
 * Virtual: salePrice
 * originalPrice * ((100 - discountPercent) / 100)
 */
productSchema.virtual('salePrice').get(function () {
  return this.originalPrice * ((100 - this.discountPercent) / 100);
});

export default mongoose.model('Product', productSchema);
