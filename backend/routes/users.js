import express from 'express';
import User from '../models/User.js';

const router = express.Router();

// POST /api/users
router.post('/', async (req, res) => {
  try {
    const user = new User({
      username: req.body.username,
      email: req.body.email
    });

    const savedUser = await user.save();
    res.status(201).json(savedUser);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// GET /api/users (เฉพาะที่ยังไม่ถูกลบ)
router.get('/', async (req, res) => {
  try {
    const users = await User.find({ isDeleted: false });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// DELETE /api/users/:id (Soft Delete)
router.delete('/:id', async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      {
        isDeleted: true,
        deletedAt: new Date()
      },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      message: 'User soft deleted successfully',
      user
    });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;