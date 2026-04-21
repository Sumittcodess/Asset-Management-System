import { z } from 'zod';

export const assignmentSchema = z.object({
  assetId: z.string().min(1, 'Asset is required'),
  employeeId: z.string().min(1, 'Employee is required'),
  projectId: z.string().min(1, 'Project is required'),
  assignmentType: z.enum(['exclusive', 'shared']),
});
