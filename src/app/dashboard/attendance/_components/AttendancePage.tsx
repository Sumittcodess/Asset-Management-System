"use client";

import { useState, useEffect } from "react";
import { Loader2, CalendarCheck, Search, ListFilter, UserCheck, UserX, Plane, Calendar as CalendarIcon, Users } from "lucide-react";
import { toast } from "sonner";
import Link from "next/link";

import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";

import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { fetchAttendanceAction } from "@/action/AttendanceAction";
import { fetchTeamMembersAction } from "@/action/SearchAction";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import HolidayEventForm from "./HolidayEventForm";

const schema = z.object({
  start: z.string().min(1),
  end: z.string().min(1),
});

type FormData = z.infer<typeof schema>;

export default function AttendancePage() {
  const [loading, setLoading] = useState(false);
  const [calendarEvents, setCalendarEvents] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [users, setUsers] = useState<any[]>([]);
  const [selectedUser, setSelectedUser] = useState<any>(null);

  // Unified Modal State
  const [isListModalOpen, setIsListModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"PRESENT" | "ABSENT" | "LEAVE">("PRESENT");
  const [modalDayData, setModalDayData] = useState<any>(null);

  const getInitialDates = () => {
    const today = new Date();
    const lastMonth = new Date();
    lastMonth.setMonth(today.getMonth() - 1);
    return {
      end: today.toISOString().split("T")[0],
      start: lastMonth.toISOString().split("T")[0],
    };
  };

  const { handleSubmit, setValue, watch, getValues } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: getInitialDates(),
  });

  const start = watch("start");
  const end = watch("end");

  // --- 1. INITIAL FETCH ON MOUNT ---
  useEffect(() => {
    onSubmit(getValues());
  }, []);

  // --- 2. DEBOUNCED USER SEARCH ---
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 500);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const fetchUsers = async () => {
      if (!debouncedSearch) return setUsers([]);
      const res = await fetchTeamMembersAction(debouncedSearch);
      setUsers(res?.data || []);
    };
    fetchUsers();
  }, [debouncedSearch]);

  const handleSelectUser = (user: any) => {
    setSelectedUser(user);
    setSearch(`${user.firstName} ${user.lastName}`);
    setUsers([]);
  };

  // --- 3. EVENT MAPPING (INCLUDING HOLIDAYS) ---
  const mapToEvents = (data: any[]) => {
    const events: any[] = [];
    data.forEach((day) => {
      const date = day.date.split("T")[0];

      // HOLIDAY LOGIC
      if (day.flags?.isHoliday) {
        events.push({
          date,
          display: 'background',
          backgroundColor: "#eff6ff",
        });

        const holidayTitle = day.events && day.events.length > 0 
          ? day.events[0].title 
          : "Public Holiday";

        events.push({
          title: `${holidayTitle}`,
          date,
          extendedProps: { type: 'HOLIDAY', fullDayData: day },
          backgroundColor: "#155dfc96",
          textColor: "#ffffff",
          borderColor: "#c4d6fe",
          allDay: true
        });
      }

      // ATTENDANCE LOGIC
      if (day.summary.present > 0) {
        events.push({
          title: `Present: ${day.summary.present}`,
          date,
          extendedProps: { type: 'PRESENT', fullDayData: day },
          backgroundColor: "#dcfce7", textColor: "#166534", borderColor: "#22c55e",
        });
      }
      if (day.summary.absent > 0) {
        events.push({
          title: `Absent: ${day.summary.absent}`,
          date,
          extendedProps: { type: 'ABSENT', fullDayData: day },
          backgroundColor: "#fee2e2", textColor: "#991b1b", borderColor: "#ef4444",
        });
      }
      if (day.summary.leave > 0) {
        events.push({
          title: `Leave: ${day.summary.leave}`,
          date,
          extendedProps: { type: 'LEAVE', fullDayData: day },
          backgroundColor: "#fef3c7", textColor: "#92400e", borderColor: "#f59e0b",
        });
      }
    });
    return events;
  };

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const res: any = await fetchAttendanceAction(selectedUser?._id, data.start, data.end, 1, 100);
      if (res?.data) setCalendarEvents(mapToEvents(res.data));
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEventClick = (info: any) => {
    const { type, fullDayData } = info.event.extendedProps;
    setModalDayData(fullDayData);
    setActiveTab(type === "HOLIDAY" ? "PRESENT" : type); 
    setIsListModalOpen(true);
  };

  const handleDateSelect = (selectInfo: any) => {
    setValue("start", selectInfo.startStr);
    const endDate = new Date(selectInfo.end);
    endDate.setDate(endDate.getDate() - 1);
    setValue("end", endDate.toISOString().split("T")[0]);
  };

  const getListForActiveTab = () => {
    if (!modalDayData) return [];
    if (activeTab === "PRESENT") return modalDayData.presentEmployees || [];
    if (activeTab === "ABSENT") return modalDayData.absentEmployees || [];
    if (activeTab === "LEAVE") return modalDayData.leaveEmployees || [];
    return [];
  };

  return (
    <div className="w-full min-h-screenpy-8 px-4 md:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* --- HEADER --- */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
              <CalendarCheck className="text-blue-600 h-8 w-8" /> Attendance Matrix
            </h1>
            <p className="text-slate-500 text-sm mt-1">Current Range: {start} → {end}</p>
          </div>
          <div className="flex items-center gap-3">
            <HolidayEventForm />
            <Link href="attendance/holidayevent">
              <Button variant="outline" className="gap-2 border-slate-200 bg-white font-bold text-slate-600 shadow-sm">
                <ListFilter className="h-4 w-4" /> All Holidays
              </Button>
            </Link>
          </div>
        </div>

        {/* --- SEARCH & CALENDAR CARD --- */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <div className="relative w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 h-5 w-5" />
            <input
              type="text" placeholder="Filter attendance by employee name..." value={search}
              onChange={(e) => { setSearch(e.target.value); setSelectedUser(null); }}
              className="w-full pl-11 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500/20 transition-all font-medium text-slate-700"
            />
            {users.length > 0 && (
              <div className="absolute w-full bg-white border border-slate-200 rounded-xl shadow-xl mt-2 max-h-60 overflow-auto z-[100] divide-y">
                {users.map((user) => (
                  <div key={user._id} onClick={() => handleSelectUser(user)} className="p-4 hover:bg-blue-50 cursor-pointer font-semibold text-slate-700 transition-colors">
                    {user.firstName} {user.lastName}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="w-full overflow-hidden border border-slate-100 rounded-xl bg-slate-50/30 p-2">
            <div className="min-w-[800px] attendance-calendar">
              <FullCalendar
                plugins={[dayGridPlugin, interactionPlugin]}
                initialView="dayGridMonth"
                selectable
                select={handleDateSelect}
                events={calendarEvents}
                eventClick={handleEventClick}
                height="auto"
              />
            </div>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="flex justify-end pt-6 border-t">
            <Button type="submit" disabled={loading} className="w-full md:w-auto px-12 py-6 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg transition-all flex items-center gap-2">
              {loading ? <Loader2 className="animate-spin h-5 w-5" /> : "Refresh Records"}
            </Button>
          </form>
        </div>
      </div>


      <Dialog open={isListModalOpen} onOpenChange={setIsListModalOpen}>
        <DialogContent className="sm:max-w-[550px] p-0 border-none shadow-2xl rounded-2xl overflow-hidden bg-white flex flex-col max-h-[90vh]">
          
          {/* DYNAMIC HEADER */}
          <DialogHeader className={`px-6 py-6 border-b transition-colors duration-300 ${
            modalDayData?.flags?.isHoliday ? 'bg-blue-600 text-white' : 'bg-slate-50'
          }`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl shadow-lg ${
                  modalDayData?.flags?.isHoliday ? 'bg-white/20 text-white' : 'bg-blue-600 text-white'
                }`}>
                  <CalendarIcon className="h-5 w-5" />
                </div>
                <div>
                  <DialogTitle className={`text-xl font-bold tracking-tight ${
                    modalDayData?.flags?.isHoliday ? 'text-white' : 'text-slate-900'
                  }`}>
                    {modalDayData?.flags?.isHoliday 
                      ? (modalDayData.events?.[0]?.title || "Public Holiday") 
                      : "Daily Attendance Breakdown"}
                  </DialogTitle>
                  <p className={`text-[12px] font-bold uppercase tracking-widest mt-0.5 ${
                    modalDayData?.flags?.isHoliday ? 'text-blue-100' : 'text-slate-500'
                  }`}>
                    {modalDayData?.date ? new Date(modalDayData.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : ""}
                  </p>
                </div>
              </div>
              {modalDayData?.flags?.isHoliday && (
                <Badge className="bg-white text-blue-700 border-none px-3 font-bold shadow-sm">Holiday</Badge>
              )}
            </div>

            {/* TAB SELECTOR */}
            <div className={`flex gap-2 mt-6 p-1 rounded-xl border ${
              modalDayData?.flags?.isHoliday 
              ? 'bg-blue-700/50 border-blue-500/50' 
              : 'bg-slate-200/50 border-slate-200/60'
            }`}>
              <button 
                onClick={() => setActiveTab("PRESENT")}
                className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                    activeTab === "PRESENT" 
                    ? "bg-white text-emerald-600 shadow-sm" 
                    : modalDayData?.flags?.isHoliday ? "text-blue-100 hover:text-white" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                <UserCheck className="h-3.5 w-3.5" /> Present ({modalDayData?.summary?.present || 0})
              </button>
              <button 
                onClick={() => setActiveTab("ABSENT")}
                className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                    activeTab === "ABSENT" 
                    ? "bg-white text-red-600 shadow-sm" 
                    : modalDayData?.flags?.isHoliday ? "text-blue-100 hover:text-white" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                <UserX className="h-3.5 w-3.5" /> Absent ({modalDayData?.summary?.absent || 0})
              </button>
              <button 
                onClick={() => setActiveTab("LEAVE")}
                className={`flex-1 py-2.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                    activeTab === "LEAVE" 
                    ? "bg-white text-amber-600 shadow-sm" 
                    : modalDayData?.flags?.isHoliday ? "text-blue-100 hover:text-white" : "text-slate-500 hover:text-slate-700"
                }`}
              >
                <Plane className="h-3.5 w-3.5" /> Leave ({modalDayData?.summary?.leave || 0})
              </button>
            </div>
          </DialogHeader>

          {/* LIST AREA */}
          <div className="flex-1 overflow-y-auto min-h-[350px] px-2 py-2 bg-white">
            {getListForActiveTab().length > 0 ? (
              getListForActiveTab().map((emp: any, idx: number) => (
                <div key={idx} className="flex items-center justify-between p-4 hover:bg-slate-50/80 rounded-xl transition-all border-b last:border-0 border-slate-50 group">
                  <div className="flex items-center gap-4">
                    <div className={`h-10 w-10 rounded-full flex items-center justify-center font-bold text-sm shadow-sm border-2 ${
                        activeTab === 'PRESENT' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' :
                        activeTab === 'ABSENT' ? 'bg-red-50 text-red-600 border-red-100' :
                        'bg-amber-50 text-amber-600 border-amber-100'
                    }`}>
                      {emp.name ? emp.name.charAt(0) : 'U'}
                    </div>
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-900 text-[14px] group-hover:text-blue-600 transition-colors">{emp.name || "Anonymous User"}</span>
                      <span className="text-[11px] text-slate-400 font-medium truncate max-w-[200px]">{emp.email || "No email records"}</span>
                    </div>
                  </div>
                  {activeTab === 'PRESENT' && emp.checkInTime && (
                    <div className="text-right px-2">
                      <div className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter">Check-in</div>
                      <div className="text-xs font-mono font-bold text-slate-700">
                        {new Date(emp.checkInTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="flex flex-col items-center justify-center py-20 opacity-30">
                 <Users className="h-16 w-16 text-slate-300 mb-4" />
                 <p className="text-sm font-bold text-slate-400 italic">No records for {activeTab.toLowerCase()} status</p>
              </div>
            )}
          </div>

          <DialogFooter className="p-4 bg-slate-50 border-t">
             <Button onClick={() => setIsListModalOpen(false)} variant="secondary" className="font-bold px-8 rounded-xl shadow-inner">Dismiss</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <style dangerouslySetInnerHTML={{ __html: `
        .attendance-calendar .fc-daygrid-event { 
          font-size: 0.72rem !important; 
          cursor: pointer !important; 
          margin: 1px 4px !important; 
          padding: 2px 6px !important; 
          border-radius: 5px !important; 
          font-weight: 800 !important; 
          border: 1px solid transparent !important; 
        }
        .attendance-calendar .fc-daygrid-event:hover { 
          filter: contrast(1.1) brightness(0.95); 
          transform: translateY(-1px); 
        }
        .attendance-calendar .fc-daygrid-day-events { 
          display: flex; 
          flex-direction: column; 
          gap: 0px; 
        }
        .attendance-calendar .fc-day-today {
          background-color: #c4d6fe !important;
        }
      `}} />
    </div>
  );
}