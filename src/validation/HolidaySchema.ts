import { z } from "zod";

export const HolidaySchema = z.object({
  title: z.string().min(1, "Title is required"),
  date: z.string().min(1, "Date is required"),
  type: z.enum(["HOLIDAY", "EVENT", "OTHER"], {
    errorMap: () => ({ message: "Please select a valid type" }),
  }),
  duration: z.enum(["FULL_DAY", "HALF_DAY"], {
    errorMap: () => ({ message: "Select duration" }),
  }),
  userId: z.string().min(1, "User assignment is required"),
  description: z.string().optional(),
});

export type HolidayFormValues = z.infer<typeof HolidaySchema>;