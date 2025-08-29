"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { ArrowLeft, Plus, Trash2, Save, Send, Search } from "lucide-react"
import { toast } from "sonner"

// Mock data
const mockOrgUnits = [
  { id: "1", name: "Downtown Restaurant", type: "Restaurant" },
  { id: "2", name: "Mall Restaurant", type: "Restaurant" },
  { id: "3", name: "Airport Restaurant", type: "Restaurant" },
]

const mockFinishedItems = [
  { id: "1", name: "Sambar", sku: "FG001", uom: "Litre", preserveDays: 0 },
  { id: "2", name: "Coconut Chutney", sku: "FG002", uom: "Litre", preserveDays: 0 },
  { id: "3", name: "Idly Batter", sku: "FG003", uom: "Litre", preserveDays: 1 },
  { id: "4", name: "Dosa Batter", sku: "FG004", uom: "Litre", preserveDays: 1 },
  { id: "5", name: "Rasam", sku: "FG005", uom: "Litre", preserveDays: 0 },
]

const mockWasteRecords = [
  {
    id: "1",
    recordDate: "2024-01-15",
    orgUnit: "Downtown Restaurant",
    status: "Approved",
    totalValue: 1250.0,
    itemCount: 3,
  },
  {
    id: "2",
    recordDate: "2024-01-14",
    orgUnit: "Mall Restaurant",
    status: "Pending",
    totalValue: 890.5,
    itemCount: 2,
  },
]

interface WasteItem {
  id: string
  itemId: string
  itemName: string
  sku: string
  uom: string
  qtyPrepared: number
  qtySold: number
  qtyPreserved: number
  qtyWasted: number
  reason: string
  costValue: number
  batchNo?: string
}

export default function RestaurantWasteEntryPage() {
  const [currentView, setCurrentView] = useState<"list" | "create">("list")
  const [searchTerm, setSearchTerm] = useState("")
  const [formData, setFormData] = useState({
    orgUnitId: "",
    recordDate: new Date().toISOString().split("T")[0],
    remarks: "",
  })
  const [wasteItems, setWasteItems] = useState<WasteItem[]>([])
  const [selectedItem, setSelectedItem] = useState("")

  const handleAddItem = () => {
    const item = mockFinishedItems.find((i) => i.id === selectedItem)
    if (!item) return

    const newItem: WasteItem = {
      id: Date.now().toString(),
      itemId: item.id,
      itemName: item.name,
      sku: item.sku,
      uom: item.uom,
      qtyPrepared: 0,
      qtySold: 0,
      qtyPreserved: 0,
      qtyWasted: 0,
      reason: "",
      costValue: 0,
    }

    setWasteItems([...wasteItems, newItem])
    setSelectedItem("")
    toast.success("Item added to waste record")
  }

  const updateWasteItem = (id: string, field: keyof WasteItem, value: any) => {
    setWasteItems((items) =>
      items.map((item) => {
        if (item.id === id) {
          const updated = { ...item, [field]: value }
          // Auto-calculate wasted quantity
          if (field === "qtyPrepared" || field === "qtySold" || field === "qtyPreserved") {
            updated.qtyWasted = Math.max(0, updated.qtyPrepared - updated.qtySold - updated.qtyPreserved)
            updated.costValue = updated.qtyWasted * 25 // Mock unit cost
          }
          return updated
        }
        return item
      }),
    )
  }

  const removeWasteItem = (id: string) => {
    setWasteItems((items) => items.filter((item) => item.id !== id))
    toast.success("Item removed from waste record")
  }

  const handleSubmit = (status: "Draft" | "Submitted") => {
    if (!formData.orgUnitId) {
      toast.error("Please select organization unit")
      return
    }
    if (wasteItems.length === 0) {
      toast.error("Please add at least one waste item")
      return
    }

    toast.success(`Waste record ${status.toLowerCase()} successfully`)
    setCurrentView("list")
    // Reset form
    setFormData({ orgUnitId: "", recordDate: new Date().toISOString().split("T")[0], remarks: "" })
    setWasteItems([])
  }

  const filteredRecords = mockWasteRecords.filter((record) =>
    record.orgUnit.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const totalWasteValue = wasteItems.reduce((sum, item) => sum + item.costValue, 0)

  if (currentView === "create") {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => setCurrentView("list")}>
              <ArrowLeft className="h-4 w-4" />
              Back to Waste Records
            </Button>
            <div>
              <h2 className="text-3xl font-bold tracking-tight">Restaurant Waste Entry</h2>
              <p className="text-muted-foreground">Record finished goods wastage and preservation</p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => handleSubmit("Draft")}>
              <Save className="h-4 w-4 mr-2" />
              Save Draft
            </Button>
            <Button onClick={() => handleSubmit("Submitted")}>
              <Send className="h-4 w-4 mr-2" />
              Submit for Approval
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-[calc(100vh-200px)]">
          {/* Left Panel - Waste Items */}
          <Card className="flex flex-col">
            <CardHeader>
              <CardTitle>Waste Items</CardTitle>
              <CardDescription>Total Waste Value: ₹{totalWasteValue.toFixed(2)}</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 overflow-auto space-y-4">
              {/* Form Details */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg">
                <div>
                  <Label htmlFor="orgUnit">Organization Unit *</Label>
                  <Select
                    value={formData.orgUnitId}
                    onValueChange={(value) => setFormData({ ...formData, orgUnitId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select restaurant" />
                    </SelectTrigger>
                    <SelectContent>
                      {mockOrgUnits.map((unit) => (
                        <SelectItem key={unit.id} value={unit.id}>
                          {unit.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="recordDate">Record Date</Label>
                  <Input
                    type="date"
                    value={formData.recordDate}
                    onChange={(e) => setFormData({ ...formData, recordDate: e.target.value })}
                  />
                </div>
              </div>

              {/* Waste Items List */}
              <div className="space-y-3">
                {wasteItems.map((item) => (
                  <Card key={item.id} className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="font-medium">{item.itemName}</h4>
                        <p className="text-sm text-muted-foreground">
                          {item.sku} • {item.uom}
                        </p>
                      </div>
                      <Button variant="ghost" size="sm" onClick={() => removeWasteItem(item.id)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <Label>Qty Prepared</Label>
                        <Input
                          type="number"
                          value={item.qtyPrepared}
                          onChange={(e) =>
                            updateWasteItem(item.id, "qtyPrepared", Number.parseFloat(e.target.value) || 0)
                          }
                        />
                      </div>
                      <div>
                        <Label>Qty Sold</Label>
                        <Input
                          type="number"
                          value={item.qtySold}
                          onChange={(e) => updateWasteItem(item.id, "qtySold", Number.parseFloat(e.target.value) || 0)}
                        />
                      </div>
                      <div>
                        <Label>Qty Preserved</Label>
                        <Input
                          type="number"
                          value={item.qtyPreserved}
                          onChange={(e) =>
                            updateWasteItem(item.id, "qtyPreserved", Number.parseFloat(e.target.value) || 0)
                          }
                        />
                      </div>
                      <div>
                        <Label>Qty Wasted (Auto)</Label>
                        <Input value={item.qtyWasted} disabled />
                      </div>
                      <div className="col-span-2">
                        <Label>Reason for Wastage</Label>
                        <Select
                          value={item.reason}
                          onValueChange={(value) => updateWasteItem(item.id, "reason", value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select reason" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Unsold">Unsold</SelectItem>
                            <SelectItem value="Spoiled">Spoiled</SelectItem>
                            <SelectItem value="Quality Issue">Quality Issue</SelectItem>
                            <SelectItem value="Expired">Expired</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    <div className="mt-2 text-right">
                      <span className="text-sm font-medium">Cost Value: ₹{item.costValue.toFixed(2)}</span>
                    </div>
                  </Card>
                ))}
              </div>

              <div>
                <Label>Remarks</Label>
                <Textarea
                  value={formData.remarks}
                  onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                  placeholder="Additional remarks..."
                />
              </div>
            </CardContent>
          </Card>

          {/* Right Panel - Add Items */}
          <Card>
            <CardHeader>
              <CardTitle>Add Finished Items</CardTitle>
              <CardDescription>Select items to add to waste record</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Select value={selectedItem} onValueChange={setSelectedItem}>
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Select finished item" />
                  </SelectTrigger>
                  <SelectContent>
                    {mockFinishedItems.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.name} ({item.sku})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button onClick={handleAddItem} disabled={!selectedItem}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              <div className="space-y-3">
                {mockFinishedItems.map((item) => (
                  <Card
                    key={item.id}
                    className="p-3 hover:bg-muted/50 cursor-pointer"
                    onClick={() => setSelectedItem(item.id)}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">{item.name}</h4>
                        <p className="text-sm text-muted-foreground">
                          {item.sku} • {item.uom}
                        </p>
                      </div>
                      <div className="text-right">
                        <Badge variant={item.preserveDays > 0 ? "secondary" : "destructive"}>
                          {item.preserveDays > 0 ? `${item.preserveDays}d preserve` : "No preserve"}
                        </Badge>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Restaurant Waste Entry</h2>
          <p className="text-muted-foreground">Manage finished goods wastage records</p>
        </div>
        <Button onClick={() => setCurrentView("create")}>
          <Plus className="h-4 w-4 mr-2" />
          New Waste Record
        </Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search by restaurant..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredRecords.map((record) => (
              <Card key={record.id} className="p-4 hover:bg-muted/50">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium">{record.orgUnit}</h4>
                      <Badge variant={record.status === "Approved" ? "default" : "secondary"}>{record.status}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {record.recordDate} • {record.itemCount} items • ₹{record.totalValue.toFixed(2)}
                    </p>
                  </div>
                  <Button variant="outline" size="sm">
                    View Details
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
