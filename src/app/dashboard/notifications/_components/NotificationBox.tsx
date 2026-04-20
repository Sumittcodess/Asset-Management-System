import React from 'react'
import { Bell, Package, Check, X, ArrowRight } from "lucide-react"
import { useRouter } from "next/navigation"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

function NotificationBox() {

  const router = useRouter()
  // Use your useQuery hook here to fetch these from the API
  const notifications = [
    { id: 1, employee: "Naushad Khan", asset: "MacBook Pro", type: "RETURN", serial: "MBP-2024-001" },
    { id: 2, employee: "Sahil Shaikh", asset: "Dell Monitor", type: "REQUEST", serial: "DL-99-002" },
  ]

  // This is dummy data. Later, you can fetch this using your new useQuery hook!
  const dummyNotifications = [
    { id: 1, type: "ASSET_REQUEST", employee: "Naushad Khan", asset: "MacBook Pro", date: "2 hours ago" },
    { id: 2, type: "ASSET_RETURN", employee: "Sahil Shaikh", asset: "Monitor G5", date: "5 hours ago" },
  ]

  const handleAction = (id: number, action: 'accept' | 'reject') => {
    console.log(`Action ${action} for notification ${id}`)
    // Use useMutation here to call your API (AcceptReturnAction or similar)
  }

  return (
    <div className="mt-5 mr-5 ">
      <Popover>
        <PopoverTrigger asChild>
          <Button variant="ghost" size="icon" className="relative rounded-full bg-slate-100 hover:bg-slate-200">
            <Bell className="h-5 w-5 text-slate-600" />
            <Badge className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 bg-red-500 border-2 border-white">
              {dummyNotifications.length}
            </Badge>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-80 p-0 shadow-2xl border-slate-200" align="end">
          <div className="p-4 border-b bg-slate-50/50">
            <h4 className="font-bold text-slate-800 flex items-center gap-2">
              Notifications
            </h4>
          </div>
          <div className="max-h-80 overflow-y-auto">
            {dummyNotifications.map((notif) => (
              <div key={notif.id} className="p-4 border-b last:border-0 hover:bg-slate-50 transition-colors cursor-default">
                <div className="flex gap-3">
                  <div className="h-8 w-8 rounded-lg bg-blue-100 flex items-center justify-center shrink-0">
                    <Package className="h-4 w-4 text-blue-600" />
                  </div>
                  <div className="flex flex-col gap-0.5">
                    <p className="text-xs font-bold text-slate-900">Asset {notif.type === 'ASSET_REQUEST' ? 'Requested' : 'Return'}</p>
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
              View All Notifications <ArrowRight className="ml-2 h-3 w-3" />
            </Button>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}

export default NotificationBox
