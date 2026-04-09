"use client"
import { ChevronLeft, Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"

export function HistoryHeader() {
  const router = useRouter()
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" onClick={() => router.back()} className="rounded-full">
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Assignment History</h1>
          <p className="text-slate-500 text-sm">Review asset movements and logs.</p>
        </div>
      </div>
      <Button variant="outline" className="gap-2"><Download className="h-4 w-4" /> Export</Button>
    </div>
  )
}