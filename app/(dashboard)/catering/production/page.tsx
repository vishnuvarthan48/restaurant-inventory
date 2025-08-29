"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Search, Edit, ArrowLeft, Send, Save, Calendar, ChefHat, Users, MapPin } from "lucide-react"
import { toast } from "sonner"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"

interface CateringOrder {
  id: string
  orderNumber: string
  customerName: string
  eventName: string
  eventDate: string
  eventTime: string
  guestCount: number
  venue: string
  status: "Confirmed" | "Planned" | "InProduction" | "Ready" | "Dispatched"
  totalAmount: number
  menuItems: MenuItem[]
}

interface MenuItem {
  id: string
  itemName: string
  itemSKU: string
  quantity: number
  uom: string
  unitCost: number
  totalCost: number
}

interface ProductionBatch {
  id: string
  batchNumber: string
  cateringOrderId: string
  orderNumber: string
  eventName: string
  productionDate: string
  status: "Draft" | "InProgress" | "Completed" | "QC Passed"
  assignedKitchen: string
  menuItems: ProductionItem[]
  totalCost: number
  remarks?: string
}

interface ProductionItem {
  id: string
  itemName: string
  itemSKU: string
  plannedQty: number
  producedQty: number
  uom: string
  materialCost: number
  laborCost: number
  overheadCost: number
  totalCost: number
  status: "Pending" | "InProgress" | "Completed"
}

const mockCateringOrders: CateringOrder[] = [
  {
    id: "1",
    orderNumber: "CAT-2024-001",
    customerName: "ABC Corporation",
    eventName: "Annual Conference",
    eventDate: "2024-01-20",
    eventTime: "12:00 PM",
    guestCount: 150,
    venue: "Grand Ballroom",
    status: "Planned",
    totalAmount: 45000,
    menuItems: [
      {
        id: "1",
        itemName: "Chicken Biryani",
        itemSKU: "CAT001",
        quantity: 150,
        uom: "Portion",
        unitCost: 180,
        totalCost: 27000,
      },
      {
        id: "2",
        itemName: "Vegetable Pulao",
        itemSKU: "CAT002",
        quantity: 50,
        uom: "Portion",
        unitCost: 120,
        totalCost: 6000,
      },
    ],
  },
  {
    id: "2",
    orderNumber: "CAT-2024-002",
    customerName: "Wedding Party",
    eventName: "Reception Dinner",
    eventDate: "2024-01-22",
    eventTime: "7:00 PM",
    guestCount: 300,
    venue: "Outdoor Garden",
    status: "Confirmed",
    totalAmount: 90000,
    menuItems: [
      {
        id: "3",
        itemName: "Mutton Curry",
        itemSKU: "CAT003",
        quantity: 200,
        uom: "Portion",
        unitCost: 250,
        totalCost: 50000,
      },
      {
        id: "4",
        itemName: "Dal Tadka",
        itemSKU: "CAT004",
        quantity: 300,
        uom: "Portion",
        unitCost: 80,
        totalCost: 24000,
      },
    ],
  },
]

const mockProductionBatches: ProductionBatch[] = [
  {
    id: "1",
    batchNumber: "BATCH-2024-001",
    cateringOrderId: "1",
    orderNumber: "CAT-2024-001",
    eventName: "Annual Conference",
    productionDate: "2024-01-19",
    status: "InProgress",
    assignedKitchen: "Central Kitchen",
    totalCost: 32000,
    menuItems: [
      {
        id: "1",
        itemName: "Chicken Biryani",
        itemSKU: "CAT001",
        plannedQty: 150,
        producedQty: 120,
        uom: "Portion",
        materialCost: 18000,
        laborCost: 4500,
        overheadCost: 2250,
        totalCost: 24750,
        status: "InProgress",
      },
    ],
    remarks: "Production started early morning",
  },
]

const mockKitchens = [
  { id: "1", name: "Central Kitchen", code: "CK001" },
  { id: "2", name: "Banquet Kitchen", code: "BK002" },
  { id: "3", name: "Catering Kitchen", code: "CAT001" },
]

export default function EventProductionPage() {
  const [currentView, setCurrentView] = useState<"list" | "create" | "details">("list")
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("All")
  const [selectedOrder, setSelectedOrder] = useState<CateringOrder | null>(null)
  const [selectedBatch, setSelectedBatch] = useState<ProductionBatch | null>(null)

  // Form states for production batch creation
  const [formData, setFormData] = useState({
    assignedKitchen: "",
    productionDate: new Date().toISOString().split("T")[0],
    remarks: "",
  })

  const [productionItems, setProductionItems] = useState<ProductionItem[]>([])

  const handleCreateBatch = (order: CateringOrder) => {
    setSelectedOrder(order)
    // Convert menu items to production items
    const items: ProductionItem[] = order.menuItems.map((menuItem) => ({
      id: menuItem.id,
      itemName: menuItem.itemName,
      itemSKU: menuItem.itemSKU,
      plannedQty: menuItem.quantity,
      producedQty: 0,
      uom: menuItem.uom,
      materialCost: menuItem.totalCost * 0.6, // Mock calculation
      laborCost: menuItem.totalCost * 0.25,
      overheadCost: menuItem.totalCost * 0.15,
      totalCost: menuItem.totalCost,
      status: "Pending",
    }))
    setProductionItems(items)
    setCurrentView("create")
  }

  const handleViewBatch = (batch: ProductionBatch) => {
    setSelectedBatch(batch)
    setCurrentView("details")
  }

  const handleUpdateProducedQty = (itemId: string, quantity: number) => {
    setProductionItems(
      productionItems.map((item) =>
        item.id === itemId
          ? {
              ...item,
              producedQty: Math.max(0, Math.min(quantity, item.plannedQty)),
              status: quantity > 0 ? "InProgress" : "Pending",
            }
          : item,
      ),
    )
  }

  const handleSubmitBatch = (action: "draft" | "start" | "complete") => {
    if (!formData.assignedKitchen || !formData.productionDate) {
      toast.error("Please fill all required fields")
      return
    }

    const actionText =
      action === "draft" ? "saved as draft" : action === "start" ? "started production" : "completed production"
    toast.success(`Production batch ${actionText} successfully`)

    // Reset form
    setFormData({
      assignedKitchen: "",
      productionDate: new Date().toISOString().split("T")[0],
      remarks: "",
    })
    setProductionItems([])
    setSelectedOrder(null)
    setCurrentView("list")
  }

  const filteredOrders = mockCateringOrders.filter(
    (order) =>
      (order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.eventName.toLowerCase().includes(searchTerm.toLowerCase())) &&
      (statusFilter === "All" || order.status === statusFilter),
  )

  const filteredBatches = mockProductionBatches.filter(
    (batch) =>
      batch.batchNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      batch.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      batch.eventName.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "Draft":
      case "Pending":
        return "secondary"
      case "InProgress":
      case "Planned":
        return "default"
      case "Completed":
      case "Ready":
        return "default"
      case "QC Passed":
        return "default"
      default:
        return "secondary"
    }
  }

  if (currentView === "create" && selectedOrder) {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center gap-4">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-6" />
          <Button variant="ghost" size="sm" onClick={() => setCurrentView("list")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Production
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Create Production Batch</h1>
            <p className="text-muted-foreground">
              Create production batch for {selectedOrder.orderNumber} - {selectedOrder.eventName}
            </p>
          </div>
        </div>

        <div className="flex justify-end space-x-2">
          <Button variant="outline" onClick={() => handleSubmitBatch("draft")}>
            <Save className="h-4 w-4 mr-2" />
            Save as Draft
          </Button>
          <Button variant="outline" onClick={() => handleSubmitBatch("start")}>
            <Send className="h-4 w-4 mr-2" />
            Start Production
          </Button>
          <Button onClick={() => handleSubmitBatch("complete")}>
            <ChefHat className="h-4 w-4 mr-2" />
            Complete Production
          </Button>
        </div>

        <Tabs defaultValue="details" className="space-y-4">
          <TabsList>
            <TabsTrigger value="details">Batch Details</TabsTrigger>
            <TabsTrigger value="items">Production Items</TabsTrigger>
            <TabsTrigger value="costs">Cost Analysis</TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {/* Event Information */}
              <Card>
                <CardHeader>
                  <CardTitle>Event Information</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Order Number</Label>
                      <div className="text-sm font-medium">{selectedOrder.orderNumber}</div>
                    </div>
                    <div>
                      <Label>Customer</Label>
                      <div className="text-sm">{selectedOrder.customerName}</div>
                    </div>
                    <div>
                      <Label>Event Name</Label>
                      <div className="text-sm">{selectedOrder.eventName}</div>
                    </div>
                    <div>
                      <Label>Guest Count</Label>
                      <div className="text-sm flex items-center">
                        <Users className="h-4 w-4 mr-1" />
                        {selectedOrder.guestCount}
                      </div>
                    </div>
                    <div>
                      <Label>Event Date & Time</Label>
                      <div className="text-sm flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        {selectedOrder.eventDate} at {selectedOrder.eventTime}
                      </div>
                    </div>
                    <div>
                      <Label>Venue</Label>
                      <div className="text-sm flex items-center">
                        <MapPin className="h-4 w-4 mr-1" />
                        {selectedOrder.venue}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Production Details */}
              <Card>
                <CardHeader>
                  <CardTitle>Production Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Batch Number</Label>
                      <Input value="BATCH-2024-002" disabled />
                    </div>
                    <div>
                      <Label>Status</Label>
                      <div className="h-10 px-3 py-2 bg-muted rounded-md text-sm flex items-center">Draft</div>
                    </div>
                    <div>
                      <Label>Assigned Kitchen *</Label>
                      <Select
                        value={formData.assignedKitchen}
                        onValueChange={(value) => setFormData({ ...formData, assignedKitchen: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select kitchen" />
                        </SelectTrigger>
                        <SelectContent>
                          {mockKitchens.map((kitchen) => (
                            <SelectItem key={kitchen.id} value={kitchen.name}>
                              {kitchen.name} ({kitchen.code})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Production Date *</Label>
                      <Input
                        type="date"
                        value={formData.productionDate}
                        onChange={(e) => setFormData({ ...formData, productionDate: e.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <Label>Production Remarks</Label>
                    <Textarea
                      placeholder="Enter production notes and special instructions"
                      value={formData.remarks}
                      onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                    />
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="items" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Production Items</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {productionItems.map((item) => (
                    <div key={item.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-4">
                            <div>
                              <h4 className="font-medium">{item.itemName}</h4>
                              <p className="text-sm text-muted-foreground">{item.itemSKU}</p>
                            </div>
                            <Badge variant={getStatusBadgeVariant(item.status)}>{item.status}</Badge>
                          </div>
                          <div className="grid grid-cols-4 gap-4 mt-3">
                            <div>
                              <Label className="text-xs">Planned Quantity</Label>
                              <div className="text-sm font-medium">
                                {item.plannedQty} {item.uom}
                              </div>
                            </div>
                            <div>
                              <Label className="text-xs">Produced Quantity</Label>
                              <Input
                                type="number"
                                min="0"
                                max={item.plannedQty}
                                value={item.producedQty}
                                onChange={(e) => handleUpdateProducedQty(item.id, Number(e.target.value))}
                                className="h-8"
                              />
                            </div>
                            <div>
                              <Label className="text-xs">Progress</Label>
                              <div className="text-sm">
                                {item.plannedQty > 0 ? Math.round((item.producedQty / item.plannedQty) * 100) : 0}%
                              </div>
                            </div>
                            <div>
                              <Label className="text-xs">Total Cost</Label>
                              <div className="text-sm font-medium">₹{item.totalCost.toLocaleString()}</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="costs" className="space-y-4">
            <div className="grid grid-cols-3 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Material Cost</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-600">
                    ₹{productionItems.reduce((sum, item) => sum + item.materialCost, 0).toLocaleString()}
                  </div>
                  <p className="text-xs text-muted-foreground">Raw materials and ingredients</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Labor Cost</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">
                    ₹{productionItems.reduce((sum, item) => sum + item.laborCost, 0).toLocaleString()}
                  </div>
                  <p className="text-xs text-muted-foreground">Chef and kitchen staff wages</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base">Overhead Cost</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-orange-600">
                    ₹{productionItems.reduce((sum, item) => sum + item.overheadCost, 0).toLocaleString()}
                  </div>
                  <p className="text-xs text-muted-foreground">Utilities and equipment</p>
                </CardContent>
              </Card>
            </div>

            <Card>
              <CardHeader>
                <CardTitle>Cost Breakdown by Item</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Item</TableHead>
                      <TableHead>Material Cost</TableHead>
                      <TableHead>Labor Cost</TableHead>
                      <TableHead>Overhead Cost</TableHead>
                      <TableHead>Total Cost</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {productionItems.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{item.itemName}</div>
                            <div className="text-sm text-muted-foreground">{item.itemSKU}</div>
                          </div>
                        </TableCell>
                        <TableCell>₹{item.materialCost.toLocaleString()}</TableCell>
                        <TableCell>₹{item.laborCost.toLocaleString()}</TableCell>
                        <TableCell>₹{item.overheadCost.toLocaleString()}</TableCell>
                        <TableCell className="font-medium">₹{item.totalCost.toLocaleString()}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    )
  }

  if (currentView === "details" && selectedBatch) {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center gap-4">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-6" />
          <Button variant="ghost" size="sm" onClick={() => setCurrentView("list")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Production
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Production Batch Details</h1>
            <p className="text-muted-foreground">
              {selectedBatch.batchNumber} - {selectedBatch.eventName}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-4 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Batch Status</CardTitle>
            </CardHeader>
            <CardContent>
              <Badge variant={getStatusBadgeVariant(selectedBatch.status)} className="text-sm">
                {selectedBatch.status}
              </Badge>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Production Date</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center">
                <Calendar className="h-4 w-4 mr-2" />
                {selectedBatch.productionDate}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Assigned Kitchen</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center">
                <ChefHat className="h-4 w-4 mr-2" />
                {selectedBatch.assignedKitchen}
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base">Total Cost</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-lg font-bold">₹{selectedBatch.totalCost.toLocaleString()}</div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Production Items</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead>Planned Qty</TableHead>
                  <TableHead>Produced Qty</TableHead>
                  <TableHead>Progress</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Total Cost</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {selectedBatch.menuItems.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{item.itemName}</div>
                        <div className="text-sm text-muted-foreground">{item.itemSKU}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {item.plannedQty} {item.uom}
                    </TableCell>
                    <TableCell>
                      {item.producedQty} {item.uom}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center space-x-2">
                        <div className="w-16 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-600 h-2 rounded-full"
                            style={{
                              width: `${item.plannedQty > 0 ? (item.producedQty / item.plannedQty) * 100 : 0}%`,
                            }}
                          ></div>
                        </div>
                        <span className="text-sm">
                          {item.plannedQty > 0 ? Math.round((item.producedQty / item.plannedQty) * 100) : 0}%
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadgeVariant(item.status)}>{item.status}</Badge>
                    </TableCell>
                    <TableCell>₹{item.totalCost.toLocaleString()}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center gap-4">
        <SidebarTrigger />
        <Separator orientation="vertical" className="h-6" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Event Production</h1>
          <p className="text-muted-foreground">Manage catering event production and batches</p>
        </div>
      </div>

      <Tabs defaultValue="orders" className="space-y-4">
        <TabsList>
          <TabsTrigger value="orders">Catering Orders</TabsTrigger>
          <TabsTrigger value="batches">Production Batches</TabsTrigger>
        </TabsList>

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search orders or batches..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 w-[300px]"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[150px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All">All Status</SelectItem>
                <SelectItem value="Confirmed">Confirmed</SelectItem>
                <SelectItem value="Planned">Planned</SelectItem>
                <SelectItem value="InProduction">In Production</SelectItem>
                <SelectItem value="Ready">Ready</SelectItem>
                <SelectItem value="Dispatched">Dispatched</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <TabsContent value="orders" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Catering Orders Ready for Production</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order Details</TableHead>
                    <TableHead>Event Information</TableHead>
                    <TableHead>Guest Count</TableHead>
                    <TableHead>Menu Items</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOrders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{order.orderNumber}</div>
                          <div className="text-sm text-muted-foreground">{order.customerName}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{order.eventName}</div>
                          <div className="text-sm text-muted-foreground flex items-center">
                            <Calendar className="h-3 w-3 mr-1" />
                            {order.eventDate} at {order.eventTime}
                          </div>
                          <div className="text-sm text-muted-foreground flex items-center">
                            <MapPin className="h-3 w-3 mr-1" />
                            {order.venue}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <Users className="h-4 w-4 mr-1" />
                          {order.guestCount}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{order.menuItems.length} items</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusBadgeVariant(order.status)}>{order.status}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button size="sm" onClick={() => handleCreateBatch(order)}>
                            <ChefHat className="h-4 w-4 mr-1" />
                            Create Batch
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="batches" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Production Batches</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Batch Details</TableHead>
                    <TableHead>Event Information</TableHead>
                    <TableHead>Production Date</TableHead>
                    <TableHead>Kitchen</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Total Cost</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredBatches.map((batch) => (
                    <TableRow key={batch.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{batch.batchNumber}</div>
                          <div className="text-sm text-muted-foreground">{batch.orderNumber}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{batch.eventName}</div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-1" />
                          {batch.productionDate}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center">
                          <ChefHat className="h-4 w-4 mr-1" />
                          {batch.assignedKitchen}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusBadgeVariant(batch.status)}>{batch.status}</Badge>
                      </TableCell>
                      <TableCell>₹{batch.totalCost.toLocaleString()}</TableCell>
                      <TableCell>
                        <div className="flex space-x-2">
                          <Button variant="ghost" size="sm" onClick={() => handleViewBatch(batch)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
