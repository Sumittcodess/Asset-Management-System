import z from "zod";
import { assetSchema } from "@/validation/AssestFormSchema";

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


export type SearchAssetAPIResponse = {
  success: boolean;
  message: string;
  data?: SearchAssetResult[];
}

export type SearchAssetResult = {
  _id: string;
  name: string;
  code: string;
}

export type AssetAssignment = {
  employeeId: string;
  projectId: string;
  assetId: string;
  assignmentType: "dedicated" | "shared";
}