import React, { createContext, useContext, useEffect, useState } from 'react';
import type { RegistrationData } from '../schema/registration.schema.ts';

const STORAGE_KEY = 'lab6-registration';

interface FormContextValue {
  step: number;
  data: Partial<RegistrationData>;
  loadingUsername: boolean;
  usernameError?: string;
  setField: (name: keyof RegistrationData, value: any) => void;
  next: () => void;
  back: () => void;
  checkUsername: (username: string) => Promise<void>;
}

const FormContext = createContext<FormContextValue | null>(null);

export const FormProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<Partial<RegistrationData>>({});
  const [loadingUsername, setLoadingUsername] = useState(false);
  const [usernameError, setUsernameError] = useState<string | undefined>();

  // โหลดจาก localStorage
  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      setData(parsed.data || {});
      setStep(parsed.step || 1);
    }
  }, []);

  // บันทึกทุกครั้งที่เปลี่ยน
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ step, data }));
  }, [step, data]);

  const setField = (name: keyof RegistrationData, value: any) => {
    setData((d) => ({ ...d, [name]: value }));
  };

  // C1: Async Username Check (จำลอง DB)
  const checkUsername = async (username: string) => {
    setLoadingUsername(true);
    setUsernameError(undefined);
    await new Promise((r) => setTimeout(r, 500));
    const blocked = ['admin', 'root', 'superuser'];
    if (blocked.includes(username.toLowerCase())) {
      setUsernameError('Username นี้มีคนใช้ไปแล้ว');
    }
    setLoadingUsername(false);
  };

  const next = () => setStep((s) => Math.min(3, s + 1));
  const back = () => setStep((s) => Math.max(1, s - 1));

  return (
    <FormContext.Provider
      value={{ step, data, loadingUsername, usernameError, setField, next, back, checkUsername }}
    >
      {children}
    </FormContext.Provider>
  );
};

export const useRegistrationForm = () => {
  const ctx = useContext(FormContext);
  if (!ctx) throw new Error('useRegistrationForm must be used inside FormProvider');
  return ctx;
};