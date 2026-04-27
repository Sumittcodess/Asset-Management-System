import { assetSchema } from '@/validation/AssestFormSchema';
import z from 'zod';

export type AssetFormType = z.infer<typeof assetSchema>;

export type FetchedAssetItem = {
  _id: string;
  name: string;
  code: string;
  type: string;
  status?: string;
  category: string;
  description: string;
  value: number;
  ownership: {
    ownedBy: string;
    vendor: string;
  };
  siteId?: AssetProjectSiteId;
  projectName?: string;
};

export type AssetProjectSiteId = {
  _id?: string;
  projectName?: string;
};

export type SearchAssetAPIResponse = {
  success: boolean;
  message: string;
  data?: SearchAssetResult[];
};

export type SearchAssetResult = {
  _id: string;
  name: string;
  code: string;
};

export type AssetAssignment = {
  employeeId: string;
  projectId: string;
  assetId: string;
  assignmentType: 'exclusive' | 'shared';
};

export interface AssetAssignmentInput {
  assetId: string;
  data: {
    employeeId: string;
    projectId: string;
    assignmentType: 'exclusive' | 'shared';
  };
}

export interface AssetAssingnmentResponse {
  assignedBy: string;
  toUserId: string;
  projectId: string;
  assetId: string;
  assignmentType: string;
  status: string;
  _id: string;
  assignedAt: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface AssetHistoryItem {
  _id: string;
  assignedBy: { firstName: string; lastName: string };
  toUserId: { firstName: string; lastName: string };
  projectId: { projectName: string };
  assignmentType: string;
  status: string;
  assignedAt: string;
  returnedAt?: string;
}

export interface SelectedViewAsset {
  _id: string;
  name: string;
  code: string;
  description: string;
  type: string;
  category: string;
  value: number;
  ownership: {
    ownedBy: string;
    vendor: string;
  };
  status: string;
  siteId?: AssetProjectSiteId;
  createdAt?: string;
  updatedAt?: string;
  __v?: number;
}
