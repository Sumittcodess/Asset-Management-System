"use client"

import { useEffect, useState, useCallback } from "react"
import { format, subMonths } from "date-fns"
import { CalendarIcon, Loader2, Search, Settings2 } from "lucide-react"
import { toast } from "sonner"
import { RangeCalendar, Button as HeroButton } from "@heroui/react"
import { parseDate } from "@internationalized/date"

// ACTIONS
import { fetchAttendanceAction } from "@/action/AttendanceAction"
import { Button } from "@/components/ui/button" // Keeping your shadcn button for the search row

export default function AttendancePage() {
  const today = new Date();
  const lastMonth = subMonths(today, 1);

  // 1. Logic: Syncing HeroUI state with your API strings
  const [apiDates, setApiDates] = useState({
    start: format(lastMonth, "yyyy-MM-dd"),
    end: format(today, "yyyy-MM-dd"),
  });

  // This state controls the actual HeroUI Calendar component
  const [calendarValue, setCalendarValue] = useState({
    start: parseDate(format(lastMonth, "yyyy-MM-dd")),
    end: parseDate(format(today, "yyyy-MM-dd")),
  });

  const [loading, setLoading] = useState(false);
  const [attendanceData, setAttendanceData] = useState<any[]>([]);

  // 2. The API Caller
  const fetchLogs = useCallback(async (start: string, end: string) => {
    setLoading(true);
    try {
      const res = await fetchAttendanceAction(null, start, end, 1, 10);
      if (res?.success) {
        setAttendanceData(res.data || []);
      } else {
        toast.error(res?.message || "Failed to fetch records");
      }
    } catch (error) {
      toast.error("An error occurred");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchLogs(apiDates.start, apiDates.end);
  }, [fetchLogs]);

  // 3. Proper Selection Logic for your RangeCalendar
  const handleRangeChange = (newRange: any) => {
    setCalendarValue(newRange);
    if (newRange.start && newRange.end) {
      setApiDates({
        start: newRange.start.toString(), // Converts HeroUI date to "yyyy-MM-dd"
        end: newRange.end.toString(),
      });
    }
  };

  return (
    <div className="space-y-8 px-6 py-10 max-w-[1200px] mx-auto">
      {/* HEADER */}
      <div className="flex justify-between items-end border-b pb-6">
        <div className="space-y-1">
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Site Attendance</h1>
          <p className="text-slate-500 font-medium">
            Currently viewing: <span className="text-blue-600">{apiDates.start}</span> to <span className="text-blue-600">{apiDates.end}</span>
          </p>
        </div>
        <Button 
          onClick={() => fetchLogs(apiDates.start, apiDates.end)}
          disabled={loading}
          className="bg-blue-600 hover:bg-blue-700 text-white gap-2 px-8 shadow-lg"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          Refresh Data
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* LEFT SIDE: YOUR LIBRARY CODE CALENDAR */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-white p-4 rounded-2xl border shadow-sm">
            <h3 className="text-sm font-bold text-slate-400 uppercase mb-4 flex items-center gap-2">
               <Settings2 className="h-4 w-4" /> Select Range
            </h3>
            {/* --- USING YOUR PROVIDED LIBRARY STRUCTURE --- */}
            <RangeCalendar 
              aria-label="Attendance range" 
              firstDayOfWeek="mon"
              value={calendarValue}
              onChange={handleRangeChange}
            >
              <RangeCalendar.Header>
                <RangeCalendar.NavButton slot="previous" />
                <RangeCalendar.Heading className="font-bold text-slate-800" />
                <RangeCalendar.NavButton slot="next" />
              </RangeCalendar.Header>
              <RangeCalendar.Grid>
                <RangeCalendar.GridHeader>
                  {(day) => (
                    <RangeCalendar.HeaderCell className="text-slate-400 font-bold">
                      {day}
                    </RangeCalendar.HeaderCell>
                  )}
                </RangeCalendar.GridHeader>
                <RangeCalendar.GridBody>
                  {(date) => <RangeCalendar.Cell date={date} />}
                </RangeCalendar.GridBody>
              </RangeCalendar.Grid>
            </RangeCalendar>
          </div>
        </div>

        {/* RIGHT SIDE: RESULTS AREA */}
        <div className="lg:col-span-8">
          <div className="min-h-[500px] rounded-2xl border-2 border-dashed border-slate-100 bg-slate-50/30 flex items-center justify-center">
            {loading ? (
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                <p className="text-slate-500 font-medium">Syncing Logs...</p>
              </div>
            ) : (
              <div className="w-full p-6 text-center">
                {attendanceData.length > 0 ? (
                  <div className="bg-white border rounded-xl p-10 shadow-sm space-y-3">
                    <div className="h-12 w-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto">
                      <Search className="h-6 w-6" />
                    </div>
                    <h2 className="text-xl font-bold text-slate-900">{attendanceData.length} Logs Found</h2>
                    <p className="text-slate-500">The attendance records for the selected period are ready.</p>
                  </div>
                ) : (
                  <p className="text-slate-400 italic">No records found. Please adjust the calendar on the left.</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}