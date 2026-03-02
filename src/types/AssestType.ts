import z from "zod";
import { assetSchema } from "@/validation/AssestFormSc";

export type AssetFormType = z.infer<typeof assetSchema>;

export type FetchedAssetItem = {
  _id: string; // Assuming MongoDB id
  name: string;
  code: string;
  type: string;
  status: string;
  category: string;
  description: string;
  value: number;
  ownership: {
    ownedBy: string;
    vendor: string;
  };
  siteId?: string; // Optional
}