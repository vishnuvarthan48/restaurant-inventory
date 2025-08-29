"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Search, Plus, Truck, ArrowLeft, Save, Send } from "lucide-react"
import { toast } from "sonner"

// Mock data
const mockProductionRequests = [
  {
    id: "PR-2024-001",
    restaurantName: "Downtown Branch",
    orgUnitId: 1,
    items: [
      { id: 1, name: "Sambar", sku: "FG-SAM-001", requestedQty: 15, fulfilledQty: 0, availableQty: 12, uom: "Liters" },
      { id: 2, name: "Rasam", sku: "FG-RAS-001", requestedQty: 10, fulfilledQty: 0, availableQty: 8, uom: "Liters" },
    ],
  },
  {
    id: "PR-2024-002",
    restaurantName: "Mall Branch",
    orgUnitId: 2,
    items: [
      { id: 1, name: "Sambar", sku: "FG-SAM-001", requestedQty: 20, fulfilledQty: 5, availableQty: 12, uom: "Liters" },
      {
        id: 3,
        name: "Curd Rice",
        sku: "FG-CUR-001",
        requestedQty: 25,
        fulfilledQty: 0,
        availableQty: 20,
        uom: "Portions",
      },
    ],
  },
]

const mockVehicles = [
  { id: 1, number: "KA-01-AB-1234", capacity: "500kg", gpsId: "GPS001", isActive: true },
  { id: 2, number: "KA-02-CD-5678", capacity: "750kg", gpsId: "GPS002", isActive: true },
  { id: 3, number: "KA-03-EF-9012", capacity: "1000kg", gpsId: "GPS003", isActive: true },
]

const mockOrgUnits = [
  { id: 1, name: "Downtown Branch", type: "Restaurant" },
  { id: 2, name: "Mall Branch", type: "Restaurant" },
  { id: 3, name: "Central Kitchen", type: "Production" },
]

interface DispatchItem {
  prLineId: string
  prId: string
  itemId: number
  itemName: string
  sku: string
  requestedQty: number
  dispatchedQty: number
  uom: string
  availableQty: number
}

export default function CreateDispatchPage() {
  const [currentView, setCurrentView] = useState<"list" | "create">("list")
  const [selectedPRs, setSelectedPRs] = useState<string[]>([])
  const [dispatchItems, setDispatchItems] = useState<DispatchItem[]>([])
  const [searchTerm, setSearchTerm] = useState("")

  // Form data
  const [formData, setFormData] = useState({
    fromOrgUnit: "3", // Central Kitchen
    toOrgUnit: "",
    vehicleId: "",
    driverName: "",
    dispatchDate: new Date().toISOString().split("T")[0],
    remarks: "",
  })

  const filteredPRs = mockProductionRequests.filter(
    (pr) =>
      pr.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pr.restaurantName.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handlePRSelection = (prId: string) => {
    const isSelected = selectedPRs.includes(prId)
    if (isSelected) {
      setSelectedPRs((prev) => prev.filter((id) => id !== prId))
      setDispatchItems((prev) => prev.filter((item) => item.prId !== prId))
    } else {
      setSelectedPRs((prev) => [...prev, prId])
      const pr = mockProductionRequests.find((p) => p.id === prId)
      if (pr) {
        const newItems = pr.items.map((item) => ({
          prLineId: `${prId}-${item.id}`,
          prId: prId,
          itemId: item.id,
          itemName: item.name,
          sku: item.sku,
          requestedQty: item.requestedQty - item.fulfilledQty,
          dispatchedQty: Math.min(item.requestedQty - item.fulfilledQty, item.availableQty),
          uom: item.uom,
          availableQty: item.availableQty,
        }))
        setDispatchItems((prev) => [...prev, ...newItems])

        // Auto-select destination org unit if only one PR selected
        if (selectedPRs.length === 0) {
          setFormData((prev) => ({ ...prev, toOrgUnit: pr.orgUnitId.toString() }))
        }
      }
    }
  }

  const updateDispatchQty = (prLineId: string, qty: number) => {
    setDispatchItems((prev) =>
      prev.map((item) =>
        item.prLineId === prLineId
          ? { ...item, dispatchedQty: Math.min(qty, item.availableQty, item.requestedQty) }
          : item,
      ),
    )
  }

  const handleSubmit = (status: "draft" | "issued") => {
    if (!formData.toOrgUnit || !formData.vehicleId || dispatchItems.length === 0) {
      toast.error("Please fill all required fields and add items")
      return
    }

    const dispatchData = {
      ...formData,
      items: dispatchItems,
      status: status,
      totalItems: dispatchItems.length,
      totalQty: dispatchItems.reduce((sum, item) => sum + item.dispatchedQty, 0),
    }

    console.log("Dispatch Data:", dispatchData)
    toast.success(`Dispatch ${status === "draft" ? "saved as draft" : "issued"} successfully!`)

    // Reset form
    setCurrentView("list")
    setSelectedPRs([])
    setDispatchItems([])
    setFormData({
      fromOrgUnit: "3",
      toOrgUnit: "",
      vehicleId: "",
      driverName: "",
      dispatchDate: new Date().toISOString().split("T")[0],
      remarks: "",
    })
  }

  if (currentView === "list") {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Dispatch Management</h2>
            <p className="text-muted-foreground">Create and manage finished goods dispatches</p>
          </div>
          <Button onClick={() => setCurrentView("create")}>
            <Plus className="mr-2 h-4 w-4" />
            Create Dispatch
          </Button>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Recent Dispatches</CardTitle>
            <CardDescription>View and manage existing dispatch documents</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center py-8 text-muted-foreground">
              No dispatches created yet. Click "Create Dispatch" to get started.
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={() => setCurrentView("list")}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dispatches
          </Button>
          <div>
            <h2 className="text-3xl font-bold tracking-tight">Create Dispatch</h2>
            <p className="text-muted-foreground">Create dispatch document from production requests</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => handleSubmit("draft")}>
            <Save className="mr-2 h-4 w-4" />
            Save Draft
          </Button>
          <Button onClick={() => handleSubmit("issued")}>
            <Send className="mr-2 h-4 w-4" />
            Issue Dispatch
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 h-[calc(100vh-240px)]">
        {/* Left Panel - Dispatch Details & Items */}
        <Card className="flex flex-col">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2">
              <Truck className="h-5 w-5" />
              Dispatch Details
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 space-y-4 overflow-y-auto">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="fromOrgUnit">From Organization</Label>
                <Select
                  value={formData.fromOrgUnit}
                  onValueChange={(value) => setFormData((prev) => ({ ...prev, fromOrgUnit: value }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {mockOrgUnits
                      .filter((org) => org.type === "Production")
                      .map((org) => (
                        <SelectItem key={org.id} value={org.id.toString()}>
                          {org.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="toOrgUnit">To Organization *</Label>
                <Select
                  value={formData.toOrgUnit}
                  onValueChange={(value) => setFormData((prev) => ({ ...prev, toOrgUnit: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select destination" />
                  </SelectTrigger>
                  <SelectContent>
                    {mockOrgUnits
                      .filter((org) => org.type === "Restaurant")
                      .map((org) => (
                        <SelectItem key={org.id} value={org.id.toString()}>
                          {org.name}
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="vehicleId">Vehicle *</Label>
                <Select
                  value={formData.vehicleId}
                  onValueChange={(value) => setFormData((prev) => ({ ...prev, vehicleId: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select vehicle" />
                  </SelectTrigger>
                  <SelectContent>
                    {mockVehicles
                      .filter((v) => v.isActive)
                      .map((vehicle) => (
                        <SelectItem key={vehicle.id} value={vehicle.id.toString()}>
                          {vehicle.number} ({vehicle.capacity})
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="driverName">Driver Name</Label>
                <Input
                  id="driverName"
                  value={formData.driverName}
                  onChange={(e) => setFormData((prev) => ({ ...prev, driverName: e.target.value }))}
                  placeholder="Enter driver name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="dispatchDate">Dispatch Date</Label>
                <Input
                  id="dispatchDate"
                  type="date"
                  value={formData.dispatchDate}
                  onChange={(e) => setFormData((prev) => ({ ...prev, dispatchDate: e.target.value }))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="remarks">Remarks</Label>
              <Textarea
                id="remarks"
                value={formData.remarks}
                onChange={(e) => setFormData((prev) => ({ ...prev, remarks: e.target.value }))}
                placeholder="Enter any remarks"
                rows={3}
              />
            </div>

            <Separator />

            <div className="space-y-4 flex-1">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">Dispatch Items ({dispatchItems.length})</h4>
                <Badge variant="secondary">
                  Total Qty: {dispatchItems.reduce((sum, item) => sum + item.dispatchedQty, 0)}
                </Badge>
              </div>

              <div className="space-y-2 flex-1 overflow-y-auto">
                {dispatchItems.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    Select production requests from the right panel to add items
                  </div>
                ) : (
                  dispatchItems.map((item) => (
                    <Card key={item.prLineId} className="p-3">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="font-medium">{item.itemName}</div>
                          <div className="text-sm text-muted-foreground">
                            {item.sku} • From {item.prId}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="text-right">
                            <Input
                              type="number"
                              value={item.dispatchedQty}
                              onChange={(e) => updateDispatchQty(item.prLineId, Number(e.target.value))}
                              className="w-20 text-right"
                              min="0"
                              max={Math.min(item.availableQty, item.requestedQty)}
                            />
                            <div className="text-xs text-muted-foreground">
                              /{item.requestedQty} {item.uom}
                            </div>
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Right Panel - Production Request Selection */}
        <Card className="flex flex-col">
          <CardHeader className="pb-4">
            <CardTitle>Select Production Requests</CardTitle>
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4" />
              <Input
                placeholder="Search by PR ID or restaurant..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1"
              />
            </div>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto">
            <div className="space-y-4">
              {filteredPRs.map((pr) => (
                <Card
                  key={pr.id}
                  className={`cursor-pointer transition-colors ${
                    selectedPRs.includes(pr.id) ? "ring-2 ring-primary" : "hover:bg-muted/50"
                  }`}
                  onClick={() => handlePRSelection(pr.id)}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <div className="font-medium">{pr.id}</div>
                        <div className="text-sm text-muted-foreground">{pr.restaurantName}</div>
                      </div>
                      <Badge variant={selectedPRs.includes(pr.id) ? "default" : "secondary"}>
                        {selectedPRs.includes(pr.id) ? "Selected" : "Available"}
                      </Badge>
                    </div>

                    <div className="space-y-2">
                      {pr.items.map((item) => (
                        <div key={item.id} className="flex items-center justify-between text-sm">
                          <div className="flex-1">
                            <span className="font-medium">{item.name}</span>
                            <span className="text-muted-foreground ml-2">({item.sku})</span>
                          </div>
                          <div className="text-right">
                            <div>
                              Req: {item.requestedQty - item.fulfilledQty} {item.uom}
                            </div>
                            <div className="text-muted-foreground">Avail: {item.availableQty}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
