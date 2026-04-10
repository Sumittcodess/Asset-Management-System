import z from "zod";

// Helper for optional numeric fields
const optionalNumeric = z.string()
  .regex(/^(\d+(\.\d{1,2})?)?$/, "Must be a valid number")
  .or(z.literal(""));

export const EmployeeSchema = z.object({
  user: z.object({
    firstName: z.string()
      .min(1, "First name is required")
      .regex(/^[a-zA-Z\s]+$/, "First name can only contain letters and spaces"),
    lastName: z.string()
      .min(1, "Last name is required")
      .regex(/^[a-zA-Z\s]+$/, "Last name can only contain letters and spaces"),
    email: z.string()
      .min(1, "Email is required")
      .email("Invalid email format"),
    phone: z.string()
      .min(10, "Phone number must be at least 10 digits")
      .regex(/^\d+$/, "Phone number must contain ONLY numbers"),
    password: z.string().min(6, "Password must be at least 6 characters"), 
    permissions: z.array(z.string()).min(1, "At least one permission is required"), 
  }),
  
  employee: z.object({
    image: z.string().optional().or(z.literal("")),
    dateOfBirth: z.string().min(1, "Required"), 
    gender: z.string().min(1, "Required"),      
    designation: z.string()
      .min(1, "Required")
      .regex(/^[a-zA-Z\s\-]+$/, "Invalid characters in designation"), 
    dateOfJoining: z.string().min(1, "Required"),
 
    bankDetails: z.object({
      account_holder_name: z.string()
        .regex(/^([a-zA-Z\s]+)?$/, "Letters and spaces only")
        .or(z.literal("")),
      account_number: z.string()
        .regex(/^(\d+)?$/, "Numbers only")
        .or(z.literal("")),      
      ifsc: z.string()
        .regex(/^([A-Z]{4}0[A-Z0-9]{6})?$/, "Invalid IFSC format")
        .or(z.literal("")), 
      account_type: z.string().or(z.literal(""))         
    }).optional(),
 
    salary: z.object({
      basic_salary: optionalNumeric, 
      hra: optionalNumeric,          
      da: optionalNumeric,           
      special_allowance: optionalNumeric,
      ta: optionalNumeric,
      medical_allowance: optionalNumeric,
      epf: optionalNumeric,
      pt: optionalNumeric,
      tds: optionalNumeric
    }).optional(),
    
    document: z.object({
      pan_card: z.string().min(1, "Required"),    
      aadhar_card: z.string().min(1, "Required"), 
      passport: z.string().optional().or(z.literal("")),
      driving_licence: z.string().optional().or(z.literal("")),
      other_document: z.string().optional().or(z.literal(""))
    }),
  }),
});