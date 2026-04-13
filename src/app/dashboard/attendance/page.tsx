"use client";

import { useState, useEffect } from "react";
import { Loader2, CalendarCheck } from "lucide-react";
import { toast } from "sonner";
import Modal from "react-modal";

import FullCalendar from "@fullcalendar/react";
import dayGridPlugin from "@fullcalendar/daygrid";
import interactionPlugin from "@fullcalendar/interaction";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { fetchAttendanceAction } from "@/action/AttendanceAction";
import { fetchTeamMembersAction } from "@/action/SearchAction";

// ZOD
const schema = z.object({
  start: z.string().min(1),
  end: z.string().min(1),
});

type FormData = z.infer<typeof schema>;

export default function AttendancePage() {
  const [loading, setLoading] = useState(false);
  const [attendanceData, setAttendanceData] = useState<any[]>([]);
  const [openModal, setOpenModal] = useState(false);

  // 🔥 SEARCH STATES
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [users, setUsers] = useState<any[]>([]);
  const [selectedUser, setSelectedUser] = useState<any>(null);

  const { handleSubmit, setValue, watch } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { start: "", end: "" },
  });

  const start = watch("start");
  const end = watch("end");

  useEffect(() => {
    Modal.setAppElement("body");
  }, []);

  // 🔥 DEBOUNCE
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);

    return () => clearTimeout(timer);
  }, [search]);

  // 🔥 FETCH USERS
  useEffect(() => {
    const fetchUsers = async () => {
      if (!debouncedSearch) {
        setUsers([]);
        return;
      }

      try {
        const res = await fetchTeamMembersAction(debouncedSearch);
        setUsers(res?.data || []);
      } catch (err) {
        console.error(err);
      }
    };

    fetchUsers();
  }, [debouncedSearch]);

  // 🔥 SELECT USER
  const handleSelectUser = (user: any) => {
    setSelectedUser(user);
    setSearch(`${user.firstName} ${user.lastName}`);
    setUsers([]);
  };

  // 🔥 FETCH RANGE
  const onSubmit = async (data: FormData) => {
    setLoading(true);
    try {
      const res = await fetchAttendanceAction(
        selectedUser?._id, // ✅ dynamic
        data.start,
        data.end,
        1,
        10
      );

      if (res?.data?.items) {
        setAttendanceData(res.data.items);
        setOpenModal(true);
      } else {
        toast.error("No attendance data");
      }
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  // 🔥 RANGE SELECT
  const handleDateSelect = (selectInfo: any) => {
    const startDate = selectInfo.startStr;

    const end = new Date(selectInfo.end);
    end.setDate(end.getDate() - 1);

    const endDate = end.toISOString().split("T")[0];

    setValue("start", startDate);
    setValue("end", endDate);
  };

  // 🔥 CLICK DATE
  const handleDateClick = async (info: any) => {
    const clicked = new Date(info.dateStr);

    const startDate = clicked.toISOString().split("T")[0];
    const endDate = startDate;

    try {
      setLoading(true);

      const res = await fetchAttendanceAction(
        selectedUser?._id, // ✅ dynamic
        startDate,
        endDate,
        1,
        10
      );

      if (res?.data?.items) {
        setAttendanceData(res.data.items);
        setValue("start", startDate);
        setValue("end", endDate);
        setOpenModal(true);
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
    <div className="w-full min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 flex flex-col items-center pt-10">

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-white p-10 rounded-3xl shadow-xl w-full max-w-5xl flex flex-col items-center"
      >
        <h1 className="text-3xl font-bold mb-6 flex items-center gap-2">
          <CalendarCheck /> Attendance
        </h1>

        {/* 🔍 SEARCH INPUT */}
        <div className="w-full mb-4 relative">
          <label>
              <span className="block text-sm font-medium text-gray-700 mb-1">Search Employee</span>
          </label>
          <input
            type="text"
            placeholder="Search employee..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setSelectedUser(null);
            }}
            className="w-full p-3 border rounded-xl"
          />

          {users.length > 0 && (
            <div className="absolute w-full bg-white border rounded-xl shadow mt-1 max-h-60 overflow-auto z-50">
              {users.map((user) => (
                <div
                  key={user._id}
                  onClick={() => handleSelectUser(user)}
                  className="p-2 hover:bg-gray-100 cursor-pointer"
                >
                  {user.firstName} {user.lastName}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ✅ SELECTED USER */}
        {selectedUser && (
          <p className="text-sm text-green-600 mb-2">
            Selected: {selectedUser.firstName} {selectedUser.lastName}
          </p>
        )}

        {/* CALENDAR */}
        <div className="w-full">
          <FullCalendar
            plugins={[dayGridPlugin, interactionPlugin]}
            initialView="dayGridMonth"
            selectable
            select={handleDateSelect}
            dateClick={handleDateClick}
          />
        </div>

        {start && end && (
          <p className="mt-4 text-blue-600 font-semibold">
            {start} → {end}
          </p>
        )}

        <button
          type="submit"
          disabled={!start || !end || loading}
          className="mt-6 px-6 py-3 bg-blue-600 text-white rounded-xl"
        >
          {loading ? <Loader2 className="animate-spin" /> : "Fetch Attendance"}
        </button>
      </form>

      {/* MODAL */}
      <Modal
        isOpen={openModal}
        onRequestClose={() => setOpenModal(false)}
        style={{
          overlay: {
            backgroundColor: "rgba(0,0,0,0.4)",
            zIndex: 1000,
          },
          content: {
            width: "70%",
            maxWidth: "900px",
            height: "80%",
            margin: "auto",
            borderRadius: "16px",
            padding: "20px",
            backgroundColor: "#fff",
            border: "none",
          },
        }}
      >
        <div className="flex justify-between items-center mb-4 border-b pb-2">
          <h2 className="text-lg font-semibold">
            Attendance ({start} → {end})
          </h2>

          <button
            onClick={() => setOpenModal(false)}
            className="text-gray-500 hover:text-red-500 text-xl font-bold"
          >
            ✕
          </button>
        </div>

        {attendanceData.length > 0 ? (
          <div className="overflow-auto max-h-[85%]">
            <table className="w-full border text-sm">
              <thead className="bg-blue-600 text-white sticky top-0">
                <tr>
                  <th className="p-2">Date</th>
                  <th className="p-2">Employee</th>
                  <th className="p-2">Check In</th>
                  <th className="p-2">Check Out</th>
                </tr>
              </thead>

              <tbody>
                {attendanceData.map((item, i) => (
                  <tr key={i} className="border-b hover:bg-gray-50">
                    <td className="p-2">
                      {new Date(item.date).toLocaleDateString()}
                    </td>
                    <td className="p-2">
                      {item.userId
                        ? `${item.userId.firstName} ${item.userId.lastName}`
                        : "-"}
                    </td>
                    <td className="p-2">
                      {new Date(item.checkInTime).toLocaleTimeString()}
                    </td>
                    <td className="p-2">
                      {item.checkOutTime
                        ? new Date(item.checkOutTime).toLocaleTimeString()
                        : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="text-center text-gray-400">No data found</p>
        )}
      </Modal>
    </div>
  );
}