 
export type FetchedProjectItem = {
  _id: string; 
  projectName: string;
  clientName: string;
  startDate: string;
  endDate: string;
  teamMembers: string[];
  projectStatus: string;
  address: {
    address_line_1: string;
    address_line_2?: string;
    city: string;
    state: string;
    country: string;
    pincode: string;
  };
}


export type MetaData = {
  page?: number;
  limit?: number;
  totalCount?: number;
  total_count?: number; 
  total?: number;
  totalPages?: number;
  total_pages?: number; 
}


export interface ActionResponse<T = undefined> {
  success: boolean;
  message?: string;
  data?: T;
}


export type FetchedEmployeeItem = {
  user: {
    _id: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    userType: string;
    permissions: string[];
    createdAt: string;
  };
  employee?: { 
    _id: string;
    designation: string;
    dateOfJoining: string;
    dateOfBirth: string;
    gender: string;
    image?: string;
    bankDetails?: {
      account_holder_name: string;
      account_number: string;
      ifsc: string;
      account_type: string;
    };
    salary?: {
      basic_salary: string;
      hra: string;
      da: string;
      special_allowance: string;
      ta: string;
      medical_allowance: string;
      epf: string;
      pt: string;
      tds: string;
    };
    document?: {
      pan_card: string;
      aadhar_card: string;
      passport: string;
      driving_licence: string;
      other_document: string;
    };
  } | null;
}


export interface MetaDataInterface {
  page?: number;
  limit?: number;
  totalCount?: number;
  total_count?: number; 
  total?: number;
  totalPages?: number;
  total_pages?: number; 
}


export type PermissionsData = Record<string, string[]>;


export interface ActionResponse<T = undefined> {
  success: boolean;
  message?: string;
  data?: T;
}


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


