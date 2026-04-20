import { z } from "zod";

export const HolidaySchema = z.object({ 
  title: z.string().min(1, "Title is required"),
  date: z.string().min(1, "Date is required"), 
  type: z.string().min(1, "Type is required"), 
  duration: z.string().default("FULL_DAY"),
  userId: z.string().optional(),
  description: z.string().optional(),
});

export type HolidayFormValues = z.input<typeof HolidaySchema>