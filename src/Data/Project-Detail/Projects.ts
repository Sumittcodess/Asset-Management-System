export type Project = {
  id: string;
  name: string;
  status: 'Planning' | 'In Progress' | 'On Hold' | 'Completed';
  progress: number; // 0 to 100
  location: string;
  lead: string; // Employee Name
  startDate: string;
  dueDate: string;
  budget: string;
};

export const globalProjects: Project[] = [
  {
    id: 'PRJ-001',
    name: 'Skyline Height Towers',
    status: 'In Progress',
    progress: 45,
    location: 'Downtown, Sector 4',
    lead: 'Rajesh Kumar',
    startDate: '2023-06-01',
    dueDate: '2025-12-01',
    budget: '$12M',
  },
  {
    id: 'PRJ-002',
    name: 'Highway 44 Expansion',
    status: 'In Progress',
    progress: 72,
    location: 'North District',
    lead: 'Suresh Patel',
    startDate: '2023-01-15',
    dueDate: '2024-08-30',
    budget: '$8.5M',
  },
  {
    id: 'PRJ-003',
    name: 'City Center Mall',
    status: 'Planning',
    progress: 10,
    location: 'West End',
    lead: 'Priya Sharma',
    startDate: '2024-03-01',
    dueDate: '2026-05-20',
    budget: '$22M',
  },
  {
    id: 'PRJ-004',
    name: 'River Bridge Repair',
    status: 'On Hold',
    progress: 30,
    location: 'East River Crossing',
    lead: 'Amit Singh',
    startDate: '2023-11-10',
    dueDate: '2024-04-15',
    budget: '$1.2M',
  },
  {
    id: 'PRJ-005',
    name: 'Green Valley Housing',
    status: 'Completed',
    progress: 100,
    location: 'Suburbs, Phase 2',
    lead: "John D'souza",
    startDate: '2022-02-01',
    dueDate: '2023-12-15',
    budget: '$5M',
  },
];
