'use client';

import React from 'react';
import { Calendar, Clock, User, AlignLeft, Info, Hash, Tag } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { HolidayEventItem } from '@/types/AttendanceTypes';

const DetailRow = ({
  label,
  value,
  icon: Icon,
}: {
  label: string;
  value?: React.ReactNode;
  icon?: any;
}) => (
  <div className="flex flex-col gap-1 min-w-0">
    <span className="text-[10px] md:text-xs text-slate-500 font-bold uppercase tracking-tight flex items-center gap-1.5">
      {Icon && <Icon className="h-3 w-3 text-slate-400" />} {label}
    </span>
    <div className="text-sm font-semibold text-slate-900 break-words">{value || '-'}</div>
  </div>
);

interface ViewProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  activeEvent: HolidayEventItem | null;
}

export default function HolidayEventView({ isOpen, setIsOpen, activeEvent }: ViewProps) {
  if (!activeEvent) return null;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-[700px] w-[95vw] max-h-[80vh] overflow-hidden flex flex-col p-0 bg-white border-none shadow-2xl rounded-xl">
        {/* Header Section - Same Style as Project View */}
        <DialogHeader className="px-5 py-6 md:px-6 md:py-7 border-b bg-slate-50 flex flex-col sm:flex-row items-start sm:items-center gap-4 shrink-0">
          <div className="flex items-center gap-4 w-full sm:w-auto">
            <div className="h-12 w-12 md:h-14 md:w-14 shrink-0 rounded-xl bg-gradient-to-tr from-blue-100 to-indigo-100 flex items-center justify-center text-blue-700 shadow-inner border border-blue-200">
              <Calendar className="h-5 w-5 md:h-6 md:w-6" />
            </div>

            <div className="flex flex-col min-w-0">
              <DialogTitle className="text-lg md:text-xl font-bold text-slate-900 truncate">
                {activeEvent.title || 'Untitled Entry'}
              </DialogTitle>
              <span className="text-xs md:text-sm font-medium text-slate-500 mt-0.5 flex items-center gap-1.5 truncate uppercase tracking-wide">
                <Tag className="h-3.5 w-3.5 shrink-0" /> {activeEvent.type} Record
              </span>
            </div>
          </div>

          <div className="sm:ml-auto">
            <Badge
              variant="outline"
              className={`px-3 py-1 rounded-full border-none capitalize shadow-sm text-[10px] md:text-xs font-bold ${
                activeEvent.type === 'HOLIDAY'
                  ? 'bg-orange-100 text-orange-800'
                  : activeEvent.type === 'EVENT'
                    ? 'bg-blue-100 text-blue-800'
                    : 'bg-emerald-100 text-emerald-800'
              }`}
            >
              {activeEvent.type.toLowerCase()}
            </Badge>
          </div>
        </DialogHeader>

        {/* Scrollable Content */}
        <div className="overflow-y-auto px-5 md:px-6 md:py-8 flex-1 space-y-8">
          {/* 1. Schedule & Reference */}
          <section>
            <h3 className="flex items-center gap-2 text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-4">
              <Info className="h-3.5 w-3.5 text-blue-600" /> 1. Timing & Reference
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-2 gap-y-6 gap-x-4 bg-slate-50 p-4 rounded-xl border border-slate-100 shadow-sm">
              <DetailRow
                label="Scheduled Date"
                icon={Calendar}
                value={new Date(activeEvent.date).toLocaleDateString('en-IN', {
                  day: '2-digit',
                  month: 'long',
                  year: 'numeric',
                })}
              />
              <DetailRow
                label="Duration"
                icon={Clock}
                value={activeEvent.duration.replace('_', ' ')}
              />
              <DetailRow
                label="Assigned To"
                icon={User}
                value={activeEvent.userId ? 'Specific Employee' : 'Organization Wide'}
              />
            </div>
          </section>

          {/* 2. Description Section */}
          <section className="pb-4">
            <h3 className="flex items-center gap-2 text-[11px] font-bold text-slate-500 uppercase tracking-widest mb-4">
              <AlignLeft className="h-3.5 w-3.5 text-blue-600" /> 2. Details & Remarks
            </h3>
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm min-h-[100px]">
              {activeEvent.description ? (
                <p className="text-sm text-slate-600 leading-relaxed italic">
                  "{activeEvent.description}"
                </p>
              ) : (
                <div className="flex items-center justify-center h-full">
                  <span className="text-sm text-slate-400 italic">
                    No description provided for this entry.
                  </span>
                </div>
              )}
            </div>
          </section>

          {/* Optional: Footer metadata (like Created At) */}
          <div className="pt-4 flex items-center justify-end text-[10px] text-slate-400 font-medium uppercase tracking-tighter">
            Recorded on {new Date(activeEvent.date).toLocaleDateString()}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
