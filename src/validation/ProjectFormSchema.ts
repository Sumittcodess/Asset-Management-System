import z from "zod";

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
    city: z.string().min(1, "Required"),
    state: z.string().min(1, "Required"),
    country: z.string().min(1, "Required"),
    pincode: z.string().min(1, "Required"),
  })
})