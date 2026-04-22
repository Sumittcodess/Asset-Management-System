'use client';

import { useState } from 'react';
import { Briefcase, Trash2, Eye, Loader2, Edit3, Calendar } from 'lucide-react';
import { toast } from 'sonner';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

import { FetchedProjectItem } from '@/types/ProjectType';
import ProjectUpdateForm from './ProjectUpdateForm';
import DeleteDialog from '../../../../custom-components/DeleteDialog';
import { useDeleteProjectQuery } from '@/action/Tanstack/TanQuery/ProjectQuery';

interface ProjectTableProps {
  isLoading: boolean;
  filteredProjects: FetchedProjectItem[];
  onView: (project: FetchedProjectItem) => void;
}

export default function ProjectTable({ isLoading, filteredProjects, onView }: ProjectTableProps) {
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [isUpdateOpen, setIsUpdateOpen] = useState(false);
  const [activeProject, setActiveProject] = useState<FetchedProjectItem | null>(null);

  const { mutateAsync, isPending: isDeleting } = useDeleteProjectQuery();

  const handleUpdateClick = (project: FetchedProjectItem) => {
    setActiveProject(project);
    setIsUpdateOpen(true);
  };

  const confirmDelete = async () => {
    if (!activeProject) return;

    try {
      const response = await mutateAsync(activeProject._id);
      console.log('response: ', response);

      if (response) {
        toast.success(response.message || `Project deleted successfully`);
        setIsDeleteDialogOpen(false);
      } else {
        toast.error('Failed to delete project');
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'An unexpected error occurred');
    } finally {
      setActiveProject(null);
    }
  };

  return (
    <>
      <div className="bg-white md:border border-slate-200 rounded-xl md:shadow-sm overflow-hidden flex flex-col font-sans text-sm">
        {/* DESKTOP TABLE VIEW */}
        <div className="hidden md:block overflow-x-auto">
          <Table className="min-w-[950px]">
            <TableHeader className="bg-slate-50 border-b border-slate-100">
              <TableRow className="hover:bg-transparent">
                <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider pl-6">
                  Project Info
                </TableHead>
                <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">
                  Client / Type
                </TableHead>
                <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">
                  Status
                </TableHead>
                <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">
                  Timeline
                </TableHead>
                <TableHead className="text-right font-medium text-slate-500 h-12 text-xs uppercase tracking-wider pr-6">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-slate-500">
                    <Loader2 className="animate-spin inline mr-2 text-blue-600" /> Loading
                    projects...
                  </TableCell>
                </TableRow>
              ) : filteredProjects.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-slate-500">
                    No projects found.
                  </TableCell>
                </TableRow>
              ) : (
                filteredProjects.map((item) => (
                  <TableRow
                    key={item._id}
                    className="hover:bg-slate-50/50 border-b transition-colors"
                  >
                    <TableCell className="py-4 pl-6">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-blue-50 border border-blue-100 rounded-lg text-blue-600 shadow-sm">
                          <Briefcase className="h-5 w-5" />
                        </div>
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-900">{item.projectName}</span>
                          <span className="text-[12px] text-slate-500 mt-0.5 font-mono bg-slate-100 px-1.5 py-0.5 rounded w-fit">
                            PID-{item._id.slice(-6).toUpperCase()}
                          </span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <span className="text-[14px] text-slate-700 font-medium capitalize">
                          {item.clientName}
                        </span>
                        <span className="text-[12px] text-slate-400 capitalize">
                          Internal Project
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant="outline"
                        className={`font-medium px-2.5 py-0.5 text-[12px] border-transparent capitalize
                        ${
                          item.projectStatus === 'completed'
                            ? 'bg-emerald-50 text-emerald-700'
                            : item.projectStatus === 'in_progress'
                              ? 'bg-blue-50 text-blue-700'
                              : 'bg-orange-50 text-orange-700'
                        }`}
                      >
                        {item.projectStatus?.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-slate-600">
                      <div className="flex flex-col">
                        <span className="text-[13px] font-medium">
                          {new Date(item.startDate).toLocaleDateString()}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          to {new Date(item.endDate).toLocaleDateString()}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="py-4 pr-6 text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onView(item)}
                          className="h-8 px-3 transition-all"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleUpdateClick(item)}
                          className="h-8 px-3 text-green-600 border-green-200 hover:bg-green-50 transition-all"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Update
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setActiveProject(item);
                            setIsDeleteDialogOpen(true);
                          }}
                          className="h-8 px-3 text-red-600 border-red-200 hover:bg-red-50 transition-all"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* MOBILE CARD VIEW */}
        <div className="md:hidden flex flex-col gap-4 p-4">
          {isLoading ? (
            <div className="h-32 flex items-center justify-center text-slate-500">
              <Loader2 className="animate-spin mr-2 text-blue-600" /> Loading...
            </div>
          ) : filteredProjects.length === 0 ? (
            <div className="h-32 flex items-center justify-center text-slate-500">
              No projects found.
            </div>
          ) : (
            filteredProjects.map((item) => (
              <div
                key={item._id}
                className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-4"
              >
                <div className="flex justify-between items-start">
                  <div className="flex gap-3">
                    <div className="p-2 bg-blue-50 border border-blue-100 rounded-lg text-blue-600 h-fit">
                      <Briefcase className="h-5 w-5" />
                    </div>
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-900 text-base">{item.projectName}</span>
                      <span className="text-xs text-slate-500 font-mono mt-0.5 uppercase tracking-tighter">
                        PID-{item._id.slice(-6)}
                      </span>
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className={`font-semibold capitalize border-transparent
                  ${
                    item.projectStatus === 'completed'
                      ? 'bg-emerald-50 text-emerald-700'
                      : item.projectStatus === 'in_progress'
                        ? 'bg-blue-50 text-blue-700'
                        : 'bg-orange-50 text-orange-700'
                  }`}
                  >
                    {item.projectStatus?.replace('_', ' ')}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-3 py-3 border-y border-slate-50">
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase text-slate-400 font-bold">Client</span>
                    <span className="font-medium text-slate-700 truncate">{item.clientName}</span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase text-slate-400 font-bold">Timeline</span>
                    <span className="text-xs font-medium text-slate-600 flex items-center gap-1">
                      <Calendar className="h-3 w-3" />{' '}
                      {new Date(item.startDate).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                      })}{' '}
                      -{' '}
                      {new Date(item.endDate).toLocaleDateString('en-IN', {
                        day: '2-digit',
                        month: 'short',
                      })}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onView(item)}
                    className="flex-1 h-9 gap-1.5"
                  >
                    <Eye className="h-4 w-4" />
                    View
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleUpdateClick(item)}
                    className="flex-1 h-9 gap-1.5 text-green-600 border-green-200"
                  >
                    <Edit3 className="h-4 w-4" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setActiveProject(item);
                      setIsDeleteDialogOpen(true);
                    }}
                    className="h-9 w-10 text-red-600 border-red-200 px-0 flex items-center justify-center"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* --- UPDATE PROJECT DIALOG --- */}
      <ProjectUpdateForm
        isOpen={isUpdateOpen}
        setIsOpen={setIsUpdateOpen}
        activeProject={activeProject}
      />

      {/* --- DELETE CONFIRMATION --- */}
      <DeleteDialog
        isOpen={isDeleteDialogOpen}
        setIsOpen={setIsDeleteDialogOpen}
        title="Delete Project"
        itemName={activeProject?.projectName || ''}
        onConfirm={confirmDelete}
        // Using isDeleting from useMutation instead of local state
        isActionLoading={isDeleting}
      />
    </>
  );
}
