import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Badge } from '@/components/ui/badge';
import { CalendarDays, ArrowRight, HardHat } from 'lucide-react';
import { format } from 'date-fns';
import { AssetHistoryItem } from '@/types/AssestType';

interface AssetHistoryDialogProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
  history: AssetHistoryItem[];
  isLoading: boolean;
  assetName?: string;
}

export default function AssetHistoryDialog({
  isOpen,
  setIsOpen,
  history,
  isLoading,
  assetName,
}: AssetHistoryDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-slate-900">
            Asset History {assetName ? ` - ${assetName}` : ''}
          </DialogTitle>
        </DialogHeader>

        <ScrollArea className="max-h-[70vh] pr-4">
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-10 space-y-4">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <p className="text-slate-500 text-sm">Fetching history records...</p>
            </div>
          ) : history.length === 0 ? (
            <div className="text-center py-10 text-slate-500">No history found for this asset.</div>
          ) : (
            <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px before:h-full before:w-0.5 before:bg-gradient-to-b before:from-slate-200 before:via-slate-200 before:to-transparent">
              {history.map((item) => (
                <div key={item._id} className="relative flex items-start gap-6 ml-1">
                  <div className="absolute left-4 w-2 h-2 rounded-full bg-blue-500 ring-4 ring-white mt-2"></div>

                  <div className="flex-1 bg-white border border-slate-200 rounded-lg p-5 shadow-sm ml-8 transition-all hover:border-blue-200">
                    {/* Header: Status and Date */}
                    <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                      <div className="flex items-center gap-2">
                        <Badge
                          variant="outline"
                          className="bg-slate-50 border-slate-200 text-slate-600 capitalize font-medium"
                        >
                          {item.assignmentType}
                        </Badge>
                        <Badge
                          className={`capitalize px-2.5 py-0.5 ${
                            item.status === 'returned'
                              ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-50'
                              : item.status === 'rejected'
                                ? 'bg-red-50 text-red-700 hover:bg-red-50'
                                : 'bg-blue-50 text-blue-700 hover:bg-blue-50'
                          }`}
                        >
                          {item.status}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-400 text-[12px]">
                        <CalendarDays className="h-3.5 w-3.5" />
                        {format(new Date(item.assignedAt), 'PPP p')}
                      </div>
                    </div>

                    {/* Main Flow Section: Assigner -> Receiver */}
                    <div className="bg-slate-50/80 rounded-md p-3 mb-4 border border-slate-100">
                      <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-2">
                        Assignment Flow
                      </p>
                      <div className="flex items-center gap-3">
                        {/* Assigner */}
                        <div className="flex flex-col">
                          <span className="text-[11px] text-slate-500">Assigned By</span>
                          <span className="text-sm font-semibold text-slate-700">
                            {item.assignedBy.firstName} {item.assignedBy.lastName}
                          </span>
                        </div>

                        <ArrowRight className="h-4 w-4 text-slate-300 mt-3" />

                        {/* Receiver/Custodian */}
                        <div className="flex flex-col">
                          <span className="text-[11px] text-slate-500">Custodian</span>
                          <span className="text-sm font-semibold text-blue-700">
                            {item.toUserId.firstName} {item.toUserId.lastName}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Project Footer */}
                    <div className="flex items-center gap-2 mt-2">
                      <HardHat className="h-4 w-4 text-orange-500" />
                      <span className="text-xs font-medium text-slate-600">
                        Project:{' '}
                        <span className="text-slate-900">
                          {item.projectId?.projectName || 'Direct Assignment'}
                        </span>
                      </span>
                    </div>

                    {/* Return Timestamp (if applicable) */}
                    {item.returnedAt && (
                      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-[11px] text-emerald-600 font-medium">
                          Record Closed on: {format(new Date(item.returnedAt), 'MMM dd, yyyy')}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
