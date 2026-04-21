'use client';

import React, { useState, useEffect, useRef } from 'react';
import { X, Search, Loader2, Briefcase, Building2 } from 'lucide-react';
import { SearchProjectsAction } from '@/action/SearchAction';
import { useDebounce } from '@/hooks/UseDebounce';
import { SearchProjectResult } from '@/types/ProjectType';

interface AssignmentProjectSearchProps {
  value: string;
  onChange: (value: string, projectData?: any) => void;
  error?: boolean;
}

interface SelectedProject {
  id: string;
  name: string;
  client?: string;
}

export default function AssignmentProjectSearch({
  value,
  onChange,
  error,
}: AssignmentProjectSearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchProjectResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedProject, setSelectedProject] = useState<SelectedProject | null>(null);

  const [blockNextSearch, setBlockNextSearch] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const debouncedQuery = useDebounce(query, 500);

  useEffect(() => {
    if (value === '') {
      setSelectedProject(null);
      setQuery('');
    }
  }, [value]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const fetchProjects = async () => {
      if (blockNextSearch || selectedProject) {
        setResults([]);
        setIsOpen(false);
        return;
      }
      if (!debouncedQuery.trim() && !isOpen) {
        setResults([]);
        return;
      }

      setIsLoading(true);
      setIsOpen(true);
      try {
        const response = (await SearchProjectsAction(debouncedQuery)) as any;
        let dataToProcess: SearchProjectResult[] = [];

        if (Array.isArray(response)) {
          dataToProcess = response;
        } else if (response?.success && response?.data) {
          dataToProcess = response.data;
        } else if (response?.items) {
          dataToProcess = response.items;
        }

        setResults(dataToProcess);
      } catch (error) {
        console.error('Error fetching projects:', error);
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProjects();
  }, [debouncedQuery, selectedProject, blockNextSearch, isOpen]);

  const handleSelect = (project: SearchProjectResult) => {
    const newProject: SelectedProject = {
      id: project._id,
      name: project.projectName,
      client: project.clientName,
    };

    setBlockNextSearch(true);
    setSelectedProject(newProject);
    setQuery('');
    setIsOpen(false);
    onChange(newProject.id, project);
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent re-opening dropdown
    setSelectedProject(null);
    setBlockNextSearch(false);
    onChange('', null);
  };

  return (
    <div ref={wrapperRef} className="relative w-full flex flex-col gap-1">
      <div
        className={`
        relative flex items-center min-h-[48px] w-full rounded-xl border bg-white transition-all duration-200
        ${isOpen && !selectedProject ? 'ring-2 ring-blue-500/20 border-blue-500' : 'border-slate-200'}
        ${error ? 'border-red-400 bg-red-50/10' : 'hover:border-slate-300'}
        ${selectedProject ? 'bg-slate-50/50 px-3' : 'px-4'}
      `}
      >
        {selectedProject ? (
          // Better Selected State UI
          <div className="flex items-center justify-between w-full group animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600 shadow-sm shadow-blue-200">
                <Briefcase className="h-4 w-4 text-white" />
              </div>
              <div className="flex flex-col overflow-hidden">
                <span className="text-[13px] font-bold text-slate-800 truncate">
                  {selectedProject.name}
                </span>
                {selectedProject.client && (
                  <span className="flex items-center gap-1 text-[11px] font-medium text-slate-600">
                    <Building2 className="h-3 w-3" /> {selectedProject.client}
                  </span>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={handleRemove}
              className="flex h-7 w-7 items-center justify-center rounded-full hover:bg-slate-200/70 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : (
          // Input State UI
          <>
            <Search
              className={`h-4 w-4 shrink-0 transition-colors ${isOpen ? 'text-blue-500' : 'text-slate-400'}`}
            />
            <input
              type="text"
              value={query}
              onChange={(e) => {
                setBlockNextSearch(false);
                setQuery(e.target.value);
              }}
              onFocus={() => setIsOpen(true)}
              placeholder="Search for Project..."
              className="flex-1 bg-transparent outline-none px-3 py-2 text-sm placeholder:text-slate-400 text-slate-700"
            />
          </>
        )}
      </div>

      {/* Dropdown Menu */}
      {isOpen && !selectedProject && (
        <div className="absolute top-[calc(100%+6px)] left-0 w-full bg-white border border-slate-200 shadow-xl rounded-xl z-[100] max-h-64 overflow-y-auto animate-in slide-in-from-top-2 duration-200">
          {isLoading ? (
            <div className="flex items-center justify-center p-6 text-slate-500 text-sm gap-3">
              <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
              <span className="font-medium tracking-wide uppercase text-[10px]">
                Fetching Projects...
              </span>
            </div>
          ) : results.length > 0 ? (
            <ul className="p-1.5 space-y-1">
              {results.map((project: SearchProjectResult) => (
                <li
                  key={project._id}
                  onClick={() => handleSelect(project)}
                  className="px-3 py-2.5 hover:bg-slate-50 rounded-lg cursor-pointer flex items-center justify-between transition-colors group"
                >
                  <div className="flex flex-col">
                    <span className="text-[13px] font-bold text-slate-700 group-hover:text-blue-600 transition-colors">
                      {project.projectName}
                    </span>
                    <span className="text-[11px] font-medium text-slate-600">
                      Client: {project.clientName}
                    </span>
                  </div>
                  <div className="h-2 w-2 rounded-full bg-slate-200 group-hover:bg-blue-400 transition-colors" />
                </li>
              ))}
            </ul>
          ) : query.trim() !== '' ? (
            <div className="p-8 text-center">
              <p className="text-sm font-bold text-slate-400 italic">No project found</p>
              <p className="text-[10px] uppercase tracking-widest text-slate-300 font-black mt-1">
                Try a different keyword
              </p>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
