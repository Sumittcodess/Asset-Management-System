import z from "zod";

export const assetSchema = z.object({
  name: z.string().min(1, "Required"),
  code: z.string().min(1, "Required"),
  type: z.string().min(1, "Required"),
  status: z.string().min(1, "Required"),
  category: z.string().min(1, "Required"),
  description: z.string().optional(),
  value: z.number().min(0, "Must be a positive number"),
  ownership: z.object({
    ownedBy: z.string().min(1, "Required"),
    vendor: z.string().optional(),
  }),
  siteId: z.string().optional(),
})