import { z } from 'zod';

export const companySchema = z.object({
  companyName: z.string().min(1, 'Company name is mandatory'),
  logoUrl: z.string().url('Valid logo URL is mandatory').min(1, 'Logo is mandatory'),
  address: z
    .array(
      z.object({
        country: z.string().min(1, 'Country is mandatory'),
        state: z.string().min(1, 'State is mandatory'),
        city: z.string().min(1, 'City is mandatory'),
        address_line_1: z.string().min(1, 'Address line 1 is mandatory'),
        address_line_2: z.string().min(1, 'Address line 2 is mandatory'),
        pincode: z.string().regex(/^\d{6}$/, 'Pincode must be exactly 6 digits'),
        latitude: z.string().min(1, 'Latitude is mandatory'),
        longitude: z.string().min(1, 'Longitude is mandatory'),
        attendanceRadius: z
          .string()
          .min(1, 'Radius is mandatory')
          .regex(/^\d+$/, 'Must be a number'),
        isDefault: z.boolean(),
      })
    )
    .min(1, 'At least one address is mandatory'),
  contactDetails: z.object({
    email: z.string().email('Valid email is mandatory').min(1, 'Email is mandatory'),
    phone: z.string().min(10, 'Valid phone number is mandatory'),
    website: z.string().url('Valid website URL is mandatory').min(1, 'Website is mandatory'),
  }),
  supportDetails: z.object({
    supportEmail: z
      .string()
      .email('Valid support email is mandatory')
      .min(1, 'Support email is mandatory'),
    supportPhone: z.string().min(10, 'Valid support phone is mandatory'),
  }),
});

export type CompanyFormValues = z.infer<typeof companySchema>;
