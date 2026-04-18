"use client";

import { useState, useEffect } from "react";
import { Loader2, CalendarCheck } from "lucide-react";
import { toast } from "sonner";

import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { fetchAttendanceAction } from "@/action/AttendanceAction";
import { fetchTeamMembersAction } from "@/action/SearchAction";
import { Button } from "@/components/ui/button";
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

  // Helper to get formatted dates for default values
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
 
  // useEffect(() => {
  //   const initialData = getValues();
  //   onSubmit(initialData);
  // }, []);

  // 🔥 debounce search
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 500);
    return () => clearTimeout(timer);
  }, [search]);

  // 🔥 fetch users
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

  const mapToEvents = (data: any[]) => {
    const grouped: Record<string, any[]> = {};
    data.forEach((item) => {
      const date = item.date.split("T")[0];
      if (!grouped[date]) grouped[date] = [];
      grouped[date].push(item);
    });

    return Object.keys(grouped).map((date) => {
      const users = grouped[date];
      return {
        title: `● ${users.length} Present`,
        date,
        extendedProps: { users },
        backgroundColor: "#22c55e",
        borderColor: "#22c55e",
      };
    });
  };

  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const res: any = await fetchAttendanceAction(
        selectedUser?._id,
        data.start,
        data.end,
        1,
        100
      );
      console.log('res: ', res);
      if (res?.data?.items) {
        setCalendarEvents(mapToEvents(res.data.items));
      } else {
        toast.error("No data");
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDateSelect = (selectInfo: any) => {
    const startDate = selectInfo.startStr;
    const end = new Date(selectInfo.end);
    const endDate = end.toISOString().split("T")[0];
    setValue("start", startDate);
    setValue("end", endDate);
  };

  const handleDateClick = async (info: any) => {
    const clicked = new Date(info.dateStr);
    const startDate = clicked.toISOString().split("T")[0];
    const next = new Date(clicked);
    next.setDate(next.getDate() + 1);
    const endDate = next.toISOString().split("T")[0];

    try {
      setLoading(true);
      const res: any = await fetchAttendanceAction(
        selectedUser?._id,
        startDate,
        endDate,
        1,
        100
      );
      if (res?.data?.items) {
        setCalendarEvents(mapToEvents(res.data.items));
      } else {
        toast.error("No data found");
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen flex flex-col items-center py-6 md:py-12 px-4">
      <h1 className="text-2xl md:text-3xl font-bold mb-8 flex items-center gap-2">
        <CalendarCheck /> Attendance
      </h1>

      <HolidayEventForm/>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-white p-6 rounded-3xl shadow-xl w-full max-w-6xl flex flex-col items-center"
      >
        <div className="w-full mb-4 relative">
          <input
            type="text"
            placeholder="Search employee..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setSelectedUser(null);
            }}
            className="w-full p-4 border rounded-xl text-sm md:text-base outline-none focus:ring-2 focus:ring-blue-500 transition-all"
          />

          {users.length > 0 && (
            <div className="absolute w-full bg-white border rounded-xl shadow-2xl mt-1 max-h-60 overflow-auto z-50">
              {users.map((user) => (
                <div
                  key={user._id}
                  onClick={() => handleSelectUser(user)}
                  className="p-3 hover:bg-gray-100 cursor-pointer border-b last:border-0"
                >
                  {user.firstName} {user.lastName}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="w-full overflow-x-auto">
          <div className="min-w-[700px]">
            <FullCalendar
              plugins={[dayGridPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              selectable
              select={handleDateSelect}
              dateClick={handleDateClick}
              events={calendarEvents}
              height="auto"
              eventDidMount={(info) => {
                const users = info.event.extendedProps.users;
                const tooltip = document.createElement("div");
                tooltip.className =
                  "absolute z-50 hidden bg-blue-600 text-white text-md rounded-xl shadow-xl p-3 min-w-[200px]";

                tooltip.innerHTML = users
                  .map((u: any) => {
                    const name = `${u.userId?.firstName || ""} ${u.userId?.lastName || ""}`;
                    const time = new Date(u.checkInTime).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    });
                    const status = u.isWithinRadius ? "Valid" : "Out of Range";
                    return `
                      <div style="margin-bottom:8px; border-bottom:1px solid #444; padding-bottom:6px;">
                        <div style="font-weight:600;">👤 ${name}</div>
                        <div style="font-size:15px;">🕒 ${time}</div>
                        <div style="font-size:15px; color:${u.isWithinRadius ? "#22c55e" : "#ef4444"};">
                          ${u.isWithinRadius ? "✅" : "❌"} ${status}
                        </div>
                      </div>
                    `;
                  })
                  .join("");

                info.el.addEventListener("mouseenter", () => {
                  document.body.appendChild(tooltip);
                  const rect = info.el.getBoundingClientRect();
                  tooltip.style.display = "block";
                  tooltip.style.top = rect.top + window.scrollY - 10 + "px";
                  tooltip.style.left = rect.left + "px";
                });

                info.el.addEventListener("mouseleave", () => {
                  tooltip.remove();
                });
              }}
            />
          </div>
        </div>

        <div className="w-full flex flex-col md:flex-row items-center justify-between mt-8 gap-4">
          <div className="flex-1 text-center md:text-left">
            {start && end && (
              <p className="text-blue-600 font-semibold text-sm md:text-base">
                Selected Range: {start} → {end}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={!start || !end || loading}
            className="w-full md:w-auto px-10 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? <Loader2 className="animate-spin" /> : "Fetch Attendance"}
          </button>
        </div>
      </form>
    </div>
  );
}