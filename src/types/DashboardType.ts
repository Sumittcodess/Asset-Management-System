export interface DashBoardData {
  employees: Employees;
  projects: Projects;
  assets: Assets;
  attendance: Attendance;
}

export interface Employees {
  total: number;
  assignedToProjects: number;
}

export interface Projects {
  total: number;
  active: number;
  recent: RecentProjects[];
}

export interface RecentProjects {
  projectName: string;
  latitude?: number;
  longitude?: number;
  city: string;
  state: string;
  country: string;
}

export interface Assets {
  total: number;
  available: number;
  inUse: number;
  assigned: number;
}

export interface Attendance {
  presentToday: number;
  absentToday: number;
  presentUsers: any[];
  absentUsers: AbsentUser[];
}

export interface AbsentUser {
  _id: string;
  firstName: string;
  lastName: string;
}
