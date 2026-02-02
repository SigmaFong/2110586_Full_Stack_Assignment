import express from 'express';
import mongoose from 'mongoose';
import productRoutes from './routes/product.js';
import userRoutes from './routes/users.js';
import orderRoutes from './routes/orders.js';
import postRoutes from './routes/posts.js';

const app = express();
app.use(express.json());

const MONGO_URI = 'mongodb://localhost:27017/shop_db';

// Connect MongoDB
mongoose.connect(MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error(err));

app.use('/api/products', productRoutes);
app.use('/api/users', userRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/posts', postRoutes);


app.listen(8080, () => {
  console.log('Server running on port 8080');
});
