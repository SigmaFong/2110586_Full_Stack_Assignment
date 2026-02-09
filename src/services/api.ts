import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080/api', // ใช้ API จำลอง
});

// C2 & C5: Axios Interceptor สำหรับ Retry Logic
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { config } = error;
    
    // ตั้งค่า retry 3 ครั้ง
    if (!config || !config.retryCount) config.retryCount = 0;
    
    if (config.retryCount >= 3) {
      return Promise.reject(error); // ส่ง Error ไปที่ catch ของ Component
    }

    config.retryCount += 1;
    console.log(`Retrying... (${config.retryCount})`);

    // หน่วงเวลาก่อนลองใหม่ (เช่น 1 วินาที)
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    return api(config); // ยิง Request เดิมซ้ำ
  }
);

export default api;