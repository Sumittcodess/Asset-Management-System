import z from "zod";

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
    userType: z.string(),
    permissions: z.array(z.string()).min(1, "At least one permission is required"), 
  }),
  
  employee: z.object({
    image: z.string().optional(),
    dateOfBirth: z.string().min(1, "Required"), 
    gender: z.string().min(1, "Required"),      
    
    designation: z.string()
      .min(1, "Required")
      .regex(/^[a-zA-Z\s\-]+$/, "Designation cannot contain numbers or special characters"), 
      
    dateOfJoining: z.string().min(1, "Required"),
    
    bankDetails: z.object({
      account_holder_name: z.string()
        .min(1, "Required")
        .regex(/^[a-zA-Z\s]+$/, "Account holder name can only contain letters and spaces"), 
        
      account_number: z.string()
        .min(1, "Required")
        .regex(/^\d+$/, "Account number must contain ONLY numbers"),      
        
      ifsc: z.string()
        .length(11, "IFSC code must be exactly 11 characters") 
        .regex(/^[A-Za-z0-9]+$/, "IFSC code cannot contain special characters or spaces"), 
        
      account_type: z.string().min(1, "Required")         
    }),
    
    salary: z.object({
      basic_salary: z.string().min(1, "Required").regex(/^\d+(\.\d{1,2})?$/, "Must be a valid number"), 
      hra: z.string().min(1, "Required").regex(/^\d+(\.\d{1,2})?$/, "Must be a valid number"),          
      da: z.string().min(1, "Required").regex(/^\d+(\.\d{1,2})?$/, "Must be a valid number"),           
      
      special_allowance: z.string().optional().refine(val => !val || /^\d+(\.\d{1,2})?$/.test(val), "Must be a valid number"),
      ta: z.string().optional().refine(val => !val || /^\d+(\.\d{1,2})?$/.test(val), "Must be a valid number"),
      medical_allowance: z.string().optional().refine(val => !val || /^\d+(\.\d{1,2})?$/.test(val), "Must be a valid number"),
      epf: z.string().optional().refine(val => !val || /^\d+(\.\d{1,2})?$/.test(val), "Must be a valid number"),
      pt: z.string().optional().refine(val => !val || /^\d+(\.\d{1,2})?$/.test(val), "Must be a valid number"),
      tds: z.string().optional().refine(val => !val || /^\d+(\.\d{1,2})?$/.test(val), "Must be a valid number")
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