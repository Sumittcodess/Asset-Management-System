'use client';

import React, { useState } from 'react';
import { Search } from 'lucide-react';
import { Input } from '@/components/ui/input';

// Components
import ProjectFormDialog from './ProjectFormDialog';
import ProjectViewDialog from './ProjectViewDialog';
import ProjectTable from './ProjectTable';
import PaginationFooter from '@/custom-components/PaginationFooter';
import { useProjectQuery } from '@/action/Tanstack/TanQuery/ProjectQuery';

export default function ProjectPage() {
  const [page, setPage] = useState<number>(1);
  const [limit] = useState<number>(10);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus] = useState('all');

  const [isViewDialogOpen, setIsViewDialogOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<any>(null);

  const { data, isLoading, refetch } = useProjectQuery(page, limit);

  const rawData = data?.data?.success !== undefined ? data.data : data;
  const projects = rawData?.items || rawData?.data?.items || [];
  const meta = rawData?.meta || rawData?.data?.meta || null;

  const formatDate = (dateString?: string) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  };

  // 3. Filter the derived projects array
  const filteredProjects = projects.filter((project: any) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      project.projectName?.toLowerCase().includes(query) ||
      project.clientName?.toLowerCase().includes(query) ||
      project._id?.toLowerCase().includes(query);
    const matchesStatus = filterStatus === 'all' || project.projectStatus === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6 px-4 md:px-6 pb-10 font-sans">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-2">
        <div className="flex flex-col">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Project Management</h1>
          <p className="text-slate-500 text-sm mt-1">
            Track projects lifecycle and workforce assignments.
          </p>
        </div>
        <ProjectFormDialog onSuccess={() => refetch()} />
      </div>

      <ProjectViewDialog
        selectedProject={selectedProject}
        isOpen={isViewDialogOpen}
        setIsOpen={setIsViewDialogOpen}
        formatDate={formatDate}
      />

      <div className="relative w-full md:w-96">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <Input
          placeholder="Search projects..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 bg-slate-50/50 border-slate-200 focus-visible:ring-blue-500 rounded-lg w-full h-10 text-sm"
        />
      </div>

      <div className="space-y-4">
        <ProjectTable
          isLoading={isLoading}
          filteredProjects={filteredProjects}
          onView={(project: any) => {
            setSelectedProject(project);
            setIsViewDialogOpen(true);
          }}
        />

        <div className="pt-2">
          <PaginationFooter
            isLoading={isLoading}
            meta={meta}
            page={page}
            limit={limit}
            onPrev={() => setPage((p) => p - 1)}
            onNext={() => setPage((p) => p + 1)}
          />
        </div>
      </div>
    </div>
  );
}
