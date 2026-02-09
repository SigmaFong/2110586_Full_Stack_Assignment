import { z } from 'zod';

export const step1Schema = z.object({
  email: z.string().email('อีเมลไม่ถูกต้อง'),
  password: z.string().min(6, 'รหัสผ่านอย่างน้อย 6 ตัว'),
  username: z.string().min(3, 'ชื่อผู้ใช้อย่างน้อย 3 ตัว'),
});

export const step2Schema = z
  .object({
    occupation: z.enum(['Developer', 'Designer', 'Manager', 'Other']),
    company: z.string().optional(),
    githubUrl: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.occupation === 'Developer') {
      if (!data.githubUrl || data.githubUrl.trim() === '') {
        ctx.addIssue({
          path: ['githubUrl'],
          message: 'Developer ต้องกรอก GitHub URL',
          code: z.ZodIssueCode.custom,
        });
      } else {
        try {
          new URL(data.githubUrl);
        } catch {
          ctx.addIssue({
            path: ['githubUrl'],
            message: 'GitHub URL ไม่ถูกต้อง',
            code: z.ZodIssueCode.custom,
          });
        }
      }
    }
  });

export const fullSchema = step1Schema.merge(step2Schema);
export type RegistrationData = z.infer<typeof fullSchema>;