import { useState } from 'react';
import FeedbackForm from './components/FeedbackForm';
import ProductExplorer from './components/ProductExplorer';
import InventoryManager from './components/InventoryManager';
import FormEngine from './components/DynamicForm/FormEngine';
import { FormProvider, useRegistrationForm } from './context/FormContext'; // นำเข้า Context
import Step1 from './components/Registration/Step1';
import Step2 from './components/Registration/Step2';
import Step3 from './components/Registration/Step3';

type ActiveTab = '6.1' | '6.2' | '6.3' | '6.4' | '6.5';

// สร้าง Component ย่อยเพื่อดึงค่า step จาก Context มาใช้สลับหน้า
const RegistrationContainer = () => {
  const { step } = useRegistrationForm(); // ดึง step มาจาก Context (C4)
  return (
    <div className="max-w-2xl mx-auto py-4">
      <div className="mb-8">
        {/* Progress Bar แบบง่าย */}
        <div className="flex justify-between mb-2">
          {['Account', 'Profile', 'Confirm'].map((label, i) => (
            <span key={label} className={`text-xs font-bold ${step >= i + 1 ? 'text-blue-600' : 'text-gray-300'}`}>
              STEP {i + 1}: {label}
            </span>
          ))}
        </div>
        <div className="w-full bg-gray-200 h-2 rounded-full">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
            style={{ width: `${(step / 3) * 100}%` }}
          />
        </div>
      </div>

      {step === 1 && <Step1 />}
      {step === 2 && <Step2 />}
      {step === 3 && <Step3 />}
    </div>
  );
};

function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('6.1');

  return (
    <div className="min-h-screen bg-gray-50">
      {/* --- Top Bar (Navigation) --- */}
      <nav className="bg-white shadow-md sticky top-0 z-50">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="bg-blue-600 text-white p-2 rounded-lg font-bold">FS</div>
              <span className="font-bold text-xl text-gray-800 hidden sm:block">Full-Stack Lab</span>
            </div>

            <div className="flex space-x-2 sm:space-x-4">
              {(['6.1', '6.2', '6.3', '6.4', '6.5'] as ActiveTab[]).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-all ${
                    activeTab === tab
                      ? 'bg-blue-100 text-blue-700 border-b-2 border-blue-700'
                      : 'text-gray-500 hover:bg-gray-100'
                  }`}
                >
                  Lab {tab}
                </button>
              ))}
            </div>
          </div>
        </div>
      </nav>

      {/* --- Main Content Area --- */}
      <main className="container mx-auto px-4 py-10">
        <header className="text-center mb-10">
          <h1 className="text-3xl font-extrabold text-gray-900">
            {activeTab === '6.1' && 'Customer Feedback System'}
            {activeTab === '6.2' && 'Product Explorer'}
            {activeTab === '6.3' && 'Multi-step Registration'}
            {activeTab === '6.4' && 'Optimistic Inventory Manager'}
            {activeTab === '6.5' && 'Dynamic Form Engine'}
          </h1>
          <p className="text-gray-500 mt-2">
            {activeTab === '6.1' && 'React Hook Form & API Integration'}
            {activeTab === '6.2' && 'Axios Fetching & Debouncing Logic'}
            {activeTab === '6.3' && 'Form Context & Data Persistence'}
            {activeTab === '6.4' && 'Optimistic UI Updates with Error Handling'}
            {activeTab === '6.5' && 'Dynamic Forms with Zod Validation'}
          </p>
        </header>

        {/* แสดงผลตาม Tab ที่เลือก */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 min-h-[500px]">
          {activeTab === '6.1' && <FeedbackForm />}
          {activeTab === '6.2' && <ProductExplorer />}
          {activeTab === '6.3' && (
            <FormProvider>
              <RegistrationContainer />
            </FormProvider>
          )}
          {activeTab === '6.4' && <InventoryManager />}
          {activeTab === '6.5' && <FormEngine />}
        </div>
      </main>

      <footer className="text-center py-8 text-gray-400 text-sm border-t border-gray-200 mt-10">
        © 2077 Computer Engineering | CU Full-Stack
      </footer>
    </div>
  );
}

export default App;