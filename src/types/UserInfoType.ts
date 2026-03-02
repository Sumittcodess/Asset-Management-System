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


export type UserInfoAPIResponse = UserProfileData | IAPIErrorResponse;


// export type UserInfoAPIResponse = IAPISuccessResponse<UserProfileData> | IAPIErrorResponse;

export interface IAPISuccessResponse<T> {
  success: true;
  data: T;
  message: string;
}

export interface IAPIErrorResponse {
  success: false;
  message: string;
}


export interface UserProfile {
  firstName: string;
  lastName: string;
  designation: string;
}