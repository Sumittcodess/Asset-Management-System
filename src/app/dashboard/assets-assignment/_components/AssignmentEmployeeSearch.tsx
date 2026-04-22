'use client';

import React, { useState, useEffect, useRef } from 'react';
import { X, Search, User, Check, Mail } from 'lucide-react';

interface SelectedUser {
  id: string;
  name: string;
  email?: string;
}

interface AssignmentEmployeeSearchProps {
  value: string;
  onChange: (value: string) => void;
  members: any[];
  error?: boolean;
}

export default function AssignmentEmployeeSearch({
  value,
  onChange,
  members,
  error,
}: AssignmentEmployeeSearchProps) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<SelectedUser | null>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Sync internal state with external value
  useEffect(() => {
    if (!value) {
      setSelectedUser(null);
      setQuery('');
    } else if (members.length > 0) {
      const member = members.find((m) => m._id === value);
      if (member) {
        setSelectedUser({
          id: member._id,
          name: `${member.firstName} ${member.lastName}`,
          email: member.email,
        });
      }
    }
  }, [value, members]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredResults = members.filter((user) =>
    `${user.firstName} ${user.lastName}`.toLowerCase().includes(query.toLowerCase())
  );

  const handleSelect = (user: any) => {
    const userData = {
      id: user._id,
      name: `${user.firstName} ${user.lastName}`,
      email: user.email,
    };
    setSelectedUser(userData);
    setQuery('');
    setIsOpen(false);
    onChange(user._id);
  };

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedUser(null);
    onChange('');
    setQuery('');
  };

  return (
    <div ref={wrapperRef} className="relative w-full flex flex-col gap-1">
      <div
        onClick={() => setIsOpen(true)}
        className={`
          relative flex items-center min-h-[48px] w-full rounded-xl border bg-white transition-all duration-200
          ${isOpen && !selectedUser ? 'ring-2 ring-blue-500/20 border-blue-500' : 'border-slate-200'}
          ${error ? 'border-red-400 bg-red-50/10' : 'hover:border-slate-300'}
          ${selectedUser ? 'bg-slate-50/50 px-3' : 'px-4'}
          cursor-text
        `}
      >
        {selectedUser ? (
          // Better Selected State UI
          <div className="flex items-center justify-between w-full group animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center gap-3 overflow-hidden">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600 shadow-sm shadow-blue-200">
                <User className="h-4 w-4 text-white" />
              </div>
              <div className="flex flex-col overflow-hidden">
                <span className="text-[13px] font-bold text-slate-800 truncate">
                  {selectedUser.name}
                </span>
                {selectedUser.email && (
                  <span className="flex items-center gap-1 text-[11px] font-medium text-slate-600 truncate lowercase">
                    <Mail className="h-3 w-3" /> {selectedUser.email}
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
                setQuery(e.target.value);
                setIsOpen(true);
              }}
              onFocus={() => setIsOpen(true)}
              placeholder="Search team members..."
              className="flex-1 bg-transparent outline-none px-3 py-2 text-sm placeholder:text-slate-400 text-slate-700"
            />
          </>
        )}
      </div>

      {isOpen && !selectedUser && (
        <div className="absolute top-[calc(100%+6px)] left-0 w-full bg-white border border-slate-200 shadow-xl rounded-xl z-[100] max-h-[280px] overflow-y-auto animate-in slide-in-from-top-2 duration-200">
          <div className="p-1.5">
            {filteredResults.length > 0 ? (
              <ul className="space-y-0.5">
                {filteredResults.map((user) => (
                  <li
                    key={user._id}
                    onClick={() => handleSelect(user)}
                    className="px-3 py-2.5 rounded-lg cursor-pointer flex items-center justify-between transition-all hover:bg-slate-50 group"
                  >
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-slate-700 group-hover:text-blue-600 transition-colors">
                        {user.firstName} {user.lastName}
                      </span>
                      <span className="text-[11px] text-slate-600 font-medium lowercase tracking-wide">
                        {user.email}
                      </span>
                    </div>
                    <div className="h-2 w-2 rounded-full bg-slate-200 group-hover:bg-blue-400 transition-colors" />
                  </li>
                ))}
              </ul>
            ) : (
              <div className="p-8 text-center">
                <p className="text-sm font-bold text-slate-400 italic">
                  {members.length === 0 ? 'Select a project first' : 'No matching members'}
                </p>
                <p className="text-[10px] uppercase tracking-widest text-slate-300 font-black mt-1">
                  {members.length === 0 ? 'Team list is currently empty' : 'Try a different name'}
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
