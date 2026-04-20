import z from "zod";

// Helper for numeric strings (strict digits)
const optionalNumeric = z.string()
  .regex(/^(\d+(\.\d{1,2})?)?$/, "Must be a valid number")
  .or(z.literal(""));

// Helper for flexible strings (allows empty or text)
const optionalString = z.string().optional().or(z.literal(""));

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
    userType: z.enum(["EMPLOYEE", "ADMIN"]),
    permissions: z.array(z.string()).min(1, "At least one permission is required"),
  }),

  employee: z.object({
    image: optionalString,
    dateOfBirth: z.string().min(1, "Required"),
    gender: z.string().min(1, "Required"),
    designation: z.string()
      .min(1, "Required")
      .regex(/^[a-zA-Z\s\-]+$/, "Invalid characters in designation"),
    dateOfJoining: z.string().min(1, "Required"),

    bankDetails: z
      .object({
        account_holder_name: optionalString.refine(
          (val) => !val || /^[a-zA-Z\s]+$/.test(val),
          { message: "Letters and spaces only" }
        ),
        account_number: optionalString.refine(
          (val) => !val || /^\d+$/.test(val),
          { message: "Numbers only" }
        ),
        ifsc: optionalString.refine(
          (val) => !val || /^[A-Z]{4}0[A-Z0-9]{6}$/.test(val),
          { message: "Invalid IFSC format" }
        ),
        account_type: optionalString,
      })
      .optional()
      .nullable(),

    salary: z
      .object({
        basic_salary: optionalNumeric,
        hra: optionalNumeric,
        da: optionalNumeric,
        special_allowance: optionalNumeric,
        ta: optionalNumeric,
        medical_allowance: optionalNumeric,
        epf: optionalNumeric,
        pt: optionalNumeric,
        // CHANGED: Using optionalString instead of optionalNumeric 
        // to allow backend values like "string" or "N/A"
        tds: optionalString, 
      })
      .optional()
      .nullable(),

    document: z.object({
      pan_card: optionalString,
      aadhar_card: optionalString,
      passport: optionalString,
      driving_licence: optionalString,
      other_document: optionalString
    }),
  }),
});