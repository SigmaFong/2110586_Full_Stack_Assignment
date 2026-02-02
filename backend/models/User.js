import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  isDeleted: {
    type: Boolean,
    default: false   // ค่าเริ่มต้น
  },
  deletedAt: {
    type: Date,
    default: null    // ตอนแรกเป็น null
  }
});

export default mongoose.model('User', userSchema);