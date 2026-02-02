import 'dotenv/config';
import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import { addToBlacklist } from '../utils/tokenBlacklist.js';

export const register = async (req, res) => {
  try {
    const { email, password, name } = req.body;

    const newUser = new User({ email, password, name });
    await newUser.save();

    const userResponse = newUser.toObject();
    delete userResponse.password;

    res.status(201).json({
      message: "User registered successfully",
      user: userResponse 
    });
  } catch (error) {

if (error.code === 11000) {
      return res.status(400).json({ 
        error: "Email already exists" 
      });
    }

    res.status(400).json({ error: error.message });
  }
};

export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email } = req.body;

    const user = await User.findById(id);
    if (!user) return res.status(404).json({ message: "User not found" });

    if (name) user.name = name;
    if (email) user.email = email;

    await user.save();
    
    res.json({ message: "Profile updated", user });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
};

const signToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
};

const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    const user = await User.findOne({ email }).select('+password');

    if (!user || !(await user.correctPassword(password, user.password))) {
      await sleep(2000);
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = signToken(user._id);

    res.cookie('jwt', token, {
      expires: new Date(Date.now() + 15 * 60 * 1000),
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict'
    });

    res.status(200).json({
      status: 'success',
      message: 'Logged in successfully',
      data: {
        user: { id: user._id, email: user.email, name: user.name }
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const logout = (req, res) => {
  const token = req.cookies.jwt || req.headers.authorization?.split(' ')[1];
  
  if (token) {
    addToBlacklist(token);
  }

  res.clearCookie('jwt');
  res.status(200).json({ status: 'success', message: 'Logged out successfully' });
};