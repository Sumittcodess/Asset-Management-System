import { AssetAssingnmentResponse } from './AssestType';
import { CompanyData } from './CompanyType';
import { DashBoardData } from './DashboardType';
import { SearchProjectResult } from './ProjectType';

export type ApiResponse<T> = {
  success: boolean;
  message?: string;
  data?: T;
};

export type DashboardApiResponse = ApiResponse<DashBoardData>;

export type AssetAssignmentApiResponse = ApiResponse<AssetAssingnmentResponse>;

export type SearchProjectAPIResponse = ApiResponse<SearchProjectResult[]>;

export type CompanyAPIResponse = ApiResponse<CompanyData>;
