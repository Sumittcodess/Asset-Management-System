'use client';

import React, { useState, useEffect, useRef } from 'react';
import { X, Search, Loader2 } from 'lucide-react';
import { fetchTeamMembersAction } from '@/action/SearchAction';
import { useDebounce } from '@/hooks/UseDebounce';
import { TeamMemberData } from '@/types/TeamMemberType';

interface TeamMemberSelectProps {
  value: string;
  onChange: (value: string) => void;
  error?: boolean;
}

interface SelectedUser {
  id: string;
  name: string;
}

export default function TeamMemberSelect({ value, onChange, error }: TeamMemberSelectProps) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<TeamMemberData[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<SelectedUser[]>([]);

  const wrapperRef = useRef<HTMLDivElement>(null);
  const [blockNextSearch, setBlockNextSearch] = useState(false);
  const debouncedQuery = useDebounce(query, 500);

  // 1. Sync with parent value
  useEffect(() => {
    if (!value) {
      setSelectedUsers([]);
      setQuery('');
    } else if (value && selectedUsers.length === 0) {
      const initialIds = value
        .split(',')
        .map((id) => id.trim())
        .filter(Boolean);
      setSelectedUsers(initialIds.map((id) => ({ id, name: id })));
    }
  }, [value, selectedUsers.length]);

  // 2. Handle click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // 3. API Fetch Logic
  useEffect(() => {
    const fetchUsers = async () => {
      // BLOCK logic incorporated here
      if (!debouncedQuery.trim() || blockNextSearch) {
        setResults([]);
        setIsOpen(false);
        if (!debouncedQuery.trim()) setBlockNextSearch(false);
        return;
      }

      setIsLoading(true);
      setIsOpen(true);

      try {
        const response = await fetchTeamMembersAction(debouncedQuery);
        if (response.success && response.data) {
          const unselected = response.data.filter(
            (user) => !selectedUsers.some((selected) => selected.id === user._id)
          );
          setResults(unselected);
        } else {
          setResults([]);
        }
      } catch (error) {
        console.error('Error fetching users:', error);
        setResults([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUsers();
  }, [debouncedQuery, selectedUsers, blockNextSearch]);

  // 4. Handlers
  const handleSelect = (user: TeamMemberData) => {
    // Activate block to ignore current debounced term
    setBlockNextSearch(true);

    const newUser = { id: user._id, name: `${user.firstName} ${user.lastName}` };
    const updatedUsers = [...selectedUsers, newUser];

    setSelectedUsers(updatedUsers);
    setQuery('');
    setIsOpen(false);
    onChange(updatedUsers.map((u) => u.id).join(', '));
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setBlockNextSearch(false); // Unblock on new typing
    setQuery(e.target.value);
  };

  const handleRemove = (idToRemove: string) => {
    const updatedUsers = selectedUsers.filter((user) => user.id !== idToRemove);
    setSelectedUsers(updatedUsers);
    onChange(updatedUsers.map((u) => u.id).join(', '));
  };

  return (
    <div ref={wrapperRef} className="relative w-full flex flex-col gap-1">
      <div
        className={`flex flex-wrap items-center gap-2 w-full rounded-md border bg-white px-3 py-2 text-sm shadow-sm transition-colors focus-within:ring-1 focus-within:ring-blue-400 min-h-[40px] ${error ? 'border-red-400 focus-within:ring-red-400' : 'border-slate-200'}`}
      >
        <Search className="h-4 w-4 text-slate-400 shrink-0" />

        {selectedUsers.map((user) => (
          <span
            key={user.id}
            className="flex items-center gap-1 bg-blue-50 text-blue-700 px-2 py-1 rounded-md text-xs font-medium border border-blue-100"
          >
            {user.name}
            <button
              type="button"
              onClick={() => handleRemove(user.id)}
              className="text-blue-500 hover:text-blue-700 focus:outline-none ml-1 cursor-pointer"
            >
              <X className="h-3 w-3" />
            </button>
          </span>
        ))}

        <input
          type="text"
          value={query}
          onChange={handleInputChange}
          onFocus={() => {
            if (query.trim() && !blockNextSearch) setIsOpen(true);
          }}
          placeholder={selectedUsers.length === 0 ? 'Search for team members...' : ''}
          className="flex-1 bg-transparent outline-none min-w-[120px] placeholder:text-slate-400"
        />
      </div>

      {isOpen && (
        <div className="absolute top-[calc(100%+4px)] left-0 w-full bg-white border border-slate-200 shadow-lg rounded-md z-50 max-h-60 overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center p-4 text-slate-500 text-sm gap-2">
              <Loader2 className="h-4 w-4 animate-spin" /> Fetching users...
            </div>
          ) : results.length > 0 ? (
            <ul className="py-1">
              {results.map((user) => (
                <li
                  key={user._id}
                  onClick={() => handleSelect(user)}
                  className="px-4 py-2 hover:bg-slate-50 cursor-pointer flex flex-col transition-colors border-b last:border-0"
                >
                  <span className="text-sm font-medium text-slate-900">
                    {user.firstName} {user.lastName}
                  </span>
                  <span className="text-xs text-slate-500">{user.email}</span>
                </li>
              ))}
            </ul>
          ) : query.trim() !== '' ? (
            <div className="p-4 text-center text-sm text-slate-500">No team members found.</div>
          ) : null}
        </div>
      )}
    </div>
  );
}
