"use client"

import { useState, useEffect, useRef } from "react"
import { X, Search, Loader2, Box, Package } from "lucide-react"
import { SearchAssetsAction } from "@/action/SearchAction";
import { useDebounce } from "@/hooks/UseDebounce";
import { SearchAssetResult } from "@/types/AssestType";

interface AssignmentAssetSearchProps {
    value: string;
    onChange: (value: string) => void;
    error?: boolean;
}

interface SelectedAsset {
    id: string;
    name: string;
    code: string;
}

export default function AssignmentAssetSearch({ value, onChange, error }: AssignmentAssetSearchProps) {
    const [query, setQuery] = useState("")
    const [results, setResults] = useState<SearchAssetResult[]>([])
    const [isLoading, setIsLoading] = useState(false)
    const [isOpen, setIsOpen] = useState(false)
    
    // Changed to handle single selection state
    const [selectedAsset, setSelectedAsset] = useState<SelectedAsset | null>(null)
    const [blockNextSearch, setBlockNextSearch] = useState(false)

    const wrapperRef = useRef<HTMLDivElement>(null)
    const debouncedQuery = useDebounce(query, 500)

    // Sync internal state with external value
    useEffect(() => {
        if (value === "") {
            setSelectedAsset(null);
            setQuery("");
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
            // Don't search if we already have an asset selected or if query is empty
            if (!debouncedQuery.trim() || blockNextSearch || selectedAsset) {
                setResults([])
                setIsOpen(false)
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

                setResults(dataToProcess)
            } catch (error) {
                console.error("Error fetching assets:", error)
                setResults([])
            } finally {
                setIsLoading(false)
            }
        }

        fetchAssets()
    }, [debouncedQuery, selectedAsset, blockNextSearch])

    const handleSelect = (asset: SearchAssetResult) => {
        const newAsset: SelectedAsset = {
            id: asset._id,
            name: asset.name,
            code: asset.code
        }
        
        setBlockNextSearch(true)
        setSelectedAsset(newAsset)
        setQuery("") 
        setIsOpen(false)  
        onChange(newAsset.id)
    }

    const handleRemove = (e: React.MouseEvent) => {
        e.stopPropagation(); // Prevent dropdown from flickering open
        setSelectedAsset(null)
        setBlockNextSearch(false)
        onChange("")
    }

    return (
        <div ref={wrapperRef} className="relative w-full flex flex-col gap-1">
            <div
                className={`
                    relative flex items-center min-h-[48px] w-full rounded-xl border bg-white transition-all duration-200
                    ${isOpen && !selectedAsset ? 'ring-2 ring-blue-500/20 border-blue-500' : 'border-slate-200'}
                    ${error ? 'border-red-400 bg-red-50/10' : 'hover:border-slate-300'}
                    ${selectedAsset ? 'bg-slate-50/50 px-3' : 'px-4'}
                    cursor-text
                `}
                onClick={() => !selectedAsset && setIsOpen(true)}
            >
                {selectedAsset ? (
                    // Improved Selected State UI
                    <div className="flex items-center justify-between w-full group animate-in fade-in zoom-in-95 duration-200">
                        <div className="flex items-center gap-3 overflow-hidden">
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600 shadow-sm shadow-blue-200">
                                <Box className="h-4 w-4 text-white" />
                            </div>
                            <div className="flex flex-col overflow-hidden">
                                <span className="text-[12px] font-bold text-slate-900 truncate uppercase tracking-tight">
                                    {selectedAsset.name}
                                </span>
                                <span className="flex items-center gap-1 text-[11px] font-medium text-slate-600">
                                    <Package className="h-3 w-3" /> {selectedAsset.code}
                                </span>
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
                        <Search className={`h-4 w-4 shrink-0 transition-colors ${isOpen ? 'text-blue-500' : 'text-slate-400'}`} />
                        <input
                            type="text"
                            value={query}
                            onChange={(e) => { setBlockNextSearch(false); setQuery(e.target.value); }}
                            onFocus={() => { if (query.trim()) setIsOpen(true) }}
                            placeholder="Search for Asset..."
                            className="flex-1 bg-transparent outline-none px-3 py-2 text-sm placeholder:text-slate-400 text-slate-700"
                        />
                    </>
                )}
            </div>

            {/* Dropdown Menu */}
            {isOpen && !selectedAsset && (
                <div className="absolute top-[calc(100%+6px)] left-0 w-full bg-white border border-slate-200 shadow-xl rounded-xl z-[100] max-h-64 overflow-y-auto animate-in slide-in-from-top-2 duration-200">
                    {isLoading ? (
                        <div className="flex items-center justify-center p-6 text-slate-500 text-sm gap-3">
                            <Loader2 className="h-4 w-4 animate-spin text-blue-500" />
                            <span className="font-medium tracking-wide uppercase text-[10px]">Searching Assets...</span>
                        </div>
                    ) : results.length > 0 ? (
                        <ul className="p-1.5 space-y-1">
                            {results.map((asset: SearchAssetResult) => (
                                <li
                                    key={asset._id}
                                    onClick={() => handleSelect(asset)}
                                    className="px-3 py-2.5 hover:bg-slate-50 rounded-lg cursor-pointer flex items-center justify-between transition-colors group"
                                >
                                    <div className="flex flex-col">
                                        <span className="text-sm font-bold text-slate-700 group-hover:text-blue-600 transition-colors uppercase">
                                            {asset.name}
                                        </span>
                                        <span className="text-[11px] font-medium text-slate-400">
                                            Code: {asset.code}
                                        </span>
                                    </div>
                                    <div className="h-2 w-2 rounded-full bg-slate-200 group-hover:bg-blue-400 transition-colors" />
                                </li>
                            ))}
                        </ul>
                    ) : query.trim() !== "" ? (
                        <div className="p-8 text-center">
                            <p className="text-sm font-bold text-slate-400 italic">No asset found</p>
                            <p className="text-[10px] uppercase tracking-widest text-slate-300 font-black mt-1">Check the asset code or name</p>
                        </div>
                    ) : null}
                </div>
            )}
        </div>
    )
}