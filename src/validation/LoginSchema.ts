import z from 'zod';

const loginSchema = z.object({
  email: z.email('Enter a valid email').min(1, 'Email is required'),
  password: z.string().min(1, 'Password is required'),
});

export type LoginFormType = z.infer<typeof loginSchema>;

export default loginSchema;
