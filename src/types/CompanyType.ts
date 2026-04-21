export interface CompanyApiResponse {
  success: boolean;
  data: CompanyData;
}

export interface CompanyData {
  _id: string;
  companyName: string;
  logoUrl: string;
  address: Address[];
  contactDetails: ContactDetails;
  supportDetails: SupportDetails;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

export interface Address {
  country: string;
  state: string;
  city: string;
  address_line_1: string;
  address_line_2: string;
  pincode: string;
  latitude: string;
  longitude: string;
  attendanceRadius: string;
  isDefault: boolean;
  _id: string;
}

export interface ContactDetails {
  email: string;
  phone: string;
  website: string;
  _id: string;
}

export interface SupportDetails {
  supportEmail: string;
  supportPhone: string;
  _id: string;
}
