import express from 'express';
import mongoose from 'mongoose';
import Product from '../models/Product.js';
import Order from '../models/Order.js';

const router = express.Router();

router.post('/', async (req, res) => {
  const { productId, quantity } = req.body;

  // 🛑 ตรวจสอบ productId ก่อน (กัน id มั่ว)
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    return res.status(400).json({
      error: 'ไม่พบสินค้า'
    });
  }

  try {
    // 1️⃣ ตรวจสอบและหัก stock แบบ atomic
    const product = await Product.findOneAndUpdate(
      {
        _id: productId,
        stock: { $gte: quantity }
      },
      {
        $inc: { stock: -quantity }
      },
      { new: true }
    );

    // 2️⃣ สินค้าไม่พอ หรือไม่มีสินค้า
    if (!product) {
      return res.status(400).json({
        error: 'สินค้าไม่พอ'
      });
    }

    // 3️⃣ คำนวณราคารวมจากข้อมูลใน DB
    const totalPrice = product.price * quantity;

    try {
      // 4️⃣ บันทึก Order
      const order = new Order({
        product: productId,
        quantity,
        totalPrice
      });

      await order.save();

      res.status(201).json({
        message: 'สั่งซื้อสำเร็จ',
        order,
        remainingStock: product.stock
      });

    } catch (orderError) {
      // 🔄 5️⃣ ถ้า Order save ไม่สำเร็จ → คืน stock กลับ
      await Product.findByIdAndUpdate(productId, {
        $inc: { stock: quantity }
      });

      return res.status(500).json({
        error: 'เกิดข้อผิดพลาดในการบันทึกคำสั่งซื้อ'
      });
    }

  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;