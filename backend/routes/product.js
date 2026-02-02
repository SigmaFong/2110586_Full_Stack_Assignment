import express from 'express';
import Product from '../models/Product.js';

const router = express.Router();

// POST /api/products
router.post('/', async (req, res) => {
  try {
    const product = new Product(req.body);
    const savedProduct = await product.save();
    res.status(201).json(savedProduct);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ error: 'Product name must be unique' });
    }

    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message });
    }

    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/products
router.get('/', async (req, res) => {
  try {
    const products = await Product.find();
    res.json(products); // salePrice จะโผล่ตรงนี้
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});


// GET /api/products?minPrice=xxx
router.get('/', async (req, res) => {
  try {
    const { minPrice } = req.query;
    const filter = minPrice
      ? { price: { $gte: Number(minPrice) } }
      : {};

    const products = await Product.find(filter);
    res.json(products);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/products/stats
router.get('/stats', async (req, res) => {
  try {
    const stats = await Product.aggregate([
      {
        $addFields: {
          salePrice: {
            $multiply: [
              "$originalPrice",
              { $divide: [{ $subtract: [100, "$discountPercent"] }, 100] }
            ]
          }
        }
      },
      {
        $facet: {
          priceStats: [
            {
              $group: {
                _id: null,
                maxSalePrice: { $max: "$salePrice" },
                avgSalePrice: { $avg: "$salePrice" }
              }
            }
          ],
          totalByCategory: [
            {
              $group: {
                _id: "$category",
                total: { $sum: 1 }
              }
            }
          ]
        }
      }
    ]);

    // 🧠 จัดการกรณีไม่มีข้อมูล
    if (!stats.length || stats[0].priceStats.length === 0) {
      return res.json({
        maxSalePrice: 0,
        avgSalePrice: 0,
        totalByCategory: []
      });
    }

    res.json({
      maxSalePrice: stats[0].priceStats[0].maxSalePrice,
      avgSalePrice: stats[0].priceStats[0].avgSalePrice,
      totalByCategory: stats[0].totalByCategory
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});


export default router;