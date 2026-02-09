import React, { useMemo } from 'react';
import { useForm, FormProvider, useWatch, useFormContext } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import schemaData from '../../data/formSchema.json';
import { generateZodSchema } from './schemaGenerator';

const DynamicField = ({ field, path = "" }: { field: any; path?: string }) => {
  const { register, control, formState: { errors } } = useFormContext();
  const fieldName = path ? `${path}.${field.name}` : field.name;
  
  // ใช้ useWatch เพื่อดึงค่าปัจจุบันมาเช็ค Conditional Display (C3)
  const watchedValues = useWatch({ control });

  const getNestedValue = (obj: any, targetPath: string) => {
    return targetPath.split('.').reduce((acc, part) => acc && acc[part], obj);
  };

  // C3: Conditional Display Logic
  if (field.show_if) {
    const currentValue = getNestedValue(watchedValues, field.show_if.field);
    if (currentValue !== field.show_if.equals) return null;
  }

  // ดึง Error Message ตาม Path (รองรับ Nested)
  const error = fieldName.split('.').reduce((acc, part) => acc && acc[part], errors);

  // C5: Recursive สำหรับ Group
  if (field.type === 'group') {
    return (
      <div className="border-l-4 border-blue-400 p-4 my-4 rounded bg-gray-50 border-gray-200">
        <h3 className="font-bold mb-4 text-blue-800 text-sm uppercase tracking-wider">{field.label}</h3>
        {field.fields.map((subField: any) => (
          <DynamicField key={subField.name} field={subField} path={fieldName} />
        ))}
      </div>
    );
  }

  return (
    <div className="mb-4 animate-in fade-in duration-300">
      <label className="block text-sm font-semibold mb-1 text-gray-600 italic">
        {field.label} {field.validation_rules?.required && <span className="text-red-400">*</span>}
      </label>
      
      {field.type === 'text' && (
        <input {...register(fieldName)} className={`w-full border p-2 rounded outline-none transition-all ${error ? 'border-red-500 ring-2 ring-red-50' : 'focus:ring-2 focus:ring-blue-500'}`} />
      )}
      
      {field.type === 'select' && (
        <select {...register(fieldName)} className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-500 outline-none">
          <option value="">Select Option</option>
          {field.options.map((opt: string) => <option key={opt} value={opt}>{opt}</option>)}
        </select>
      )}

      {field.type === 'checkbox' && (
        <div className="flex items-center gap-2 py-1">
          <input type="checkbox" {...register(fieldName)} className="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
          <span className="text-sm text-gray-600">{field.label}</span>
        </div>
      )}

      {error && <p className="text-red-500 text-[11px] mt-1 font-bold">⚠️ {error.message as string}</p>}
    </div>
  );
};

const DynamicFormEngine = () => {
  // C2: สร้าง Schema จาก Metadata สดๆ
  const dynamicSchema = useMemo(() => generateZodSchema(schemaData.fields), []);

  const methods = useForm({
    resolver: zodResolver(dynamicSchema),
    mode: 'onChange', // บังคับให้ Validation ทำงานทุกครั้งที่พิมพ์
    defaultValues: {
      role: "",
      preferences: { newsletter: false, theme: false }
    }
  });

  const onSubmit = (data: any) => {
    // C4: Payload Construction (ตรวจสอบใน Console จะเห็น Object ซ้อนกัน)
    console.log("Final JSON Payload:", data);
    alert("Payload success! Check console for nested structure.");
  };

  return (
    <div className="max-w-xl mx-auto p-8 bg-white shadow-2xl rounded-2xl mt-10 border border-gray-100">
      <header className="mb-8 border-b pb-4">
        <h1 className="text-2xl font-black text-gray-800 tracking-tight">{schemaData.formTitle}</h1>
        <p className="text-gray-400 text-xs mt-1 italic">Backend-driven UI with Zod Validation</p>
      </header>

      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)}>
          {schemaData.fields.map((field: any) => (
            <DynamicField key={field.name} field={field} />
          ))}
          
          <button type="submit" className="w-full bg-blue-600 text-white font-bold py-3 rounded-xl mt-6 hover:bg-blue-700 shadow-lg shadow-blue-100 transition-all active:scale-95">
            Submit Final JSON
          </button>
        </form>
      </FormProvider>
    </div>
  );
};

export default DynamicFormEngine;