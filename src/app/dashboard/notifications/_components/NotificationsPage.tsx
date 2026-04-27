'use client';

import { approveReturnAction, fetchReturnedRequestsAction } from '@/action/AcceptAssetReturn';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Check, Package } from 'lucide-react';
import { useEffect, useState } from 'react';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);

  // 🔥 FETCH DATA
  const fetchData = async () => {
    setLoading(true);

    const res: any = await fetchReturnedRequestsAction();

    if (res?.success && Array.isArray(res.data)) {
      const formatted = res.data.map((item: any) => ({
        id: item._id,
        employee: `${item.assignedBy?.firstName || ''} ${item.assignedBy?.lastName || ''}`,
        asset: item.assetId?.name || 'Unknown Asset',
        serial: item.assetId?.code || 'N/A',
        type: 'RETURN',
      }));

      setNotifications(formatted);
    } else {
      setNotifications([]);
    }

    setLoading(false);
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(() => {
      fetchData();
    }, 30000);
    return () => clearInterval(interval);
  }, []);

  // 🔥 ACTION HANDLER
  const handleAction = async (id: string, action: 'accept' | 'reject') => {
    if (action === 'accept') {
      setProcessingId(id);

      const res = await approveReturnAction(id);

      if (res?.success) {
        // 🔥 REMOVE FROM UI
        setNotifications((prev) => prev.filter((n) => n.id !== id));
      } else {
        alert(res.message);
      }

      setProcessingId(null);
    }

    if (action === 'reject') {
      console.log('Reject API here');
    }
  };

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Asset Management Notifications</h1>
        <p className="text-slate-500">Review and process employee asset requests or returns.</p>
      </div>

      <div className="grid gap-4">
        {/* LOADING */}
        {loading && <p className="text-sm text-gray-400">Loading...</p>}

        {/* EMPTY */}
        {!loading && notifications.length === 0 && (
          <p className="text-sm text-gray-400">No notifications available</p>
        )}

        {/* LIST */}
        {!loading &&
          notifications.map((n) => (
            <Card
              key={n.id}
              className="overflow-hidden border-slate-200 shadow-sm hover:shadow-md transition-all"
            >
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                  <div className="flex items-start gap-4">
                    <div
                      className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${
                        n.type === 'RETURN'
                          ? 'bg-amber-100 text-amber-700'
                          : 'bg-blue-100 text-blue-700'
                      }`}
                    >
                      <Package className="h-6 w-6" />
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-slate-900">{n.employee}</h3>

                        <Badge
                          variant="outline"
                          className={
                            n.type === 'RETURN'
                              ? 'border-amber-200 bg-amber-50 text-amber-700'
                              : 'border-blue-200 bg-blue-50 text-blue-700'
                          }
                        >
                          Returning Asset
                        </Badge>
                      </div>

                      <p className="text-sm text-slate-600 flex items-center gap-1.5">
                        <Package className="h-3.5 w-3.5" />
                        {n.asset} (S/N: {n.serial})
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    {/* <Button
                      variant="outline"
                      className="border-red-200 text-red-600 hover:bg-red-50 font-bold gap-2"
                      onClick={() => handleAction(n.id, 'reject')}
                      disabled={processingId === n.id}
                    >
                      <X className="h-4 w-4" /> Reject
                    </Button> */}

                    <Button
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold gap-2 shadow-lg shadow-emerald-100"
                      onClick={() => handleAction(n.id, 'accept')}
                      disabled={processingId === n.id}
                    >
                      <Check className="h-4 w-4" />
                      {processingId === n.id ? 'Processing...' : 'Accept'}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
      </div>
    </div>
  );
}
