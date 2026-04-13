export interface DashboardStats {
  employees: { total: number; assignedToProjects: number };
  projects: { 
    total: number; 
    active: number; 
    recent: Array<{ projectName: string; city: string; state: string; country: string }> 
  };
  assets: { total: number; available: number; inUse: number; assigned: number };
  attendance: { 
    presentToday: number; 
    absentToday: number;
    presentUsers: Array<{ _id: string; firstName: string; lastName: string }>;
    absentUsers: Array<{ _id: string; firstName: string; lastName: string }>;
  };
}