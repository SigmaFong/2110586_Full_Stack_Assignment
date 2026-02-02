import express from 'express';
import { register, updateUser, login, logout } from '../controllers/authController.js';
import { protect, restrictTo ,loginLimiter} from '../middleware/authMiddleware.js';


const router = express.Router();

router.post('/register', register);
router.put('/update/:id', updateUser);
router.get('/login', loginLimiter, login);
router.get('/logout', logout);

router.get('/me', protect, (req, res) => {
  res.status(200).json({
    status: 'success',
    data: { user: req.user }
  });
});

router.get('/admin-dashboard', 
  protect, 
  restrictTo('admin'), 
  (req, res) => {
    res.status(200).json({ message: 'Welcome to admin panel' });
  }
);

router.get('/editor-dashboard', 
  protect, 
  restrictTo('editor'), 
  (req, res) => {
    res.status(200).json({ message: 'Welcome to editor panel' });
  }
);

export default router;