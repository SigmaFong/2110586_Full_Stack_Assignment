import { z } from 'zod';

export const generateZodSchema = (fields: any[]): z.ZodObject<any> => {
  const schemaShape: any = {};

  fields.forEach(field => {
    // C5: Recursive สำหรับ Nested Object
    if (field.type === 'group' && field.fields) {
      schemaShape[field.name] = generateZodSchema(field.fields);
    } else {
      let validator: any = field.type === 'checkbox' ? z.boolean() : z.string();

      // --- ลำดับการ Validation สำคัญมาก (C2) ---
      
      // 1. ถ้ามี min ให้เช็คก่อน (Zod บังคับเช็ค min บน ZodString เท่านั้น)
      if (field.validation_rules?.min && field.type !== 'checkbox') {
        validator = validator.min(
          field.validation_rules.min, 
          `${field.label} must be at least ${field.validation_rules.min} characters`
        );
      }

      // 2. จัดการ Required vs Optional
      if (field.validation_rules?.required) {
        if (field.type !== 'checkbox') {
          // ถ้าไม่มีกฎ min เลย แต่อยากให้ required ต้องเช็ค min(1)
          if (!field.validation_rules.min) {
            validator = validator.min(1, `${field.label} is required`);
          }
        }
      } else {
        // ถ้าไม่ Required ต้องยอมรับค่าว่างได้
        validator = validator.optional().or(z.literal(''));
      }

      schemaShape[field.name] = validator;
    }
  });

  return z.object(schemaShape);
};