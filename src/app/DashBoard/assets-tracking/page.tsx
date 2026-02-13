"use client"

import React, { useState } from "react"
import { 
  Truck, Wrench, Hammer, HardHat, Search, Plus, MapPin, 
  Calendar, Activity, Box, UserPlus, XCircle, User, Clock
} from "lucide-react"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge" 
import { Card, CardContent } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

import { globalAssets, Asset } from "@/Data/Asset/assets"
import { globalEmployees } from "@/Data/employee-details/employees"

export default function AssetsPage() {
  // State Management
  const [assets, setAssets] = useState<Asset[]>(globalAssets)
  const [filterStatus, setFilterStatus] = useState("all")
  const [filterCategory, setFilterCategory] = useState("all")
  const [searchQuery, setSearchQuery] = useState("")
  
  // Dialogs & Selection
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false)
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null)
  const [assignee, setAssignee] = useState("")

  const [formData, setFormData] = useState({
    name: "", category: "", siteLocation: "", status: "Available"
  })

  // --- Handlers ---

  const handleAddAsset = (e: React.FormEvent) => {
    e.preventDefault()
    
    // robust ID generation
    const maxIdNumber = assets.reduce((max, item) => {
        const num = parseInt(item.id.replace(/\D/g, ""), 10) || 0
        return num > max ? num : max
    }, 0)
    
    const newAsset: Asset = {
        id: `AST-${String(maxIdNumber + 1).padStart(3, '0')}`,
        name: formData.name,
        category: formData.category as any,
        status: formData.status as any,
        siteLocation: formData.siteLocation,
        assignedTo: null,
        assignedDate: null,
        purchaseDate: new Date().toISOString().split('T')[0]
    }

    globalAssets.push(newAsset)
    setAssets([...assets, newAsset])
    setIsDialogOpen(false)
    setFormData({ name: "", category: "", siteLocation: "", status: "Available" })
  }

  const handleAssignAsset = () => {
    if (!selectedAsset || !assignee) return

    const assetIndex = globalAssets.findIndex(a => a.id === selectedAsset.id)
    if (assetIndex !== -1) {
        globalAssets[assetIndex].assignedTo = assignee
        globalAssets[assetIndex].assignedDate = new Date().toISOString().split('T')[0] // Set Date to Today
        globalAssets[assetIndex].status = "In Use" 
    }

    setAssets([...globalAssets])
    setIsAssignDialogOpen(false)
    setAssignee("")
    setSelectedAsset(null)
  }

  const handleUnassign = (asset: Asset) => {
    const assetIndex = globalAssets.findIndex(a => a.id === asset.id)
    if (assetIndex !== -1) {
        globalAssets[assetIndex].assignedTo = null
        globalAssets[assetIndex].assignedDate = null
        globalAssets[assetIndex].status = "Available" 
    }
    setAssets([...globalAssets])
  }

  // --- Helpers & Filtering ---

  const filteredAssets = assets.filter((item) => {
    const matchesStatus = filterStatus === "all" || item.status === filterStatus
    const matchesCategory = filterCategory === "all" || item.category === filterCategory
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.id.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.siteLocation.toLowerCase().includes(searchQuery.toLowerCase())
    return matchesStatus && matchesSearch && matchesCategory
  })

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "Heavy Machinery": return <Truck className="h-5 w-5 text-amber-600" />
      case "Tools": return <Hammer className="h-5 w-5 text-slate-600" />
      case "Vehicles": return <Truck className="h-5 w-5 text-blue-600" />
      case "Safety Gear": return <HardHat className="h-5 w-5 text-red-600" />
      default: return <Box className="h-5 w-5 text-slate-600" />
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Available": return "bg-green-50 text-green-700 border-green-200"
      case "In Use": return "bg-blue-50 text-blue-700 border-blue-200"
      case "Maintenance": return "bg-orange-50 text-orange-700 border-orange-200"
      case "Retired": return "bg-red-50 text-red-700 border-red-200"
      default: return "bg-slate-50 text-slate-700"
    }
  }

  const stats = [
    { label: "Total Assets", value: assets.length, icon: Box, color: "text-blue-600", bg: "bg-blue-50" },
    { label: "Deployed", value: assets.filter(a => a.status === "In Use").length, icon: MapPin, color: "text-green-600", bg: "bg-green-50" },
    { label: "Available", value: assets.filter(a => a.status === "Available").length, icon: Wrench, color: "text-orange-600", bg: "bg-orange-50" },
    { label: "Vehicles", value: assets.filter(a => a.category === "Vehicles").length, icon: Truck, color: "text-purple-600", bg: "bg-purple-50" },
  ]

  return (
    <div className="space-y-6 px-5 mb-5">
      
      {/* Header & Add Button */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b pb-6">
        <div className="flex items-center gap-3">
          <div className="flex flex-col">
            <h1 className="text-2xl font-bold text-slate-900">Asset Tracking</h1>
            <p className="text-slate-500 text-sm">Monitor construction equipment allocation</p>
          </div>
        </div>
        
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
                <Button className="gap-2 bg-slate-950 text-white hover:bg-slate-800 shadow-sm">
                    <Plus className="h-4 w-4" /> Add Asset
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader><DialogTitle>Add New Equipment</DialogTitle></DialogHeader>
                <form onSubmit={handleAddAsset} className="grid gap-4 py-4">
                    <div className="grid gap-2">
                        <Label>Asset Name</Label>
                        <Input required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Ex: JCB Excavator 3DX" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="grid gap-2">
                            <Label>Category</Label>
                            <Select onValueChange={(val) => setFormData({...formData, category: val})}>
                                <SelectTrigger><SelectValue placeholder="Select Type" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Heavy Machinery">Heavy Machinery</SelectItem>
                                    <SelectItem value="Vehicles">Vehicles</SelectItem>
                                    <SelectItem value="Tools">Tools</SelectItem>
                                    <SelectItem value="Safety Gear">Safety Gear</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid gap-2">
                            <Label>Status</Label>
                            <Select onValueChange={(val) => setFormData({...formData, status: val})} defaultValue="Available">
                                <SelectTrigger><SelectValue placeholder="Status" /></SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="Available">Available</SelectItem>
                                    <SelectItem value="In Use">In Use</SelectItem>
                                    <SelectItem value="Maintenance">Maintenance</SelectItem>
                                    <SelectItem value="Retired">Retired</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <div className="grid gap-2">
                        <Label>Site Location</Label>
                        <Input required value={formData.siteLocation} onChange={e => setFormData({...formData, siteLocation: e.target.value})} placeholder="Ex: Site A" />
                    </div>
                    <DialogFooter className="mt-4"><Button type="submit">Save Asset</Button></DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
      </div>

      {/* Assignment Dialog */}
      <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
          <DialogContent className="sm:max-w-[400px]">
              <DialogHeader>
                  <DialogTitle>Assign Asset</DialogTitle>
                  <DialogDescription>Allocate <strong>{selectedAsset?.name}</strong> to:</DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                  <Select onValueChange={setAssignee}>
                      <SelectTrigger><SelectValue placeholder="Choose Employee..." /></SelectTrigger>
                      <SelectContent>
                          {globalEmployees.map((emp) => (
                              <SelectItem key={emp.id} value={emp.name}>{emp.name}</SelectItem>
                          ))}
                      </SelectContent>
                  </Select>
                  <Button onClick={handleAssignAsset} disabled={!assignee} className="w-full bg-slate-900 text-white">
                      Confirm Allocation
                  </Button>
              </div>
          </DialogContent>
      </Dialog>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => (
          <Card key={index} className="shadow-none border border-slate-200 rounded-xl">
            <CardContent className="p-5 flex flex-col justify-between h-full">
              <div className="flex justify-between items-start">
                <span className="text-sm font-medium text-slate-500">{stat.label}</span>
                <div className={`p-2 rounded-lg ${stat.bg}`}><stat.icon className={`h-4 w-4 ${stat.color}`} /></div>
              </div>
              <div className="mt-4"><span className="text-3xl font-bold text-slate-900">{stat.value}</span></div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-slate-50/50 p-1 rounded-xl">
        <div className="relative w-full md:w-96">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input 
            placeholder="Search assets..." 
            value={searchQuery} 
            onChange={(e) => setSearchQuery(e.target.value)} 
            className="pl-10 bg-slate-100 border-none" 
          />
        </div>
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto p-1">
            <Select onValueChange={setFilterCategory} defaultValue="all">
              <SelectTrigger className="w-[160px] bg-white border-none shadow-sm"><SelectValue placeholder="All Categories" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="Heavy Machinery">Heavy Machinery</SelectItem>
                <SelectItem value="Vehicles">Vehicles</SelectItem>
                <SelectItem value="Tools">Tools</SelectItem>
                <SelectItem value="Safety Gear">Safety Gear</SelectItem>
              </SelectContent>
            </Select>
            {["all", "Available", "In Use", "Maintenance"].map((status) => (
                <Button 
                    key={status} 
                    size="sm" 
                    variant={filterStatus === status ? "default" : "outline"} 
                    className="capitalize border-none shadow-sm" 
                    onClick={() => setFilterStatus(status)}
                >
                    {status}
                </Button>
            ))}
        </div>
      </div>

      {/* Assets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mb-5">
        {filteredAssets.map((asset) => (
          <Card key={asset.id} className="shadow-none border border-slate-200 rounded-xl overflow-hidden hover:shadow-md transition-all">
            <CardContent className="p-0">
                <div className="p-6 border-b border-slate-100 bg-white">
                    <div className="flex justify-between items-start mb-4">
                        <div className="p-3 rounded-xl bg-slate-50 border border-slate-100">{getCategoryIcon(asset.category)}</div>
                        <Badge variant="outline" className={`font-medium ${getStatusColor(asset.status)}`}>{asset.status}</Badge>
                    </div>
                    <div>
                        <h3 className="font-semibold text-lg text-slate-900 mb-1">{asset.name}</h3>
                        <p className="text-xs text-slate-400 font-mono">{asset.id}</p>
                    </div>
                </div>

                <div className="p-4 bg-slate-50/50 space-y-3">
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-500 flex items-center gap-2"><Activity className="h-3.5 w-3.5" /> Category</span>
                        <span className="font-medium text-slate-700">{asset.category}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                        <span className="text-slate-500 flex items-center gap-2"><MapPin className="h-3.5 w-3.5" /> Location</span>
                        <span className="font-medium text-slate-700 truncate max-w-[150px]">{asset.siteLocation}</span>
                    </div>
                    {/* Only show Allotted Date if it exists */}
                    {asset.assignedDate && (
                      <div className="flex items-center justify-between text-sm">
                          <span className="text-slate-500 flex items-center gap-2"><Clock className="h-3.5 w-3.5" /> Allocated</span>
                          <span className="font-medium text-slate-700">{asset.assignedDate}</span>
                      </div>
                    )}
                </div>
                
                <div className="p-3 px-6 bg-white border-t border-slate-100">
                    {asset.assignedTo ? (
                        <div className="flex items-center justify-between w-full">
                             <div className="flex flex-col">
                                <span className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Assigned To</span>
                                <div className="flex items-center gap-2">
                                    <User className="h-3 w-3 text-slate-400" />
                                    <span className="text-sm font-medium text-slate-900">{asset.assignedTo}</span>
                                </div>
                             </div>
                             <Button 
                                variant="ghost" 
                                size="icon" 
                                onClick={() => handleUnassign(asset)} 
                                className="h-8 w-8 text-red-500 hover:text-red-600 hover:bg-red-50"
                                title="Unassign Asset"
                             >
                                <XCircle className="h-4 w-4" />
                             </Button>
                        </div>
                    ) : (
                        <Button 
                            variant="outline" 
                            size="sm" 
                            className="w-full gap-2 text-blue-600 border-blue-200 hover:bg-blue-50" 
                            onClick={() => { setSelectedAsset(asset); setIsAssignDialogOpen(true); }}
                        >
                            <UserPlus className="h-4 w-4" /> Assign to Staff
                        </Button>
                    )}
                </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}