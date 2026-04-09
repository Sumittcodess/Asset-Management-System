import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"

interface HistorySearchProps {
  query: string
  setQuery: (val: string) => void
  totalRecords: number
}

export function HistorySearch({ query, setQuery, totalRecords }: HistorySearchProps) {
  return (
    <div className="bg-white p-4 border rounded-xl shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
      <div className="relative w-full md:w-96">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <Input
          placeholder="Search project or Receiver..."
          className="pl-9 bg-white border-slate-200 focus-visible:ring-blue-500 rounded-md w-full"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <div className="text-sm text-slate-500 font-medium">
        Total Records: <span className="text-slate-900">{totalRecords}</span>
      </div>
    </div>
  )
}