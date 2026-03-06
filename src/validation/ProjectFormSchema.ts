import z from "zod";

const isOnlyLetters = (val: string) => /^[a-zA-Z\s]+$/.test(val);

export const projectSchema = z.object({
  projectName: z.string().min(1, "Required").refine(isOnlyLetters, "Project name can only contain letters"),
  clientName: z.string().min(1, "Required").refine(isOnlyLetters, "Client name can only contain letters"),
  startDate: z.string().min(1, "Required"),
  endDate: z.string().min(1, "Required"),
  teamMembers: z.string().min(1, "Required").refine(isOnlyLetters, "Team members can only contain letters"), 
  projectStatus: z.string().min(1, "Required"),
  address: z.object({
    address_line_1: z.string().min(1, "Required"),
    address_line_2: z.string().optional(),
    
    city: z.string()
      .min(1, "Required")
      .refine(isOnlyLetters, "City name can only contain letters"),
      
    state: z.string()
      .min(1, "Required")
      .refine(isOnlyLetters, "State name can only contain letters"),
      
    country: z.string()
      .min(1, "Required")
      .refine(isOnlyLetters, "Country name can only contain letters"),
      
    pincode: z.string().min(1, "Required"),
  })
})