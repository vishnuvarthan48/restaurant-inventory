"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Separator } from "@/components/ui/separator"
import { SidebarTrigger } from "@/components/ui/sidebar"
import {
  Calendar,
  Package,
  ChefHat,
  Clock,
  Users,
  Search,
  Filter,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  ShoppingCart,
  Calculator,
} from "lucide-react"
import { toast } from "sonner"

// Mock data
const mockEvents = [
  {
    id: "CO-2024-001",
    customerName: "ABC Corporation",
    eventName: "Annual Conference",
    eventDate: "2024-02-15",
    eventTime: "10:00 AM - 6:00 PM",
    guestCount: 150,
    guestCountVeg: 90,
    guestCountNonVeg: 60,
    status: "Confirmed",
    planningStatus: "Materials Calculated",
    totalAmount: 45000,
    venue: "Grand Ballroom, Hotel Taj",
    eventType: "Corporate",
  },
  {
    id: "CO-2024-002",
    customerName: "XYZ Wedding",
    eventName: "Wedding Reception",
    eventDate: "2024-02-20",
    eventTime: "7:00 PM - 11:00 PM",
    guestCount: 300,
    guestCountVeg: 180,
    guestCountNonVeg: 120,
    status: "Confirmed",
    planningStatus: "Pending Planning",
    totalAmount: 85000,
    venue: "Lawn Area, Resort Paradise",
    eventType: "Wedding",
  },
]

const mockMaterialDemand = [
  {
    itemId: "1",
    itemName: "Basmati Rice",
    category: "Grains",
    requiredQty: 25,
    uom: "KG",
    availableStock: 15,
    shortfall: 10,
    lastGRNRate: 85,
    estimatedCost: 850,
    supplier: "Rice Traders Ltd",
  },
  {
    itemId: "2",
    itemName: "Chicken",
    category: "Meat",
    requiredQty: 40,
    uom: "KG",
    availableStock: 20,
    shortfall: 20,
    lastGRNRate: 280,
    estimatedCost: 5600,
    supplier: "Fresh Meat Co",
  },
  {
    itemId: "3",
    itemName: "Paneer",
    category: "Dairy",
    requiredQty: 15,
    uom: "KG",
    availableStock: 8,
    shortfall: 7,
    lastGRNRate: 320,
    estimatedCost: 2240,
    supplier: "Dairy Fresh",
  },
]

export default function EventPlanningPage() {
  const [currentView, setCurrentView] = useState<"list" | "planning">("list")
  const [selectedEvent, setSelectedEvent] = useState<any>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

  const filteredEvents = mockEvents.filter((event) => {
    const matchesSearch =
      event.eventName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      event.id.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || event.planningStatus === statusFilter
    return matchesSearch && matchesStatus
  })

  const handleSelectEvent = (event: any) => {
    setSelectedEvent(event)
    setCurrentView("planning")
  }

  const handleBackToList = () => {
    setCurrentView("list")
    setSelectedEvent(null)
  }

  const handleExplodeMaterials = () => {
    toast.success("Materials exploded successfully for event")
  }

  const handleCreateIndent = () => {
    toast.success("Indent created successfully")
  }

  const handleScheduleProduction = () => {
    toast.success("Production scheduled successfully")
  }

  if (currentView === "list") {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center gap-4">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-6" />
          <div className="flex-1">
            <h2 className="text-3xl font-bold tracking-tight">Event Planning</h2>
            <p className="text-muted-foreground">Plan materials and production for catering events</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search events..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-48">
              <Filter className="mr-2 h-4 w-4" />
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="Pending Planning">Pending Planning</SelectItem>
              <SelectItem value="Materials Calculated">Materials Calculated</SelectItem>
              <SelectItem value="Production Scheduled">Production Scheduled</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredEvents.map((event) => (
            <Card
              key={event.id}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => handleSelectEvent(event)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <Badge variant="outline" className="text-xs">
                    {event.id}
                  </Badge>
                  <Badge variant={event.planningStatus === "Materials Calculated" ? "default" : "secondary"}>
                    {event.planningStatus}
                  </Badge>
                </div>
                <CardTitle className="text-lg">{event.eventName}</CardTitle>
                <CardDescription>{event.customerName}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <span>{event.eventDate}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-muted-foreground" />
                    <span>{event.eventTime}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-muted-foreground" />
                    <span>{event.guestCount} guests</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Package className="h-4 w-4 text-muted-foreground" />
                    <span>{event.eventType}</span>
                  </div>
                </div>
                <Separator />
                <div className="flex items-center justify-between">
                  <div className="text-sm text-muted-foreground">
                    Veg: {event.guestCountVeg} | Non-Veg: {event.guestCountNonVeg}
                  </div>
                  <div className="font-semibold">₹{event.totalAmount.toLocaleString()}</div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredEvents.length === 0 && (
          <div className="flex items-center justify-center h-64 text-muted-foreground">
            <div className="text-center">
              <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No events found matching your criteria</p>
            </div>
          </div>
        )}
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={handleBackToList}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Events
        </Button>
        <Separator orientation="vertical" className="h-6" />
        <div className="flex-1">
          <h2 className="text-3xl font-bold tracking-tight">Event Planning - {selectedEvent?.id}</h2>
          <p className="text-muted-foreground">
            {selectedEvent?.eventName} | {selectedEvent?.customerName}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleExplodeMaterials}>
            <Calculator className="mr-2 h-4 w-4" />
            Explode Materials
          </Button>
          <Button variant="outline" onClick={handleCreateIndent}>
            <ShoppingCart className="mr-2 h-4 w-4" />
            Create Indent
          </Button>
          <Button onClick={handleScheduleProduction}>
            <ChefHat className="mr-2 h-4 w-4" />
            Schedule Production
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Event Details
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <div className="text-sm font-medium text-muted-foreground">Date & Time</div>
              <div className="text-lg font-semibold">{selectedEvent?.eventDate}</div>
              <div className="text-sm text-muted-foreground">{selectedEvent?.eventTime}</div>
            </div>
            <div>
              <div className="text-sm font-medium text-muted-foreground">Guest Count</div>
              <div className="text-lg font-semibold">{selectedEvent?.guestCount} Total</div>
              <div className="text-sm text-muted-foreground">
                Veg: {selectedEvent?.guestCountVeg} | Non-Veg: {selectedEvent?.guestCountNonVeg}
              </div>
            </div>
            <div>
              <div className="text-sm font-medium text-muted-foreground">Event Type</div>
              <div className="text-lg font-semibold">{selectedEvent?.eventType}</div>
              <Badge variant="outline" className="mt-1">
                {selectedEvent?.status}
              </Badge>
            </div>
            <div>
              <div className="text-sm font-medium text-muted-foreground">Total Amount</div>
              <div className="text-lg font-semibold">₹{selectedEvent?.totalAmount.toLocaleString()}</div>
              <div className="text-sm text-muted-foreground">Including all charges</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6">
        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <Package className="h-4 w-4 text-blue-600" />
                <div className="text-2xl font-bold">
                  ₹{mockMaterialDemand.reduce((sum, item) => sum + item.estimatedCost, 0).toLocaleString()}
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Total Material Cost</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4 text-green-600" />
                <div className="text-2xl font-bold">{mockMaterialDemand.length}</div>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Items Required</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 text-red-600" />
                <div className="text-2xl font-bold">
                  {mockMaterialDemand.filter((item) => item.shortfall > 0).length}
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Items Short</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-2">
                <ShoppingCart className="h-4 w-4 text-orange-600" />
                <div className="text-2xl font-bold">
                  ₹
                  {mockMaterialDemand
                    .filter((item) => item.shortfall > 0)
                    .reduce((sum, item) => sum + item.shortfall * item.lastGRNRate, 0)
                    .toLocaleString()}
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-1">Purchase Required</p>
            </CardContent>
          </Card>
        </div>

        {/* Material Requirements Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Material Requirements Breakdown
            </CardTitle>
            <CardDescription>Detailed material requirements with stock availability and purchase needs</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item Details</TableHead>
                    <TableHead>Required Qty</TableHead>
                    <TableHead>Available Stock</TableHead>
                    <TableHead>Shortfall</TableHead>
                    <TableHead>Last GRN Rate</TableHead>
                    <TableHead>Estimated Cost</TableHead>
                    <TableHead>Supplier</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockMaterialDemand.map((item) => (
                    <TableRow key={item.itemId}>
                      <TableCell>
                        <div>
                          <div className="font-medium">{item.itemName}</div>
                          <div className="text-sm text-muted-foreground">{item.category}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">
                          {item.requiredQty} {item.uom}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className={item.availableStock < item.requiredQty ? "text-orange-600" : "text-green-600"}>
                          {item.availableStock} {item.uom}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className={item.shortfall > 0 ? "text-red-600 font-medium" : "text-green-600"}>
                          {item.shortfall > 0 ? `${item.shortfall} ${item.uom}` : "Sufficient"}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">
                          ₹{item.lastGRNRate}/{item.uom}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">₹{item.estimatedCost.toLocaleString()}</div>
                      </TableCell>
                      <TableCell>
                        <div className="text-sm">{item.supplier}</div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={item.shortfall > 0 ? "destructive" : "default"}>
                          {item.shortfall > 0 ? "Purchase Required" : "Available"}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
