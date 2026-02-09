import { useState } from 'react';
import { useRegistrationForm } from '../../context/FormContext';
import { step2Schema } from '../../schema/registration.schema';

export default function Step2() {
  const { data, setField, next, back } = useRegistrationForm();
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const res = step2Schema.safeParse(data);
    if (!res.success) {
      const e: any = {};
      res.error.issues.forEach((i) => (e[i.path[0]] = i.message));
      setErrors(e);
      return false;
    }
    setErrors({});
    return true;
  };

  return (
<div className="space-y-5 animate-in slide-in-from-right duration-500">
  <div className="space-y-1">
    <label className="text-sm font-semibold text-gray-700">Occupation</label>
    <select 
      className="w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 transition-all"
      value={data.occupation || ''} 
      onChange={(e) => setField('occupation', e.target.value)}
    >
      <option value="">Select Occupation</option>
      <option value="Developer">Developer</option>
      <option value="Designer">Designer</option>
      <option value="Manager">Manager</option>
      <option value="Other">Other</option>
    </select>
    {errors.occupation && <p className="text-red-500 text-xs mt-1">{errors.occupation}</p>}
  </div>

  <div className="space-y-1">
    <label className="text-sm font-semibold text-gray-700">Company</label>
    <input 
      className="w-full p-2.5 border border-gray-300 rounded-lg outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
      placeholder="Acme Inc." 
      value={data.company || ''} 
      onChange={(e) => setField('company', e.target.value)} 
    />
  </div>

  <div className="space-y-1">
    <label className="text-sm font-semibold text-gray-700">
      GitHub URL {data.occupation === 'Developer' && <span className="text-red-500">*</span>}
    </label>
    <input 
      className={`w-full p-2.5 border rounded-lg outline-none transition-all ${errors.githubUrl ? 'border-red-500 ring-1 ring-red-100' : 'border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'}`}
      placeholder="https://github.com/username" 
      value={data.githubUrl || ''} 
      onChange={(e) => setField('githubUrl', e.target.value)} 
    />
    {errors.githubUrl && <p className="text-red-500 text-xs mt-1">{errors.githubUrl}</p>}
  </div>

  <div className="flex gap-3 pt-4">
    <button 
      onClick={back} 
      className="w-1/3 py-3 border border-gray-300 rounded-xl text-gray-600 font-semibold hover:bg-gray-50 transition-all"
    >
      Back
    </button>
    <button 
      onClick={() => validate() && next()} 
      className="w-2/3 py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg shadow-blue-100 transition-all"
    >
      Review Data
    </button>
  </div>
</div>
  );
}