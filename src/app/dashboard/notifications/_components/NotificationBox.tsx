'use client';

import { fetchReturnedRequestsAction } from '@/action/AcceptAssetReturn';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ArrowRight, Bell, Package } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

function NotificationBox() {
  const router = useRouter();

  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // 🔥 FETCH FUNCTION (separate for reuse)
  const fetchData = async () => {
    setLoading(true);

    const res: any = await fetchReturnedRequestsAction();
    console.log('FULL RESPONSE:', res);

    if (res?.success && Array.isArray(res.data)) {
      const formatted = res.data.map((item: any) => ({
        id: item._id,
        title: 'Asset Return Requested',
        employee: `${item.assignedBy?.firstName || ''} ${item.assignedBy?.lastName || ''}`,
        asset: item.assetId?.name || 'Unknown Asset',
        date: new Date(item.returnRequestedAt || item.createdAt).toLocaleString(),
      }));

      setNotifications(formatted.slice(0, 5));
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

  return (
    <div className="mt-5 mr-5">
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="ghost"
            size="icon"
            className="relative rounded-full bg-slate-100 hover:bg-slate-200"
          >
            <Bell className="h-5 w-5 text-slate-600" />

            <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-red-500 border-2 border-white">
              {notifications.length}
            </Badge>
          </Button>
        </PopoverTrigger>

        <PopoverContent className="w-80 p-0 shadow-2xl border-slate-200" align="end">
          <div className="p-4 border-b bg-slate-50/50">
            <h4 className="font-bold text-slate-800">Notifications</h4>
          </div>

          <div className="max-h-80 overflow-y-auto">
            {loading && <p className="p-4 text-sm text-gray-400">Loading...</p>}

            {!loading && notifications.length === 0 && (
              <p className="p-4 text-sm text-gray-400">No return requests</p>
            )}

            {!loading &&
              notifications.map((notif) => (
                <div
                  key={notif.id}
                  className="p-4 border-b last:border-0 hover:bg-slate-50 transition-colors"
                >
                  <div className="flex gap-3">
                    <div className="h-8 w-8 rounded-lg bg-blue-100 flex items-center justify-center shrink-0">
                      <Package className="h-4 w-4 text-blue-600" />
                    </div>

                    <div className="flex flex-col gap-0.5">
                      <p className="text-xs font-bold text-slate-900">{notif.title}</p>

                      <p className="text-[11px] text-slate-600">
                        <span className="font-semibold">{notif.employee}</span> for {notif.asset}
                      </p>

                      <p className="text-[10px] text-slate-400 mt-1">{notif.date}</p>
                    </div>
                  </div>
                </div>
              ))}
          </div>

          <div className="p-2 bg-slate-50">
            <Button
              variant="ghost"
              className="w-full text-xs font-bold text-blue-600 hover:text-blue-700 hover:bg-blue-50 py-4"
              onClick={() => router.push('/dashboard/notifications')}
            >
              View All Notifications
              <ArrowRight className="ml-2 h-3 w-3" />
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}

export default NotificationBox;
