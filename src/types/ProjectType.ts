
export type ProjectTeamMember = {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
};

export type FetchedProjectItem = {
  _id: string;
  projectName: string;
  clientName: string;
  startDate: string;
  endDate: string;
  teamMembers: ProjectTeamMember[];
  projectStatus: string;
  address: {
    address_line_1: string;
    address_line_2?: string;
    city: string;
    state: string;
    country: string;
    pincode: string;
    latitude: number;
    longitude: number;
    attendanceRadius: number;
  };
}



export type SearchProjectAPIResponse = {
  success: boolean;
  message: string;
  data?: SearchProjectResult[];
}

export type SearchProjectResult = {
  _id: string;
  projectName: string;
  clientName: string;
}