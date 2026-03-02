export interface UserProfileData {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  userType: string;
  permissions: string[];
  createdAt: string;
  updatedAt: string;
  __v: number;
}


export interface UserInfoAPIResponse {
  success: boolean;
  data: UserProfileData;
  message?: string;
}


export interface UserProfile {
  firstName: string;
  lastName: string;
  designation: string;
}