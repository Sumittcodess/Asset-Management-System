'use client';

import React, { useEffect, useState } from 'react';
import { AllHolidayEventAction, DeleteHolidayEventAction } from '@/action/AttendanceAction';
import { HolidayEventItem } from '@/types/AttendanceTypes';

// UI Components
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar, Loader2, Clock, Eye, Edit3, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

// Local Components
import HolidayEventView from './HolidayEventView';
import HolidayEventUpdateForm from './HolidayEventUpdateForm';
import DeleteDialog from '@/custom-components/DeleteDialog';
import HolidayEventForm from '../../_components/HolidayEventForm';

export default function EventTable() {
  const [events, setEvents] = useState<HolidayEventItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal States
  const [activeEvent, setActiveEvent] = useState<HolidayEventItem | null>(null);
  const [isViewOpen, setIsViewOpen] = useState(false);
  const [isUpdateOpen, setIsUpdateOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isActionLoading, setIsActionLoading] = useState(false);

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const response: any = await AllHolidayEventAction();
      if (response.success) {
        setEvents(response.data);
      } else {
        toast.error(response.message || 'Failed to load events');
      }
    } catch (error) {
      toast.error('An unexpected error occurred');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const handleActionClick = (event: HolidayEventItem, type: 'view' | 'update' | 'delete') => {
    setActiveEvent(event);
    if (type === 'view') setIsViewOpen(true);
    if (type === 'update') setIsUpdateOpen(true);
    if (type === 'delete') setIsDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!activeEvent) return;
    setIsActionLoading(true);
    try {
      const res: any = await DeleteHolidayEventAction(activeEvent._id);
      if (res.success) {
        toast.success('Event deleted successfully');
        setEvents((prev) => prev.filter((e) => e._id !== activeEvent._id));
        setIsDeleteOpen(false);
      } else {
        toast.error(res.message || 'Delete failed');
      }
    } catch (err) {
      toast.error('An error occurred during deletion');
    } finally {
      setIsActionLoading(false);
      setActiveEvent(null);
    }
  };

  return (
    <div className="flex flex-col gap-6 m-5">
      {/* --- TOP BAR ALIGNMENT --- */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-1">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Holiday & Events</h1>
          <p className="text-slate-500 text-sm">Manage organization holidays and site events.</p>
        </div>
        <div className="shrink-0">
          <HolidayEventForm />
        </div>
      </div>

      <div className="bg-white md:border border-slate-200 rounded-xl md:shadow-sm overflow-hidden flex flex-col font-sans text-sm">
        {/* --- DESKTOP TABLE VIEW --- */}
        <div className="hidden md:block overflow-x-auto">
          <Table className="min-w-[950px]">
            <TableHeader className="bg-slate-50 border-b border-slate-100">
              <TableRow className="hover:bg-transparent">
                <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider pl-6">
                  Event Info
                </TableHead>
                <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">
                  Classification
                </TableHead>
                <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">
                  Status / Duration
                </TableHead>
                <TableHead className="font-medium text-slate-500 h-12 text-xs uppercase tracking-wider">
                  Date
                </TableHead>
                <TableHead className="text-right font-medium text-slate-500 h-12 text-xs uppercase tracking-wider pr-6">
                  Actions
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-slate-500">
                    <Loader2 className="animate-spin inline mr-2 text-blue-600" /> Loading
                    records...
                  </TableCell>
                </TableRow>
              ) : events.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-slate-500">
                    No calendar events found.
                  </TableCell>
                </TableRow>
              ) : (
                events.map((item) => (
                  <TableRow
                    key={item._id}
                    className="hover:bg-slate-50/50 border-b transition-colors"
                  >
                    <TableCell className="py-4 pl-6">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-blue-50 border border-blue-100 rounded-lg text-blue-600 shadow-sm">
                          <Calendar className="h-5 w-5" />
                        </div>
                        <div className="flex flex-col">
                          <span className="font-semibold text-slate-900">
                            {item.title || 'Untitled Event'}
                          </span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col">
                        <Badge
                          variant="outline"
                          className={`w-fit font-bold text-[10px] uppercase px-2 py-0.5 border-none
                                                ${
                                                  item.type === 'HOLIDAY'
                                                    ? 'bg-orange-100 text-orange-700'
                                                    : item.type === 'EVENT'
                                                      ? 'bg-blue-100 text-blue-700'
                                                      : 'bg-emerald-100 text-emerald-700'
                                                }`}
                        >
                          {item.type}
                        </Badge>
                        <span className="text-[12px] text-slate-400 mt-1 truncate max-w-[150px]">
                          {item.description || 'No description'}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <Clock className="h-3.5 w-3.5 text-slate-400" />
                        <span className="capitalize">
                          {item.duration?.toLowerCase().replace('_', ' ')}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell className="text-slate-600">
                      <div className="font-medium text-[13px]">{formatDate(item.date)}</div>
                    </TableCell>
                    <TableCell className="py-4 pr-6 text-right">
                      <div className="flex justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleActionClick(item, 'view')}
                          className="h-8 px-3 transition-all"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleActionClick(item, 'update')}
                          className="h-8 px-3 text-green-600 border-green-200 hover:bg-green-50 transition-all"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Update
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleActionClick(item, 'delete')}
                          className="h-8 px-3 text-red-600 border-red-200 hover:bg-red-50 transition-all"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {/* --- MOBILE CARD VIEW --- */}
        <div className="md:hidden flex flex-col gap-4 p-4 bg-slate-50/30">
          {loading ? (
            <div className="h-32 flex items-center justify-center text-slate-500">
              <Loader2 className="animate-spin mr-2 text-blue-600" /> Loading...
            </div>
          ) : events.length === 0 ? (
            <div className="h-32 flex items-center justify-center text-slate-500">
              No events found.
            </div>
          ) : (
            events.map((item) => (
              <div
                key={item._id}
                className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm space-y-4"
              >
                <div className="flex justify-between items-start">
                  <div className="flex gap-3">
                    <div className="p-2 bg-blue-50 border border-blue-100 rounded-lg text-blue-600 h-fit">
                      <Calendar className="h-5 w-5" />
                    </div>
                    <div className="flex flex-col">
                      <span className="font-bold text-slate-900 text-base">
                        {item.title || 'Untitled'}
                      </span>
                      <span className="text-xs text-slate-500 font-mono mt-0.5">
                        EVT-{item._id.slice(-6).toUpperCase()}
                      </span>
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className={`font-bold capitalize border-none
                                    ${item.type === 'HOLIDAY' ? 'bg-orange-50 text-orange-700' : 'bg-blue-50 text-blue-700'}`}
                  >
                    {item.type.toLowerCase()}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-3 py-3 border-y border-slate-50">
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase text-slate-400 font-bold tracking-wider">
                      Duration
                    </span>
                    <span className="font-medium text-slate-700 capitalize">
                      {item.duration.replace('_', ' ').toLowerCase()}
                    </span>
                  </div>
                  <div className="flex flex-col">
                    <span className="text-[10px] uppercase text-slate-400 font-bold tracking-wider">
                      Date
                    </span>
                    <span className="text-sm font-bold text-slate-900">
                      {formatDate(item.date)}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleActionClick(item, 'view')}
                    className="flex-1 h-9 gap-1.5 font-bold"
                  >
                    <Eye className="h-4 w-4" />
                    View
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleActionClick(item, 'update')}
                    className="flex-1 h-9 gap-1.5 font-bold text-green-600 border-green-200"
                  >
                    <Edit3 className="h-4 w-4" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleActionClick(item, 'delete')}
                    className="h-9 w-10 text-red-600 border-red-200 px-0 flex items-center justify-center"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* --- MODALS --- */}
      <HolidayEventView isOpen={isViewOpen} setIsOpen={setIsViewOpen} activeEvent={activeEvent} />
      <HolidayEventUpdateForm
        isOpen={isUpdateOpen}
        setIsOpen={setIsUpdateOpen}
        activeEvent={activeEvent}
      />
      <DeleteDialog
        isOpen={isDeleteOpen}
        setIsOpen={setIsDeleteOpen}
        title="Delete Event"
        itemName={activeEvent?.title || 'this calendar entry'}
        onConfirm={confirmDelete}
        isActionLoading={isActionLoading}
      />
    </div>
  );
}
