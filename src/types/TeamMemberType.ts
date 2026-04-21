export interface TeamMemberData {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

export interface TeamMemberAPIResponse {
  success: boolean;
  message: string;
  data?: TeamMemberData[];
}
