import { useEffect, useState } from 'react';
import { useRegistrationForm } from '../../context/FormContext';
import { step1Schema } from '../../schema/registration.schema';

export default function Step1() {
  const { data, setField, next, checkUsername, loadingUsername, usernameError } = useRegistrationForm();
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    const t = setTimeout(() => {
      if (data.username) checkUsername(data.username);
    }, 500);
    return () => clearTimeout(t);
  }, [data.username]);

  const validate = () => {
    const res = step1Schema.safeParse(data);
    if (!res.success || usernameError || loadingUsername) {
      const e: any = {};
      res.error?.issues.forEach((i) => (e[i.path[0]] = i.message));
      if (usernameError) e.username = usernameError;
      setErrors(e);
      return false;
    }
    setErrors({});
    return true;
  };

  return (
    <div className="space-y-5 animate-in fade-in duration-500">
  <div className="space-y-1">
    <label className="text-sm font-semibold text-gray-700">Email Address</label>
    <input 
      className={`w-full p-2.5 border rounded-lg outline-none transition-all ${errors.email ? 'border-red-500 ring-1 ring-red-100' : 'border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'}`}
      placeholder="example@mail.com" 
      value={data.email || ''} 
      onChange={(e) => setField('email', e.target.value)} 
    />
    {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
  </div>

  <div className="space-y-1">
    <label className="text-sm font-semibold text-gray-700">Password</label>
    <input 
      type="password" 
      className={`w-full p-2.5 border rounded-lg outline-none transition-all ${errors.password ? 'border-red-500 ring-1 ring-red-100' : 'border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'}`}
      placeholder="••••••••" 
      value={data.password || ''} 
      onChange={(e) => setField('password', e.target.value)} 
    />
    {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password}</p>}
  </div>

  <div className="space-y-1">
    <label className="text-sm font-semibold text-gray-700">Username</label>
    <div className="relative">
      <input 
        className={`w-full p-2.5 border rounded-lg outline-none transition-all ${errors.username || usernameError ? 'border-red-500 ring-1 ring-red-100' : 'border-gray-300 focus:border-blue-500 focus:ring-2 focus:ring-blue-100'}`}
        placeholder="username" 
        value={data.username || ''} 
        onChange={(e) => setField('username', e.target.value)} 
      />
      {loadingUsername && (
        <div className="absolute right-3 top-3 border-2 border-blue-500 border-t-transparent rounded-full w-4 h-4 animate-spin"></div>
      )}
    </div>
    {(errors.username || usernameError) && <p className="text-red-500 text-xs mt-1">{errors.username || usernameError}</p>}
  </div>

  <button 
    disabled={loadingUsername} 
    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-all shadow-lg shadow-blue-200 disabled:opacity-50 disabled:shadow-none mt-4"
    onClick={() => validate() && next()}
  >
    {loadingUsername ? 'Verifying...' : 'Next Step'}
  </button>
</div>
  );
}