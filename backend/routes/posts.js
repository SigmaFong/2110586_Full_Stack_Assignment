import express from 'express';
import Post from '../models/Post.js';

const router = express.Router();

// GET /api/posts/search
router.get('/search', async (req, res) => {
  try {
    const { tags, page = 1, limit = 5 } = req.query;

    const query = {};

    // ค1 + ค2: ค้นหาแท็กแบบตรงทั้งหมด
    if (tags) {
      const tagArray = tags.split(','); // ← สำคัญ
      query.tags = { $all: tagArray };
    }

    const pageNumber = Number(page);
    const limitNumber = Number(limit);
    const skip = (pageNumber - 1) * limitNumber;

    // ค4: นับจำนวนโพสต์ทั้งหมด
    const totalPosts = await Post.countDocuments(query);
    const totalPages = Math.ceil(totalPosts / limitNumber);

    // ค3: pagination
    const posts = await Post.find(query)
      .skip(skip)
      .limit(limitNumber)
      .sort({ createdAt: -1 });

    // ค5: ถึงไม่มีข้อมูลก็ยังตอบ 200
    res.status(200).json({
      page: pageNumber,
      limit: limitNumber,
      totalPosts,
      totalPages,
      posts
    });

  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

export default router;
