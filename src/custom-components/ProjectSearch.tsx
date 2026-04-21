'use client';

import React, { useState, useEffect, useRef } from 'react';
import { X, Search, Loader2 } from 'lucide-react';
import { SearchProjectsAction } from '@/action/SearchAction';
import { useDebounce } from '@/hooks/UseDebounce';
import { SearchProjectResult } from '@/types/ProjectType';

interface ProjectSearchProps {
  value: string;
  onChange: (value: string) => void;
  error?: boolean;
}

interface SelectedProject {
  id: string;
  name: string;
}

export default function ProjectSearch({ value, onChange, error }: ProjectSearchProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchProjectResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedProjects, setSelectedProjects] = useState<SelectedProject[]>([]);

  const [blockNextSearch, setBlockNextSearch] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const debouncedQuery = useDebounce(query, 500);

  useEffect(() => {
    if (value === '') {
      // When parent calls reset(), clear the internal tags
      setSelectedProjects([]);
      setQuery('');
    } else if (value && selectedProjects.length === 0) {
      const initialIds = value
        .split(',')
        .map((id) => id.trim())
        .filter(Boolean);
      setSelectedProjects(initialIds.map((id) => ({ id, name: id })));
    }
  }, [value, selectedProjects.length]);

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
      if (blockNextSearch) {
        return;
      }

      setIsLoading(true);
      setIsOpen(true);

      try {
        // Now calling API even if debouncedQuery is ""
        const response = (await SearchProjectsAction(debouncedQuery)) as any;
        let dataToProcess: SearchProjectResult[] = [];

        if (Array.isArray(response)) {
          dataToProcess = response;
        } else if (response?.success && response?.data) {
          dataToProcess = response.data;
        } else if (response?.items) {
          dataToProcess = response.items;
        }

        const unselected = dataToProcess.filter(
          (project: SearchProjectResult) =>
            !selectedProjects.some((selected) => selected.id === project._id)
        );

        setResults(unselected);
      } catch (error) {
        console.error('Error fetching projects:', error);
        setResults([]);
      } finally {
        setIsLoading(false);
        // Reset block search so user can search again after selecting/typing
        setBlockNextSearch(false);
      }
    };

    fetchProjects();
  }, [debouncedQuery, selectedProjects]);

  const handleSelect = (project: SearchProjectResult) => {
    const newProject: SelectedProject = {
      id: project._id,
      name: project.projectName,
    };
    const updatedProjects = [...selectedProjects, newProject];

    setBlockNextSearch(true);
    setSelectedProjects(updatedProjects);
    setQuery('');
    setIsOpen(false);
    onChange(updatedProjects.map((p) => p.id).join(', '));
  };

  const handleRemove = (idToRemove: string) => {
    const updatedProjects = selectedProjects.filter((p) => p.id !== idToRemove);
    setSelectedProjects(updatedProjects);
    onChange(updatedProjects.map((p) => p.id).join(', '));
  };

  return (
    <div ref={wrapperRef} className="relative w-full flex flex-col gap-1">
      <div
        className={`flex flex-wrap items-center gap-2 w-full rounded-md border bg-white px-3 py-2 text-sm shadow-sm transition-colors focus-within:ring-1 focus-within:ring-blue-400 min-h-[40px] ${
          error ? 'border-red-400 focus-within:ring-red-400' : 'border-slate-200'
        }`}
      >
        <Search className="h-4 w-4 text-slate-400 shrink-0" />

        {/* Selected Items (Badges) */}
        {selectedProjects.map((project) => (
          <span
            key={project.id}
            className="flex items-center gap-1 bg-blue-50 text-blue-700 px-2 py-1 rounded-md text-xs font-medium border border-blue-100"
          >
            {project.name}
            <button
              type="button"
              onClick={() => handleRemove(project.id)}
              className="text-blue-500 hover:text-blue-700 focus:outline-none ml-1"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}

        {/* Text Input */}
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setBlockNextSearch(false);
            setQuery(e.target.value);
          }}
          onFocus={() => {
            setIsOpen(true);
          }}
          placeholder={selectedProjects.length === 0 ? 'Search for Project...' : ''}
          className="flex-1 bg-transparent outline-none min-w-[120px] placeholder:text-slate-400"
        />
      </div>

      {/* Results Dropdown */}
      {isOpen && (
        <div className="absolute top-[calc(100%+4px)] left-0 w-full bg-white border border-slate-200 shadow-lg rounded-md z-[100] max-h-60 overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center p-4 text-slate-500 text-sm gap-2">
              <Loader2 className="h-4 w-4 animate-spin" /> Fetching Project...
            </div>
          ) : results.length > 0 ? (
            <ul className="py-1">
              {results.map((project: SearchProjectResult) => (
                <li
                  key={project._id}
                  onClick={() => handleSelect(project)}
                  className="px-4 py-2 hover:bg-slate-50 cursor-pointer flex flex-col transition-colors border-b last:border-0"
                >
                  <span className="text-sm font-medium text-slate-900">{project.projectName}</span>
                  <span className="text-xs text-slate-500">Client: {project.clientName}</span>
                </li>
              ))}
            </ul>
          ) : query.trim() !== '' ? (
            <div className="p-4 text-center text-sm text-slate-500 font-medium">
              No Project found.
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}
