import z from 'zod';

const isOnlyLetters = (val: string) => /^[a-zA-Z\s]+$/.test(val);

export const assetSchema = z.object({
  name: z.string().refine(isOnlyLetters, 'Asset name can only contain letters').min(1, 'Required'),
  code: z.string().optional(),
  type: z.string().min(1, 'Required'),
  status: z.string().min(1, 'Required'),
  category: z
    .string()
    .min(1, 'Required')
    .refine(isOnlyLetters, 'Category can only contain letters'),
  description: z.string().optional(),
  value: z.number().min(0, 'Must be a positive number'),
  ownership: z.object({
    ownedBy: z.string().min(1, 'Required'),
    vendor: z.string().optional(),
  }),
  siteId: z.string().optional(),
  projectName: z.string().optional(),
});
