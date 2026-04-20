"use client"

import React from 'react'
import { Check, X, Package, User, Clock } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

export default function NotificationsPage() {
  // Use your useQuery hook here to fetch these from the API
  const notifications = [
    { id: 1, employee: "Naushad Khan", asset: "MacBook Pro", type: "RETURN", serial: "MBP-2024-001" },
    { id: 2, employee: "Sahil Shaikh", asset: "Dell Monitor", type: "REQUEST", serial: "DL-99-002" },
  ]

  const handleAction = (id: number, action: 'accept' | 'reject') => {
    console.log(`Action ${action} for notification ${id}`)
    // Use useMutation here to call your API (AcceptReturnAction or similar)
  }

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Asset Management Notifications</h1>
        <p className="text-slate-500">Review and process employee asset requests or returns.</p>
      </div>

      <div className="grid gap-4">
        {notifications.map((n) => (
          <Card key={n.id} className="overflow-hidden border-slate-200 shadow-sm hover:shadow-md transition-all">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex items-start gap-4">
                  <div className={`h-12 w-12 rounded-xl flex items-center justify-center shrink-0 ${n.type === 'RETURN' ? 'bg-amber-100 text-amber-700' : 'bg-blue-100 text-blue-700'}`}>
                    <Package className="h-6 w-6" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-slate-900">{n.employee}</h3>
                      <Badge variant="outline" className={n.type === 'RETURN' ? 'border-amber-200 bg-amber-50 text-amber-700' : 'border-blue-200 bg-blue-50 text-blue-700'}>
                        {n.type === 'RETURN' ? 'Returning Asset' : 'Requesting Asset'}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-600 flex items-center gap-1.5">
                      <Package className="h-3.5 w-3.5" /> {n.asset} (S/N: {n.serial})
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <Button 
                    variant="outline" 
                    className="border-red-200 text-red-600 hover:bg-red-50 font-bold gap-2"
                    onClick={() => handleAction(n.id, 'reject')}
                  >
                    <X className="h-4 w-4" /> Reject
                  </Button>
                  <Button 
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold gap-2 shadow-lg shadow-emerald-100"
                    onClick={() => handleAction(n.id, 'accept')}
                  >
                    <Check className="h-4 w-4" /> Accept
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}