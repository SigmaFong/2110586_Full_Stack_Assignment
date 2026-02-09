import express from 'express';
import cors from 'cors';

const app = express();
app.use(cors()); 
app.use(express.json()); 

// ข้อมูลจำลอง (Mock Data)
let inventory = [
  { id: 1, title: "Gaming Mouse", inStock: true },
  { id: 2, title: "Mechanical Keyboard", inStock: false },
  { id: 3, title: "Ultrawide Monitor", inStock: true },
];

// --- API เดิมของ Lab 6.1 ---
app.post('/api/feedback', (req, res) => {
  const { fullName, email, category, message } = req.body;

  if (!fullName || !email || !message) {
    return res.status(400).json({ message: "กรุณากรอกข้อมูลให้ครบถ้วน" });
  }

  console.log("ได้รับข้อมูล Feedback:", req.body);
  
  res.status(201).json({
    status: "success",
    message: "บันทึกข้อมูลสำเร็จ",
    receivedData: req.body
  });
});

// --- API ใหม่ของ Lab 6.4 (Inventory) ---

// ดึงข้อมูลทั้งหมด
app.get('/api/inventory', (req, res) => {
  res.json(inventory);
});

// ลบสินค้า (แบบสุ่มพังเพื่อทดสอบ Retry/Rollback)
app.delete('/api/inventory/:id', (req, res) => {
  const { id } = req.params;
  
  // ⚡ Logic สุ่มพัง 70% เพื่อให้เห็นการ Retry และ Rollback ชัดๆ
  const shouldFail = Math.random() < 0.7; 
  
  if (shouldFail) {
    console.log(`❌ [Simulated Error] Failed to delete item ${id}`);
    return res.status(500).json({ message: "Database Connection Timeout" });
  }

  inventory = inventory.filter(item => item.id !== parseInt(id));
  console.log(`✅ Deleted item ${id} successfully`);
  res.status(200).json({ message: "Deleted successfully" });
});

const PORT = 8080;
app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
});