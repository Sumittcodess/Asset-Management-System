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