import { useRegistrationForm } from '../../context/FormContext';
import { toast,Toaster } from 'react-hot-toast';

export default function Step3() {
  const { data, back } = useRegistrationForm();

  return (
<div className="space-y-6 animate-in zoom-in-95 duration-500">
  <Toaster position="top-right" />
  <div className="bg-gray-50 rounded-xl p-6 border border-gray-100 shadow-inner">
    <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">Final Data Summary</h3>
    <div className="grid grid-cols-2 gap-4 text-sm mb-6">
      <div><p className="text-gray-400">Username</p><p className="font-semibold">{data.username}</p></div>
      <div><p className="text-gray-400">Email</p><p className="font-semibold">{data.email}</p></div>
      <div><p className="text-gray-400">Occupation</p><p className="font-semibold">{data.occupation}</p></div>
      <div><p className="text-gray-400">Company</p><p className="font-semibold">{data.company || '-'}</p></div>
    </div>
    
    <details className="cursor-pointer group">
      <summary className="text-xs text-blue-600 font-medium group-hover:underline">View RAW JSON Data</summary>
      <pre className="mt-3 bg-white p-3 rounded-lg border text-xs overflow-x-auto text-blue-900 leading-relaxed">
        {JSON.stringify(data, null, 2)}
      </pre>
    </details>
  </div>

  <div className="flex gap-3">
    <button onClick={back} className="flex-1 py-3 border border-gray-300 rounded-xl text-gray-600 font-semibold hover:bg-gray-50">
      Edit Info
    </button>
    <button 
      onClick={() => {
        toast.success('ส่งข้อมูลสำเร็จเรียบร้อย!');
      }} 
      className="flex-1 py-3 bg-green-600 hover:bg-green-700 text-white font-bold rounded-xl shadow-lg shadow-green-100 transition-all"
    >
      Complete Registration
    </button>
  </div>
</div>
  );
}
