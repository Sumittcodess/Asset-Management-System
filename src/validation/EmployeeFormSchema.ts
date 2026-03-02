import z from "zod";

export const EmployeeSchema = z.object({
  user: z.object({
    firstName: z.string().min(1, "First name is required"),
    lastName: z.string().min(1, "Last name is required"),
    email: z.string(),
    phone: z.string().min(10, "Phone number is too short"),
    password: z.string().min(6, "Password must be at least 6 characters"),
    userType: z.string(),
    permissions: z.array(z.string()).min(1, "At least one permission is required"), 
  }),
  employee: z.object({
    image: z.string().optional(),
    dateOfBirth: z.string().min(1, "Required"), 
    gender: z.string().min(1, "Required"),      
    designation: z.string().min(1, "Required"), 
    dateOfJoining: z.string().min(1, "Required"),
    bankDetails: z.object({
      account_holder_name: z.string().min(1, "Required"), 
      account_number: z.string().min(1, "Required"),      
      ifsc: z.string().min(1, "Required").max(11, "IFSC code must be 11 characters"), 
      account_type: z.string().min(1, "Required")         
    }),
    salary: z.object({
      basic_salary: z.string().min(1, "Required"), 
      hra: z.string().min(1, "Required"),          
      da: z.string().min(1, "Required"),           
      special_allowance: z.string().optional(),
      ta: z.string().optional(),
      medical_allowance: z.string().optional(),
      epf: z.string().optional(),
      pt: z.string().optional(),
      tds: z.string().optional()
    }),
    document: z.object({
      pan_card: z.string().min(1, "Required"),    
      aadhar_card: z.string().min(1, "Required"), 
      passport: z.string().optional(),
      driving_licence: z.string().optional(),
      other_document: z.string().optional()
    }),
  }),
})