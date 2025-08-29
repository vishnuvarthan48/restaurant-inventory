"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, Plus, Trash2, Save, Send, Search } from "lucide-react"
import { toast } from "sonner"

// Mock data
const mockWarehouses = [
  { id: "1", name: "Central Store", type: "Main" },
  { id: "2", name: "Downtown Store", type: "Branch" },
  { id: "3", name: "Mall Store", type: "Branch" },
]

const mockRawItems = [
  { id: "1", name: "Tomatoes", sku: "RM001", uom: "KG" },
  { id: "2", name: "Onions", sku: "RM002", uom: "KG" },
  { id: "3", name: "Rice", sku: "RM003", uom: "KG" },
  { id: "4", name: "Dal", sku: "RM004", uom: "KG" },
  { id: "5", name: "Cooking Oil", sku: "RM005", uom: "Litre" },
]

interface StoreWasteItem {
  id: string
  itemId: string
  itemName: string
  sku: string
  uom: string
  batchNo: string
  expiryDate: string
  qtyWasted: number
  reason: string
  costValue: number
}

export default function StoreWasteEntryPage() {
  const [currentView, setCurrentView] = useState<"list" | "create">("list")
  const [searchTerm, setSearchTerm] = useState("")
  const [formData, setFormData] = useState({
    warehouseId: "",
    recordDate: new Date().toISOString().split("T")[0],
    remarks: "",
  })
  const [wasteItems, setWasteItems] = useState<StoreWasteItem[]>([])
  const [selectedItem, setSelectedItem] = useState("")

  const handleAddItem = () => {
    const item = mockRawItems.find((i) => i.id === selectedItem)
    if (!item) return

    const newItem: StoreWasteItem = {
      id: Date.now().toString(),
      itemId: item.id,
      itemName: item.name,
      sku: item.sku,
      uom: item.uom,
      batchNo: "",
      expiryDate: "",
      qtyWasted: 0,
      reason: "",
      costValue: 0,
    }

    setWasteItems([...wasteItems, newItem])
    setSelectedItem("")
    toast.success("Item added to waste record")
  }

  const updateWasteItem = (id: string, field: keyof StoreWasteItem, value: any) => {
    setWasteItems((items) =>
      items.map((item) => {
        if (item.id === id) {
          const updated = { ...item, [field]: value }
          if (field === "qtyWasted") {
            updated.costValue = updated.qtyWasted * 30 // Mock unit cost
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
    if (!formData.warehouseId) {
      toast.error("Please select warehouse")
      return
    }
    if (wasteItems.length === 0) {
      toast.error("Please add at least one waste item")
      return
    }

    toast.success(`Store waste record ${status.toLowerCase()} successfully`)
    setCurrentView("list")
    setFormData({ warehouseId: "", recordDate: new Date().toISOString().split("T")[0], remarks: "" })
    setWasteItems([])
  }

  const totalWasteValue = wasteItems.reduce((sum, item) => sum + item.costValue, 0)

  if (currentView === "create") {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" onClick={() => setCurrentView("list")}>
              <ArrowLeft className="h-4 w-4" />
              Back to Store Waste Records
            </Button>
            <div>
              <h2 className="text-3xl font-bold tracking-tight">Store Waste Entry</h2>
              <p className="text-muted-foreground">Record raw/semi-finished goods wastage</p>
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
          <Card className="flex flex-col">
            <CardHeader>
              <CardTitle>Store Waste Items</CardTitle>
              <CardDescription>Total Waste Value: ₹{totalWasteValue.toFixed(2)}</CardDescription>
            </CardHeader>
            <CardContent className="flex-1 overflow-auto space-y-4">
              <div className="grid grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg">
                <div>
                  <Label htmlFor="warehouse">Warehouse *</Label>
                  <Select
                    value={formData.warehouseId}
                    onValueChange={(value) => setFormData({ ...formData, warehouseId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select warehouse" />
                    </SelectTrigger>
                    <SelectContent>
                      {mockWarehouses.map((warehouse) => (
                        <SelectItem key={warehouse.id} value={warehouse.id}>
                          {warehouse.name}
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
                        <Label>Batch No</Label>
                        <Input
                          value={item.batchNo}
                          onChange={(e) => updateWasteItem(item.id, "batchNo", e.target.value)}
                          placeholder="Enter batch number"
                        />
                      </div>
                      <div>
                        <Label>Expiry Date</Label>
                        <Input
                          type="date"
                          value={item.expiryDate}
                          onChange={(e) => updateWasteItem(item.id, "expiryDate", e.target.value)}
                        />
                      </div>
                      <div>
                        <Label>Qty Wasted</Label>
                        <Input
                          type="number"
                          value={item.qtyWasted}
                          onChange={(e) =>
                            updateWasteItem(item.id, "qtyWasted", Number.parseFloat(e.target.value) || 0)
                          }
                        />
                      </div>
                      <div>
                        <Label>Reason</Label>
                        <Select
                          value={item.reason}
                          onValueChange={(value) => updateWasteItem(item.id, "reason", value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select reason" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Expired">Expired</SelectItem>
                            <SelectItem value="Damaged">Damaged</SelectItem>
                            <SelectItem value="Spillage">Spillage</SelectItem>
                            <SelectItem value="Quality Issue">Quality Issue</SelectItem>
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

          <Card>
            <CardHeader>
              <CardTitle>Add Raw/Semi-finished Items</CardTitle>
              <CardDescription>Select items to add to waste record</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-2">
                <Select value={selectedItem} onValueChange={setSelectedItem}>
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Select item" />
                  </SelectTrigger>
                  <SelectContent>
                    {mockRawItems.map((item) => (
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
                {mockRawItems.map((item) => (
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
          <h2 className="text-3xl font-bold tracking-tight">Store Waste Entry</h2>
          <p className="text-muted-foreground">Manage raw/semi-finished goods wastage records</p>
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
                placeholder="Search by warehouse..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-muted-foreground">
            No store waste records found. Click "New Waste Record" to create one.
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
