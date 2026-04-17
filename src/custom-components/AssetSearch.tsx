"use client"

import React, { useState, useEffect, useRef } from "react"
import { X, Search, Loader2 } from "lucide-react"
import { SearchAssetsAction } from "@/action/SearchAction";
import { useDebounce } from "@/hooks/UseDebounce";
import { SearchAssetResult } from "@/types/AssestType";

interface AssetSearchProps {
    value: string;
    onChange: (value: string) => void;
    error?: boolean;
}

interface SelectedAsset {
    id: string;
    name: string;
}

export default function AssetSearch({ value, onChange, error }: AssetSearchProps) {
    const [query, setQuery] = useState("")
    const [results, setResults] = useState<SearchAssetResult[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [isOpen, setIsOpen] = useState(false)
    const [selectedAssets, setSelectedAssets] = useState<SelectedAsset[]>([])
    const [blockNextSearch, setBlockNextSearch] = useState(false)

    const wrapperRef = useRef<HTMLDivElement>(null)
    const debouncedQuery = useDebounce(query, 500)

    useEffect(() => {
        if (value === "") {
            setSelectedAssets([]);
            setQuery("");
        } else if (value && selectedAssets.length === 0) {
            const initialIds = value.split(',').map(id => id.trim()).filter(Boolean);
            setSelectedAssets(initialIds.map(id => ({ id, name: id })));
        }
    }, [value]);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsOpen(false)
            }
        }
        document.addEventListener("mousedown", handleClickOutside)
        return () => document.removeEventListener("mousedown", handleClickOutside)
    }, [])

    useEffect(() => {
        const fetchAssets = async () => {
            if (!debouncedQuery.trim() || blockNextSearch) {
                setResults([])
                setIsOpen(false)
                // Reset the block once the debounced query finally catches up to the empty string
                if (!debouncedQuery.trim()) setBlockNextSearch(false)
                return
            }

            setIsLoading(true)
            setIsOpen(true)

            try {
                const response = (await SearchAssetsAction(debouncedQuery)) as any;

                let dataToProcess: SearchAssetResult[] = [];
                if (Array.isArray(response)) {
                    dataToProcess = response;
                } else if (response?.success && response?.data) {
                    dataToProcess = response.data;
                }

                const unselected = dataToProcess.filter(
                    (asset: SearchAssetResult) => !selectedAssets.some((selected) => selected.id === asset._id)
                )
                setResults(unselected)
            } catch (error) {
                console.error("Error fetching assets:", error)
                setResults([])
            } finally {
                setIsLoading(false)
            }
        }

        fetchAssets()
    }, [debouncedQuery, selectedAssets])

    const handleSelect = (asset: SearchAssetResult) => {
        const newSelection: SelectedAsset = {
            id: asset._id,
            name: `${asset.name} (${asset.code})`
        }
        const updatedAssets = [...selectedAssets, newSelection]

        setBlockNextSearch(true) // Added block logic
        setSelectedAssets(updatedAssets)
        setQuery("") 
        setIsOpen(false)  
        onChange(updatedAssets.map(u => u.id).join(', '))
    }

    const handleRemove = (idToRemove: string) => {
        const updatedAssets = selectedAssets.filter(asset => asset.id !== idToRemove)
        setSelectedAssets(updatedAssets)
        onChange(updatedAssets.map(u => u.id).join(', '))
    }

    return (
        <div ref={wrapperRef} className="relative w-full flex flex-col gap-1">
            <div
                className={`flex flex-wrap items-center gap-2 w-full rounded-md border bg-white px-3 py-2 text-sm shadow-sm transition-colors focus-within:ring-1 focus-within:ring-blue-400 min-h-[40px] ${error ? 'border-red-400 focus-within:ring-red-400' : 'border-slate-200'}`}
            >
                <Search className="h-4 w-4 text-slate-400 shrink-0" />

                {selectedAssets.map((asset) => (
                    <span
                        key={asset.id}
                        className="flex items-center gap-1 bg-blue-50 text-blue-700 px-2 py-1 rounded-md text-xs font-medium border border-blue-100"
                    >
                        {asset.name}
                        <button
                            type="button"
                            onClick={() => handleRemove(asset.id)}
                            className="text-blue-500 hover:text-blue-700 focus:outline-none ml-1 cursor-pointer"
                        >
                            <X className="h-3 w-3" />
                        </button>
                    </span>
                ))}

                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => { if (query.trim()) setIsOpen(true) }}
                    placeholder={selectedAssets.length === 0 ? "Search for Asset..." : ""}
                    className="flex-1 bg-transparent outline-none min-w-[120px] placeholder:text-slate-400"
                />
            </div>

            {isOpen && (
                <div className="absolute top-[calc(100%+4px)] left-0 w-full bg-white border border-slate-200 shadow-lg rounded-md z-[100] max-h-60 overflow-y-auto">
                    {isLoading ? (
                        <div className="flex items-center justify-center p-4 text-slate-500 text-sm gap-2">
                            <Loader2 className="h-4 w-4 animate-spin" /> Fetching Asset...
                        </div>
                    ) : results.length > 0 ? (
                        <ul className="py-1">
                            {results.map((asset: SearchAssetResult) => (
                                <li
                                    key={asset._id}
                                    onClick={() => handleSelect(asset)}
                                    className="px-4 py-2 hover:bg-slate-50 cursor-pointer flex flex-col transition-colors border-b last:border-0"
                                >
                                    <span className="text-sm font-medium text-slate-900">{asset.name}</span>
                                    <span className="text-xs text-slate-500">Code: {asset.code}</span>
                                </li>
                            ))}
                        </ul>
                    ) : query.trim() !== "" ? (
                        <div className="p-4 text-center text-sm text-slate-500">
                            No Asset found.
                        </div>
                    ) : null}
                </div>
            )}
        </div>
    )
}