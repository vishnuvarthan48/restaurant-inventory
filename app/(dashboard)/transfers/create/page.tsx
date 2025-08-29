"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"
import { ArrowRightLeft, Plus, Edit, Trash2, Package, Building2, CheckCircle, Clock, AlertCircle, Search } from 'lucide-react'

// Sample data
const warehouses = [
  { id: 1, name: "Main Warehouse", orgUnit: "Head Office", type: "Both", location: "Central District" },
  { id: 2, name: "Kitchen Storage", orgUnit: "Central Kitchen", type: "Raw", location: "Kitchen Complex" },
  { id: 3, name: "Downtown Store", orgUnit: "Downtown Restaurant", type: "Finished", location: "Downtown Mall" },
  { id: 4, name: "Mall Store", orgUnit: "Mall Restaurant", type: "Finished", location: "Shopping Mall" },
  { id: 5, name: "Airport Store", orgUnit: "Airport Restaurant", type: "Both", location: "Airport Terminal" },
]

const items = [
  { id: 1, name: "Basmati Rice", sku: "BR001", category: "Grains", baseUOM: "KG", currentStock: 50 },
  { id: 2, name: "Chicken Breast", sku: "CB001", category: "Meat", baseUOM: "KG", currentStock: 25 },
  { id: 3, name: "Onions", sku: "ON001", category: "Vegetables", baseUOM: "KG", currentStock: 30 },
  { id: 4, name: "Tomatoes", sku: "TM001", category: "Vegetables", baseUOM: "KG", currentStock: 20 },
  { id: 5, name: "Cooking Oil", sku: "CO001", category: "Oil", baseUOM: "LTR", currentStock: 15 },
  { id: 6, name: "Chicken Biryani", sku: "CBR001", category: "Ready Food", baseUOM: "PCS", currentStock: 12 },
]

const uoms = [
  { id: 1, code: "KG", name: "Kilogram" },
  { id: 2, code: "GM", name: "Gram" },
  { id: 3, code: "LTR", name: "Liter" },
  { id: 4, code: "ML", name: "Milliliter" },
  { id: 5, code: "PCS", name: "Pieces" },
]

export default function CreateTransferPage() {
  const [currentStep, setCurrentStep] = useState(1)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  
  // Transfer header data
  const [transferData, setTransferData] = useState({
    fromWarehouse: "",
    toWarehouse: "",
    transferDate: new Date().toISOString().split('T')[0],
    expectedDate: "",
    priority: "normal",
    remarks: "",
    transferType: "regular"
  })
  
  // Transfer items
  const [transferItems, setTransferItems] = useState<any[]>([])
  const [newItem, setNewItem] = useState({
    itemId: "",
    requestedQty: "",
    uom: "",
    remarks: "",
    urgent: false
  })

  const handleAddItem = () => {
    if (newItem.itemId && newItem.requestedQty && newItem.uom) {
      const item = items.find(i => i.id.toString() === newItem.itemId)
      const transferItem = {
        id: Date.now(),
        itemId: parseInt(newItem.itemId),
        itemName: item?.name || "",
        sku: item?.sku || "",
        requestedQty: parseFloat(newItem.requestedQty),
        uom: newItem.uom,
        currentStock: item?.currentStock || 0,
        remarks: newItem.remarks,
        urgent: newItem.urgent
      }
      setTransferItems([...transferItems, transferItem])
      setNewItem({
        itemId: "",
        requestedQty: "",
        uom: "",
        remarks: "",
        urgent: false
      })
    }
  }

  const handleRemoveItem = (id: number) => {
    setTransferItems(transferItems.filter(item => item.id !== id))
  }

  const handleSubmit = () => {
    console.log("Transfer submitted:", { transferData, transferItems })
    // Reset form or redirect
    setCurrentStep(1)
    setTransferData({
      fromWarehouse: "",
      toWarehouse: "",
      transferDate: new Date().toISOString().split('T')[0],
      expectedDate: "",
      priority: "normal",
      remarks: "",
      transferType: "regular"
    })
    setTransferItems([])
  }

  const filteredItems = items.filter(item =>
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    item.sku.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const StepIndicator = ({ step, title, completed }: { step: number, title: string, completed: boolean }) => (
    <div className={`flex items-center gap-2 ${currentStep === step ? 'text-blue-600' : completed ? 'text-green-600' : 'text-gray-400'}`}>
      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
        currentStep === step ? 'bg-blue-100 text-blue-600' : 
        completed ? 'bg-green-100 text-green-600' : 
        'bg-gray-100 text-gray-400'
      }`}>
        {completed ? <CheckCircle className="h-4 w-4" /> : step}
      </div>
      <span className="text-sm font-medium">{title}</span>
    </div>
  )

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent": return "bg-red-100 text-red-800"
      case "high": return "bg-orange-100 text-orange-800"
      case "normal": return "bg-blue-100 text-blue-800"
      case "low": return "bg-gray-100 text-gray-800"
      default: return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center gap-4">
        <SidebarTrigger />
        <Separator orientation="vertical" className="h-6" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Create Store Transfer</h1>
          <p className="text-muted-foreground">
            Create transfer requests between warehouses with multi-step workflow
          </p>
        </div>
      </div>

      {/* Progress Steps */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <StepIndicator step={1} title="Select Warehouses" completed={currentStep > 1} />
            <div className="flex-1 h-px bg-gray-200 mx-4" />
            <StepIndicator step={2} title="Add Items" completed={currentStep > 2} />
            <div className="flex-1 h-px bg-gray-200 mx-4" />
            <StepIndicator step={3} title="Review & Submit" completed={false} />
          </div>
        </CardContent>
      </Card>

      {/* Step 1: Select Warehouses */}
      {currentStep === 1 && (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                Transfer Details
              </CardTitle>
              <CardDescription>
                Select source and destination warehouses for the transfer
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="fromWarehouse">From Warehouse</Label>
                  <Select value={transferData.fromWarehouse} onValueChange={(value) => setTransferData({ ...transferData, fromWarehouse: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select source warehouse" />
                    </SelectTrigger>
                    <SelectContent>
                      {warehouses.map((warehouse) => (
                        <SelectItem key={warehouse.id} value={warehouse.id.toString()}>
                          <div className="flex flex-col">
                            <span className="font-medium">{warehouse.name}</span>
                            <span className="text-xs text-muted-foreground">{warehouse.orgUnit} • {warehouse.location}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="toWarehouse">To Warehouse</Label>
                  <Select value={transferData.toWarehouse} onValueChange={(value) => setTransferData({ ...transferData, toWarehouse: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select destination warehouse" />
                    </SelectTrigger>
                    <SelectContent>
                      {warehouses
                        .filter(w => w.id.toString() !== transferData.fromWarehouse)
                        .map((warehouse) => (
                        <SelectItem key={warehouse.id} value={warehouse.id.toString()}>
                          <div className="flex flex-col">
                            <span className="font-medium">{warehouse.name}</span>
                            <span className="text-xs text-muted-foreground">{warehouse.orgUnit} • {warehouse.location}</span>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="grid gap-4 md:grid-cols-3">
                <div className="grid gap-2">
                  <Label htmlFor="transferDate">Transfer Date</Label>
                  <Input
                    id="transferDate"
                    type="date"
                    value={transferData.transferDate}
                    onChange={(e) => setTransferData({ ...transferData, transferDate: e.target.value })}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="expectedDate">Expected Delivery</Label>
                  <Input
                    id="expectedDate"
                    type="date"
                    value={transferData.expectedDate}
                    onChange={(e) => setTransferData({ ...transferData, expectedDate: e.target.value })}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="priority">Priority</Label>
                  <Select value={transferData.priority} onValueChange={(value) => setTransferData({ ...transferData, priority: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="normal">Normal</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="transferType">Transfer Type</Label>
                  <Select value={transferData.transferType} onValueChange={(value) => setTransferData({ ...transferData, transferType: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select transfer type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="regular">Regular Transfer</SelectItem>
                      <SelectItem value="emergency">Emergency Transfer</SelectItem>
                      <SelectItem value="return">Return Transfer</SelectItem>
                      <SelectItem value="adjustment">Stock Adjustment</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="remarks">Remarks</Label>
                  <Textarea
                    id="remarks"
                    value={transferData.remarks}
                    onChange={(e) => setTransferData({ ...transferData, remarks: e.target.value })}
                    placeholder="Enter any remarks or special instructions"
                    className="min-h-[80px]"
                  />
                </div>
              </div>

              <div className="flex justify-end">
                <Button 
                  onClick={() => setCurrentStep(2)}
                  disabled={!transferData.fromWarehouse || !transferData.toWarehouse}
                >
                  Next: Add Items
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Step 2: Add Items */}
      {currentStep === 2 && (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Package className="h-5 w-5" />
                Add Transfer Items
              </CardTitle>
              <CardDescription>
                Select items and quantities to transfer between warehouses
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Add Item Form */}
              <div className="border rounded-lg p-4 bg-gray-50">
                <h4 className="font-medium mb-3">Add Item to Transfer</h4>
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <Search className="h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search items by name or SKU..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="flex-1"
                    />
                  </div>
                  
                  <div className="grid gap-4 md:grid-cols-5">
                    <div className="grid gap-2">
                      <Label>Item</Label>
                      <Select value={newItem.itemId} onValueChange={(value) => setNewItem({ ...newItem, itemId: value })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select item" />
                        </SelectTrigger>
                        <SelectContent>
                          {filteredItems.map((item) => (
                            <SelectItem key={item.id} value={item.id.toString()}>
                              <div className="flex flex-col">
                                <span className="font-medium">{item.name}</span>
                                <span className="text-xs text-muted-foreground">{item.sku} • Stock: {item.currentStock} {item.baseUOM}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label>Quantity</Label>
                      <Input
                        type="number"
                        value={newItem.requestedQty}
                        onChange={(e) => setNewItem({ ...newItem, requestedQty: e.target.value })}
                        placeholder="0"
                        min="0"
                        step="0.01"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label>UOM</Label>
                      <Select value={newItem.uom} onValueChange={(value) => setNewItem({ ...newItem, uom: value })}>
                        <SelectTrigger>
                          <SelectValue placeholder="UOM" />
                        </SelectTrigger>
                        <SelectContent>
                          {uoms.map((uom) => (
                            <SelectItem key={uom.id} value={uom.code}>
                              {uom.code}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label>Remarks</Label>
                      <Input
                        value={newItem.remarks}
                        onChange={(e) => setNewItem({ ...newItem, remarks: e.target.value })}
                        placeholder="Optional"
                      />
                    </div>
                    <div className="flex items-end gap-2">
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={newItem.urgent}
                          onCheckedChange={(checked) => setNewItem({ ...newItem, urgent: checked })}
                        />
                        <Label className="text-xs">Urgent</Label>
                      </div>
                      <Button onClick={handleAddItem} size="sm">
                        <Plus className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Items List */}
              <div>
                <h4 className="font-medium mb-3">Transfer Items ({transferItems.length})</h4>
                {transferItems.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Item</TableHead>
                        <TableHead>SKU</TableHead>
                        <TableHead>Requested Qty</TableHead>
                        <TableHead>UOM</TableHead>
                        <TableHead>Current Stock</TableHead>
                        <TableHead>Priority</TableHead>
                        <TableHead>Remarks</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {transferItems.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell className="font-medium">{item.itemName}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{item.sku}</Badge>
                          </TableCell>
                          <TableCell>{item.requestedQty}</TableCell>
                          <TableCell>{item.uom}</TableCell>
                          <TableCell>
                            <span className={item.requestedQty > item.currentStock ? 'text-red-600 font-medium' : ''}>
                              {item.currentStock}
                            </span>
                          </TableCell>
                          <TableCell>
                            {item.urgent ? (
                              <Badge variant="secondary" className="bg-red-100 text-red-800">Urgent</Badge>
                            ) : (
                              <Badge variant="secondary">Normal</Badge>
                            )}
                          </TableCell>
                          <TableCell>{item.remarks || "-"}</TableCell>
                          <TableCell>
                            <Button 
                              size="sm" 
                              variant="ghost" 
                              onClick={() => handleRemoveItem(item.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Package className="h-8 w-8 mx-auto mb-2" />
                    <p>No items added yet</p>
                  </div>
                )}
              </div>

              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setCurrentStep(1)}>
                  Back
                </Button>
                <Button 
                  onClick={() => setCurrentStep(3)}
                  disabled={transferItems.length === 0}
                >
                  Next: Review
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Step 3: Review & Submit */}
      {currentStep === 3 && (
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CheckCircle className="h-5 w-5" />
                Review Transfer Request
              </CardTitle>
              <CardDescription>
                Review all details before submitting the transfer request
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Transfer Summary */}
              <div className="border rounded-lg p-4">
                <h4 className="font-medium mb-3">Transfer Summary</h4>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">From:</span>
                      <span className="font-medium">
                        {warehouses.find(w => w.id.toString() === transferData.fromWarehouse)?.name}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">To:</span>
                      <span className="font-medium">
                        {warehouses.find(w => w.id.toString() === transferData.toWarehouse)?.name}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Transfer Date:</span>
                      <span className="font-medium">{new Date(transferData.transferDate).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Expected Delivery:</span>
                      <span className="font-medium">
                        {transferData.expectedDate ? new Date(transferData.expectedDate).toLocaleDateString() : "Not specified"}
                      </span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Priority:</span>
                      <Badge variant="secondary" className={getPriorityColor(transferData.priority)}>
                        {transferData.priority.charAt(0).toUpperCase() + transferData.priority.slice(1)}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Transfer Type:</span>
                      <span className="font-medium">
                        {transferData.transferType.charAt(0).toUpperCase() + transferData.transferType.slice(1)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Total Items:</span>
                      <span className="font-medium">{transferItems.length}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-muted-foreground">Urgent Items:</span>
                      <span className="font-medium text-red-600">
                        {transferItems.filter(i => i.urgent).length}
                      </span>
                    </div>
                  </div>
                </div>
                {transferData.remarks && (
                  <div className="mt-4 pt-4 border-t">
                    <span className="text-sm text-muted-foreground">Remarks:</span>
                    <p className="mt-1 text-sm">{transferData.remarks}</p>
                  </div>
                )}
              </div>

              {/* Items Preview */}
              <div className="border rounded-lg p-4">
                <h4 className="font-medium mb-3">Items to Transfer</h4>
                <div className="space-y-2">
                  {transferItems.map((item, index) => (
                    <div key={item.id} className="flex items-center justify-between text-sm py-2 border-b last:border-b-0">
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">{index + 1}.</span>
                        <span className="font-medium">{item.itemName}</span>
                        <Badge variant="outline" className="text-xs">{item.sku}</Badge>
                        {item.urgent && <Badge variant="secondary" className="bg-red-100 text-red-800 text-xs">Urgent</Badge>}
                      </div>
                      <div className="flex items-center gap-4">
                        <span className="font-medium">{item.requestedQty} {item.uom}</span>
                        {item.requestedQty > item.currentStock && (
                          <Badge variant="secondary" className="bg-yellow-100 text-yellow-800 text-xs">
                            <AlertCircle className="h-3 w-3 mr-1" />
                            Low Stock
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setCurrentStep(2)}>
                  Back
                </Button>
                <Button onClick={handleSubmit} className="bg-green-600 hover:bg-green-700">
                  Submit Transfer Request
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
