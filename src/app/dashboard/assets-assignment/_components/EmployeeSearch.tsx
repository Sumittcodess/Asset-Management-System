"use client"

import React, { useState, useEffect, useRef } from "react"
import { X, Search, Loader2 } from "lucide-react"
import { fetchTeamMembersAction } from "@/action/SearchAction"
import { useDebounce } from "@/hooks/UseDebounce"
import { TeamMemberData } from "@/types/TeamMemberType"

interface EmployeeSearchProps {
  value: string
  onChange: (value: string) => void
  error?: boolean
}

interface SelectedUser {
  id: string
  name: string
}

export default function EmployeeSearch({ value, onChange, error }: EmployeeSearchProps) {
  const [query, setQuery] = useState("")
  const [results, setResults] = useState<TeamMemberData[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [selectedUsers, setSelectedUsers] = useState<SelectedUser[]>([])
   
  const [blockNextSearch, setBlockNextSearch] = useState(false)

  const wrapperRef = useRef<HTMLDivElement>(null)
  const debouncedQuery = useDebounce(query, 500)

  // 1. Sync internal state with external value (Handles Form Resets & Hydration)
  useEffect(() => {
    if (!value) {
      setSelectedUsers([])
      setIsOpen(false)
      setQuery("")
    } else {
      const currentIds = selectedUsers.map((u) => u.id).join(", ")
      if (value !== currentIds) {
        const initialIds = value.split(",").map((id) => id.trim()).filter(Boolean)
        setSelectedUsers(initialIds.map((id) => ({ id, name: id })))
      }
    }
  }, [value])
 
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  // 3. API Fetch Logic
  useEffect(() => {
    const fetchUsers = async () => { 
      if (!debouncedQuery.trim() || blockNextSearch) {
        setResults([])
        setIsOpen(false) 
        if (!debouncedQuery.trim()) setBlockNextSearch(false)
        return
      }

      setIsLoading(true)
      setIsOpen(true)

      try {
        const response = await fetchTeamMembersAction(debouncedQuery)
        if (response.success && response.data) {
          // Filter out users who are already in the selected list
          const unselected = response.data.filter(
            (user) => !selectedUsers.some((selected) => selected.id === user._id)
          )
          setResults(unselected)
        } else {
          setResults([])
        }
      } catch (error) {
        console.error("Error fetching users:", error)
        setResults([])
      } finally {
        setIsLoading(false)
      }
    }

    fetchUsers()
  }, [debouncedQuery, selectedUsers.length, blockNextSearch])

  // 4. Action Handlers
  const handleSelect = (user: TeamMemberData) => {
    // Activate the block to ignore the current debounced search term
    setBlockNextSearch(true)
    
    const newUser = { id: user._id, name: `${user.firstName} ${user.lastName}` }
    const updatedUsers = [...selectedUsers, newUser]

    setSelectedUsers(updatedUsers)
    setQuery("") // Clear input
    setIsOpen(false) // Close dropdown
    onChange(updatedUsers.map((u) => u.id).join(", "))
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // If user starts typing again, we allow searches to happen
    setBlockNextSearch(false)
    setQuery(e.target.value)
  }

  const handleRemove = (idToRemove: string) => {
    const updatedUsers = selectedUsers.filter((user) => user.id !== idToRemove)
    setSelectedUsers(updatedUsers)
    onChange(updatedUsers.map((u) => u.id).join(", "))
  }

  return (
    <div ref={wrapperRef} className="relative w-full flex flex-col gap-1">
      <div
        className={`flex flex-wrap items-center gap-2 w-full rounded-md border bg-white px-3 py-2 text-sm shadow-sm transition-colors focus-within:ring-1 focus-within:ring-blue-400 min-h-[40px] ${
          error ? "border-red-400 focus-within:ring-red-400" : "border-slate-200"
        }`}
      >
        <Search className="h-4 w-4 text-slate-400 shrink-0" />

        {/* Selected User Tags */}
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
          onFocus={() => { if (query.trim()) setIsOpen(true) }}
          placeholder={selectedUsers.length === 0 ? "Search for Employee..." : ""}
          className="flex-1 bg-transparent outline-none min-w-[120px] placeholder:text-slate-400"
        />
      </div>

      {/* Results Dropdown */}
      {isOpen && (
        <div className="absolute top-[calc(100%+4px)] left-0 w-full bg-white border border-slate-200 shadow-lg rounded-md z-[100] max-h-60 overflow-y-auto">
          {isLoading ? (
            <div className="flex items-center justify-center p-4 text-slate-500 text-sm gap-2">
              <Loader2 className="h-4 w-4 animate-spin" /> Fetching Employee...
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
          ) : query.trim() !== "" ? (
            <div className="p-4 text-center text-sm text-slate-500">
              No Employee found.
            </div>
          ) : null}
        </div>
      )}
    </div>
  )
}