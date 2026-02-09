import React, { useState } from 'react';
import { useForm, type FieldValues } from 'react-hook-form';
import axios from 'axios';
import { toast, Toaster } from 'react-hot-toast';

const FeedbackForm = () => {
  const [serverResponse, setServerResponse] = useState(null);

  // C2: React Hook Form Implementation
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: 'onTouched', // ตรวจสอบความถูกต้องทันทีเมื่อ user ออกจากฟิลด์นั้น
  });

  // C1 & C3 & C5: Logic การส่งข้อมูลและการจัดการ Error
  const onSubmit = async (data: FieldValues) => {
    try {
      // จำลองการเชื่อมต่อ API (ใช้ JSONPlaceholder)
      const response = await axios.post('http://localhost:8080/api/feedback/', data);
      
      // C4: Success Handling
      setServerResponse(response.data);
      toast.success('ส่งข้อมูลสำเร็จเรียบร้อย!');
      reset(); // ล้างฟอร์ม (C4)
    } catch (error) {
      // C5: Error Handling (Graceful Failure)
      console.error("API Error:", error);
      if (axios.isAxiosError(error)) {
        toast.error(error.response?.data?.message || 'เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์');
      } else {
        toast.error('เกิดข้อผิดพลาดในการเชื่อมต่อเซิร์ฟเวอร์');
      }
    }
  };

  // C1: Regex Patterns
  const nameRegex = /^[A-Za-zก-๙\s]+$/; // ภาษาอังกฤษและไทยเท่านั้น ห้ามตัวเลข
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  return (
    <div className="max-w-xl mx-auto p-6 bg-white shadow-lg rounded-lg mt-10">
      <Toaster position="top-right" />
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Customer Feedback Form</h2>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        
        {/* Full Name Field (C1) */}
        <div>
          <label className="block text-sm font-medium mb-1">Full Name</label>
          <input
            {...register('fullName', {
              required: 'กรุณากรอกชื่อ-นามสกุล',
              pattern: { value: nameRegex, message: 'ชื่อต้องเป็นภาษาไทยหรืออังกฤษและไม่มีตัวเลขเท่านั้น' }
            })}
            className={`w-full p-2 border rounded ${errors.fullName ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
            placeholder="John Doe"
          />
          {errors.fullName?.message && (
            <p className="text-red-500 text-xs mt-1">{String(errors.fullName.message)}</p>
          )}
        </div>

        {/* Email Field (C1) */}
        <div>
          <label className="block text-sm font-medium mb-1">Email</label>
          <input
            {...register('email', {
              required: 'กรุณากรอกอีเมล',
              pattern: { value: emailRegex, message: 'รูปแบบอีเมลไม่ถูกต้อง' }
            })}
            className={`w-full p-2 border rounded ${errors.email ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
            placeholder="test@mail.com"
          />
          {errors.email && <p className="text-red-500 text-xs mt-1">{String(errors.email.message)}</p>}
        </div>

        {/* Category Field */}
        <div>
          <label className="block text-sm font-medium mb-1">Category</label>
          <select
            {...register('category', { required: 'กรุณาเลือกประเภท' })}
            className="w-full p-2 border border-gray-300 rounded"
          >
            <option value="">-- Select Category --</option>
            <option value="Bug">Bug</option>
            <option value="Suggestion">Suggestion</option>
            <option value="Inquiry">Inquiry</option>
          </select>
          {errors.category && <p className="text-red-500 text-xs mt-1">{String(errors.category.message)}</p>}
        </div>

        {/* Message Field (C1: Length 20-500) */}
        <div>
          <label className="block text-sm font-medium mb-1">Message</label>
          <textarea
            {...register('message', {
              required: 'กรุณากรอกข้อความ',
              minLength: { value: 20, message: 'ข้อความต้องมีความยาวอย่างน้อย 20 ตัวอักษร' },
              maxLength: { value: 500, message: 'ข้อความต้องไม่เกิน 500 ตัวอักษร' }
            })}
            rows={4}
            className={`w-full p-2 border rounded ${errors.message ? 'border-red-500 bg-red-50' : 'border-gray-300'}`}
          />
          {errors.message && <p className="text-red-500 text-xs mt-1">{String(errors.message.message)}</p>}
        </div>

        {/* Submit Button (C4: Loading State) */}
        <button
          type="submit"
          disabled={isSubmitting}
          className={`w-full py-2 px-4 rounded text-white font-bold transition ${
            isSubmitting ? 'bg-gray-400 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700'
          }`}
        >
          {isSubmitting ? 'กำลังส่งข้อมูล...' : 'Submit Feedback'}
        </button>
      </form>

      {/* Server Response (C3) */}
      {serverResponse && (
        <div className="mt-8 p-4 bg-green-50 border border-green-200 rounded">
          <h3 className="text-green-800 font-bold mb-2">Server Response (JSON):</h3>
          <pre className="text-xs bg-white p-2 border rounded overflow-auto">
            {JSON.stringify(serverResponse, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
};

export default FeedbackForm;