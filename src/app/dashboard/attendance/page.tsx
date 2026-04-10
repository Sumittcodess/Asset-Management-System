"use client";

import { useState } from "react";
import { Loader2, CalendarCheck } from "lucide-react";
import { toast } from "sonner";
import { RangeCalendar, Modal, Button } from "@heroui/react";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import { fetchAttendanceAction } from "@/action/AttendanceAction";

// ✅ ZOD
const schema = z.object({
  start: z.string().min(1, "Start date required"),
  end: z.string().min(1, "End date required"),
});

type FormData = z.infer<typeof schema>;

export default function AttendancePage() {
  const [calendarValue, setCalendarValue] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [attendanceData, setAttendanceData] = useState<any[]>([]);
  const [openModal, setOpenModal] = useState(false);

  // ✅ FORM
  const {
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: {
      start: "",
      end: "",
    },
  });

  const start = watch("start");
  const end = watch("end");

  // ✅ FIXED API CALL
  const onSubmit = async (data: FormData) => {
    setLoading(true);

    try {
      const res = await fetchAttendanceAction(
        undefined,
        data.start,
        data.end,
        1,
        10
      );

      if (res?.success) {
        setAttendanceData(res.data || []);
        setOpenModal(true);
      } else {
        toast.error(res?.message || "Failed to fetch");
      }
    } catch (error: any) {
      toast.error(error.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  // ✅ CALENDAR CHANGE
  const handleRangeChange = (range: any) => {
    setCalendarValue(range);

    if (range?.start && range?.end) {
      setValue("start", range.start.toString());
      setValue("end", range.end.toString());
    }
  };

  return (
    <div className="w-full min-h-screen bg-gradient-to-br from-slate-100 to-slate-200 flex flex-col items-center pt-10">
      
      {/* SAME DESIGN CARD */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-white/90 backdrop-blur p-10 rounded-3xl border shadow-xl w-full max-w-5xl flex flex-col items-center"
      >
        {/* HEADER */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold flex items-center gap-2 justify-center">
            <CalendarCheck className="h-6 w-6 text-blue-600" />
            Attendance Range
          </h1>
          <p className="text-gray-500 text-sm mt-2">
            Select range and click fetch
          </p>
        </div>

        {/* CALENDAR (UNCHANGED DESIGN) */}
        <RangeCalendar
          aria-label="Attendance range"
          firstDayOfWeek="mon"
          value={calendarValue}
          onChange={handleRangeChange}
          visibleMonths={1}
          className="w-full flex justify-center"
        >
          <RangeCalendar.Header className="flex justify-between items-center w-full mb-6 px-4">
            <RangeCalendar.NavButton slot="previous" />
            <RangeCalendar.Heading className="text-xl font-semibold" />
            <RangeCalendar.NavButton slot="next" />
          </RangeCalendar.Header>

          <RangeCalendar.Grid className="gap-3">
            <RangeCalendar.GridHeader>
              {(day) => (
                <RangeCalendar.HeaderCell className="text-gray-400 text-sm">
                  {day}
                </RangeCalendar.HeaderCell>
              )}
            </RangeCalendar.GridHeader>

            <RangeCalendar.GridBody>
              {(date) => (
                <RangeCalendar.Cell
                  date={date}
                  className="w-14 h-14 flex items-center justify-center text-sm rounded-xl 
                  hover:bg-blue-100 
                  data-[selected=true]:bg-blue-600 data-[selected=true]:text-white
                  data-[range-selection=true]:bg-blue-200"
                />
              )}
            </RangeCalendar.GridBody>
          </RangeCalendar.Grid>
        </RangeCalendar>

        {/* ERROR */}
        {(errors.start || errors.end) && (
          <p className="text-red-500 text-sm mt-3">
            Please select valid date range
          </p>
        )}

        {/* SELECTED */}
        {start && end && (
          <p className="mt-4 text-sm text-gray-600">
            Selected:{" "}
            <span className="text-blue-600 font-semibold">
              {start} → {end}
            </span>
          </p>
        )}

        {/* ✅ BUTTON (WORKING NOW) */}
        <Button
          type="submit"
          isDisabled={!start || !end || loading}
          className="mt-6 px-8 py-3 bg-blue-600 text-white rounded-xl shadow-md hover:bg-blue-700"
        >
          {loading ? (
            <Loader2 className="animate-spin h-5 w-5" />
          ) : (
            "Fetch Attendance"
          )}
        </Button>
      </form>

      {/* RESULT MODAL */}
      <Modal isOpen={openModal} onOpenChange={setOpenModal} size="lg">
        <Modal.Container>
          <Modal.Header>
            Attendance ({start} → {end})
          </Modal.Header>

          <Modal.Body>
            {attendanceData.length > 0 ? (
              <div className="space-y-3 max-h-[400px] overflow-y-auto">
                {attendanceData.map((item, index) => (
                  <div key={index} className="p-4 border rounded-lg bg-slate-50">
                    <pre className="text-xs">
                      {JSON.stringify(item, null, 2)}
                    </pre>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-slate-400 py-6">
                No data found
              </p>
            )}
          </Modal.Body>
        </Modal.Container>
      </Modal>
    </div>
  );
}