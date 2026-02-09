import React, { useState, useEffect } from 'react';
import api from '../services/api';
import { toast, Toaster } from 'react-hot-toast';
import { Trash2, Package, RefreshCw } from 'lucide-react';

interface Item {
  id: number;
  title: string;
  inStock: boolean;
}

const InventoryManager = () => {
  const [items, setItems] = useState<Item[]>([]);

useEffect(() => {
  const fetchItems = async () => {
    const res = await api.get('/inventory'); // ดึงจาก API ที่เราเพิ่งเขียน
    setItems(res.data);
  };
  fetchItems();
}, []);

const handleDelete = async (id: number) => {
  const previousItems = [...items]; // C5: Backup ไว้ก่อน
  setItems(items.filter(item => item.id !== id)); // C1: ลบทันที (Optimistic)

  try {
    await api.delete(`/inventory/${id}`); // ยิงไปที่ API ของเรา
    toast.success("ลบสำเร็จ");
  } catch (error) {
    // ถ้าพัง (ซึ่งสุ่มพังบ่อย) มันจะ Retry 3 ครั้งใน Interceptor 
    // ถ้ายังพังอยู่จะตกมาที่นี่
    setItems(previousItems); // C3: ดีดกลับ!
    toast.error("ซิงค์ล้มเหลว ระบบคืนค่าเดิมให้แล้ว"); // C4
  }
};

  // --- ฟังก์ชันหลัก: Toggle Stock (Optimistic) ---
  const handleToggle = async (id: number) => {
    const previousItems = [...items];

    // C1: เปลี่ยนสถานะทันที
    setItems(items.map(item => 
      item.id === id ? { ...item, inStock: !item.inStock } : item
    ));

    try {
      await api.patch(`/posts/${id}`, { inStock: true });
    } catch (error) {
      // C3: Rollback หากพัง
      setItems(previousItems);
      toast.error("อัปเดตสถานะไม่สำเร็จ");
    }
  };

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-2xl shadow-sm border">
      <Toaster position="bottom-right" />
      <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
        <Package className="text-blue-600" /> Optimistic Inventory
      </h2>

      <div className="space-y-3">
        {items.map((item) => (
          <div key={item.id} className="flex items-center justify-between p-4 border rounded-xl hover:bg-gray-50 transition-all">
            <div className="flex-1">
              <h3 className="font-semibold text-gray-800 truncate pr-4">{item.title}</h3>
              <button 
                onClick={() => handleToggle(item.id)}
                className={`text-xs px-2 py-1 rounded-full font-bold transition-colors ${
                  item.inStock ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                }`}
              >
                {item.inStock ? 'IN STOCK' : 'OUT OF STOCK'}
              </button>
            </div>

            <button 
              onClick={() => handleDelete(item.id)}
              className="p-2 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
            >
              <Trash2 size={20} />
            </button>
          </div>
        ))}
      </div>
      
      {items.length === 0 && (
        <div className="text-center py-10 text-gray-400">
          <RefreshCw className="mx-auto mb-2 animate-spin-slow" />
          <p>ไม่มีสินค้าในสต็อก</p>
        </div>
      )}
    </div>
  );
};

export default InventoryManager;