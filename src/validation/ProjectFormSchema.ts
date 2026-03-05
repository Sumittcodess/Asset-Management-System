import z from "zod";

const isOnlyLetters = (val: string) => /^[a-zA-Z\s]+$/.test(val);

export const projectSchema = z.object({
  projectName: z.string().min(1, "Required"),
  clientName: z.string().min(1, "Required"),
  startDate: z.string().min(1, "Required"),
  endDate: z.string().min(1, "Required"),
  teamMembers: z.string().min(1, "Required"), 
  projectStatus: z.string().min(1, "Required"),
  address: z.object({
    address_line_1: z.string().min(1, "Required"),
    address_line_2: z.string().optional(),
    
    // City validation: No numbers or special characters
    city: z.string()
      .min(1, "Required")
      .refine(isOnlyLetters, "City name can only contain letters"),
      
    // State validation: No numbers or special characters
    state: z.string()
      .min(1, "Required")
      .refine(isOnlyLetters, "State name can only contain letters"),
      
    // Country validation: No numbers or special characters
    country: z.string()
      .min(1, "Required")
      .refine(isOnlyLetters, "Country name can only contain letters"),
      
    pincode: z.string().min(1, "Required"),
  })
})