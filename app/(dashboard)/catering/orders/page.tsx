"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Plus, Search, Edit, Trash2, FileText, DollarSign, PartyPopper } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"

// Mock data
const mockCateringOrders = [
  {
    id: "CO-2024-001",
    quoteId: "CQ-2024-001", // Added quote reference
    customerName: "ABC Corporation",
    eventName: "Annual Conference",
    eventType: "Corporate",
    eventDate: "2024-02-15",
    guestCountTotal: 150,
    guestCountVeg: 90,
    guestCountNonveg: 60,
    venue: "Grand Hotel Ballroom",
    requestedOrgUnit: "Downtown Branch",
    producingOrgUnit: "Central Kitchen",
    status: "Confirmed",
    totalAmount: 45000,
    advanceAmount: 15000,
    balanceAmount: 30000,
    createdBy: "Sales Team",
    createdDate: "2024-01-20",
    convertedFromQuote: true, // Added conversion flag
  },
  {
    id: "CO-2024-002",
    quoteId: "CQ-2024-002", // Added quote reference
    customerName: "XYZ Wedding",
    eventName: "Wedding Reception",
    eventType: "Wedding",
    eventDate: "2024-02-20",
    guestCountTotal: 300,
    guestCountVeg: 150,
    guestCountNonveg: 150,
    venue: "Sunset Gardens",
    requestedOrgUnit: "Mall Branch",
    producingOrgUnit: "Central Kitchen",
    status: "Quoted",
    totalAmount: 85000,
    advanceAmount: 0,
    balanceAmount: 85000,
    createdBy: "Sales Team",
    createdDate: "2024-01-25",
    convertedFromQuote: false, // Added conversion flag
  },
]

const mockMenuItems = [
  { id: "1", name: "Chicken Biryani", category: "Main Course", rate: 180, uom: "Plate" },
  { id: "2", name: "Paneer Butter Masala", category: "Main Course", rate: 160, uom: "Plate" },
  { id: "3", name: "Dal Tadka", category: "Main Course", rate: 120, uom: "Plate" },
  { id: "4", name: "Gulab Jamun", category: "Dessert", rate: 40, uom: "Piece" },
]

const mockCombos = [
  { id: "1", name: "Executive Lunch Combo", rate: 250, uom: "Plate" },
  { id: "2", name: "Wedding Special Combo", rate: 450, uom: "Plate" },
]

const mockOrgUnits = [
  { id: "1", name: "Central Kitchen", type: "Production" },
  { id: "2", name: "Downtown Branch", type: "Restaurant" },
  { id: "3", name: "Mall Branch", type: "Restaurant" },
  { id: "4", name: "Airport Branch", type: "Restaurant" },
]

export default function CateringOrdersPage() {
  const [currentView, setCurrentView] = useState<"list" | "create">("list")
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

  // Form states
  const [orderData, setOrderData] = useState({
    customerName: "",
    customerPhone: "",
    customerEmail: "",
    billingAddress: "",
    eventType: "",
    eventDate: "",
    eventStartTime: "",
    eventEndTime: "",
    eventLocation: "",
    requestedOrgUnitId: "",
    producingOrgUnitId: "",
    guestCountTotal: "",
    guestCountVeg: "",
    guestCountNonveg: "",
    pricingModel: "PER_PLATE",
    baseRate: "",
    discountAmount: "",
    otherCharges: "",
    advancePaid: "",
    remarks: "",
  })

  const [orderLines, setOrderLines] = useState<any[]>([])
  const [selectedItem, setSelectedItem] = useState("")
  const [selectedItemType, setSelectedItemType] = useState("menu")
  const [quantity, setQuantity] = useState("")
  const [rate, setRate] = useState("")

  const filteredOrders = mockCateringOrders.filter((order) => {
    const matchesSearch =
      order.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.eventName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      order.id.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || order.status.toLowerCase() === statusFilter.toLowerCase()
    return matchesSearch && matchesStatus
  })

  const handleAddOrderLine = () => {
    if (!selectedItem || !quantity || !rate) {
      toast.error("Please fill all required fields")
      return
    }

    const itemData =
      selectedItemType === "menu"
        ? mockMenuItems.find((item) => item.id === selectedItem)
        : mockCombos.find((combo) => combo.id === selectedItem)

    if (!itemData) return

    const lineAmount = Number.parseFloat(quantity) * Number.parseFloat(rate)
    const taxAmount = lineAmount * 0.18 // 18% GST
    const totalAmount = lineAmount + taxAmount

    const newLine = {
      id: Date.now().toString(),
      type: selectedItemType,
      itemId: selectedItem,
      itemName: itemData.name,
      quantity: Number.parseFloat(quantity),
      uom: itemData.uom,
      rate: Number.parseFloat(rate),
      lineAmount,
      taxAmount,
      totalAmount,
    }

    setOrderLines([...orderLines, newLine])
    setSelectedItem("")
    setQuantity("")
    setRate("")
    toast.success("Item added to order")
  }

  const handleRemoveOrderLine = (lineId: string) => {
    setOrderLines(orderLines.filter((line) => line.id !== lineId))
    toast.success("Item removed from order")
  }

  const calculateOrderTotals = () => {
    const subtotal = orderLines.reduce((sum, line) => sum + line.lineAmount, 0)
    const totalTax = orderLines.reduce((sum, line) => sum + line.taxAmount, 0)
    const discountAmount = Number.parseFloat(orderData.discountAmount) || 0
    const otherCharges = Number.parseFloat(orderData.otherCharges) || 0
    const grandTotal = subtotal + totalTax - discountAmount + otherCharges
    const balanceDue = grandTotal - (Number.parseFloat(orderData.advancePaid) || 0)
    return { subtotal, totalTax, discountAmount, otherCharges, grandTotal, balanceDue }
  }

  const handleSaveOrder = (action: "draft" | "quote" | "confirm") => {
    if (!orderData.customerName || !orderData.eventDate || !orderData.requestedOrgUnitId || orderLines.length === 0) {
      toast.error("Please fill all required fields and add at least one item")
      return
    }

    const actionText =
      action === "draft" ? "saved as draft" : action === "quote" ? "quote generated" : "order confirmed"
    toast.success(`Catering order ${actionText} successfully`)
    setCurrentView("list")
  }

  if (currentView === "create") {
    const totals = calculateOrderTotals()

    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setCurrentView("list")}>
              ← Back to Orders
            </Button>
            <div>
              <h2 className="text-3xl font-bold tracking-tight">Create Catering Order</h2>
              <p className="text-muted-foreground">Create new catering order for events</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => handleSaveOrder("draft")}>
              Save Draft
            </Button>
            <Button variant="outline" onClick={() => handleSaveOrder("quote")}>
              Generate Quote
            </Button>
            <Button onClick={() => handleSaveOrder("confirm")}>Confirm Order</Button>
          </div>
        </div>

        <div className="grid gap-6">
          {/* Customer Details */}
          <Card>
            <CardHeader>
              <CardTitle>Customer Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="customerName">Customer Name *</Label>
                  <Input
                    id="customerName"
                    value={orderData.customerName}
                    onChange={(e) => setOrderData({ ...orderData, customerName: e.target.value })}
                    placeholder="Enter customer name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customerPhone">Customer Phone</Label>
                  <Input
                    id="customerPhone"
                    value={orderData.customerPhone}
                    onChange={(e) => setOrderData({ ...orderData, customerPhone: e.target.value })}
                    placeholder="Enter phone number"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="customerEmail">Customer Email</Label>
                  <Input
                    id="customerEmail"
                    type="email"
                    value={orderData.customerEmail}
                    onChange={(e) => setOrderData({ ...orderData, customerEmail: e.target.value })}
                    placeholder="Enter email address"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="billingAddress">Billing Address</Label>
                <Textarea
                  id="billingAddress"
                  value={orderData.billingAddress}
                  onChange={(e) => setOrderData({ ...orderData, billingAddress: e.target.value })}
                  placeholder="Enter billing address"
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Event Details */}
          <Card>
            <CardHeader>
              <CardTitle>Event Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="eventType">Event Type</Label>
                  <Select
                    value={orderData.eventType}
                    onValueChange={(value) => setOrderData({ ...orderData, eventType: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select event type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Wedding">Wedding</SelectItem>
                      <SelectItem value="Corporate">Corporate</SelectItem>
                      <SelectItem value="Party">Party</SelectItem>
                      <SelectItem value="Conference">Conference</SelectItem>
                      <SelectItem value="Birthday">Birthday</SelectItem>
                      <SelectItem value="Anniversary">Anniversary</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="eventDate">Event Date *</Label>
                  <Input
                    id="eventDate"
                    type="date"
                    value={orderData.eventDate}
                    onChange={(e) => setOrderData({ ...orderData, eventDate: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="eventStartTime">Event Start Time</Label>
                  <Input
                    id="eventStartTime"
                    type="time"
                    value={orderData.eventStartTime}
                    onChange={(e) => setOrderData({ ...orderData, eventStartTime: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="eventEndTime">Event End Time</Label>
                  <Input
                    id="eventEndTime"
                    type="time"
                    value={orderData.eventEndTime}
                    onChange={(e) => setOrderData({ ...orderData, eventEndTime: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="eventLocation">Event Location</Label>
                  <Input
                    id="eventLocation"
                    value={orderData.eventLocation}
                    onChange={(e) => setOrderData({ ...orderData, eventLocation: e.target.value })}
                    placeholder="Enter venue details"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Organization & Guest Details */}
          <Card>
            <CardHeader>
              <CardTitle>Organization & Guest Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="requestedOrgUnitId">Requested Organization Unit *</Label>
                  <Select
                    value={orderData.requestedOrgUnitId}
                    onValueChange={(value) => setOrderData({ ...orderData, requestedOrgUnitId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select requesting unit" />
                    </SelectTrigger>
                    <SelectContent>
                      {mockOrgUnits
                        .filter((unit) => unit.type === "Restaurant")
                        .map((unit) => (
                          <SelectItem key={unit.id} value={unit.id}>
                            {unit.name}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="producingOrgUnitId">Producing Organization Unit</Label>
                  <Select
                    value={orderData.producingOrgUnitId}
                    onValueChange={(value) => setOrderData({ ...orderData, producingOrgUnitId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select production unit" />
                    </SelectTrigger>
                    <SelectContent>
                      {mockOrgUnits
                        .filter((unit) => unit.type === "Production")
                        .map((unit) => (
                          <SelectItem key={unit.id} value={unit.id}>
                            {unit.name}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="guestCountTotal">Total Guest Count *</Label>
                  <Input
                    id="guestCountTotal"
                    type="number"
                    value={orderData.guestCountTotal}
                    onChange={(e) => setOrderData({ ...orderData, guestCountTotal: e.target.value })}
                    placeholder="Enter total guests"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="guestCountVeg">Vegetarian Guests</Label>
                  <Input
                    id="guestCountVeg"
                    type="number"
                    value={orderData.guestCountVeg}
                    onChange={(e) => setOrderData({ ...orderData, guestCountVeg: e.target.value })}
                    placeholder="Enter veg guest count"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="guestCountNonveg">Non-Vegetarian Guests</Label>
                  <Input
                    id="guestCountNonveg"
                    type="number"
                    value={orderData.guestCountNonveg}
                    onChange={(e) => setOrderData({ ...orderData, guestCountNonveg: e.target.value })}
                    placeholder="Enter non-veg guest count"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Pricing Details */}
          <Card>
            <CardHeader>
              <CardTitle>Pricing Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="pricingModel">Pricing Model</Label>
                  <Select
                    value={orderData.pricingModel}
                    onValueChange={(value) => setOrderData({ ...orderData, pricingModel: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PER_PLATE">Per Plate</SelectItem>
                      <SelectItem value="PACKAGE">Package</SelectItem>
                      <SelectItem value="BUFFET">Buffet</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="baseRate">Base Rate (₹)</Label>
                  <Input
                    id="baseRate"
                    type="number"
                    value={orderData.baseRate}
                    onChange={(e) => setOrderData({ ...orderData, baseRate: e.target.value })}
                    placeholder="Enter base rate"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="discountAmount">Discount Amount (₹)</Label>
                  <Input
                    id="discountAmount"
                    type="number"
                    value={orderData.discountAmount}
                    onChange={(e) => setOrderData({ ...orderData, discountAmount: e.target.value })}
                    placeholder="Enter discount amount"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="otherCharges">Other Charges (₹)</Label>
                  <Input
                    id="otherCharges"
                    type="number"
                    value={orderData.otherCharges}
                    onChange={(e) => setOrderData({ ...orderData, otherCharges: e.target.value })}
                    placeholder="Venue fees, service charges, etc."
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="advancePaid">Advance Paid (₹)</Label>
                  <Input
                    id="advancePaid"
                    type="number"
                    value={orderData.advancePaid}
                    onChange={(e) => setOrderData({ ...orderData, advancePaid: e.target.value })}
                    placeholder="Enter advance amount"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="remarks">Remarks</Label>
                <Textarea
                  id="remarks"
                  value={orderData.remarks}
                  onChange={(e) => setOrderData({ ...orderData, remarks: e.target.value })}
                  placeholder="Enter any special requirements or notes"
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>

          {/* Menu Items */}
          <Card>
            <CardHeader>
              <CardTitle>Menu Items</CardTitle>
              <CardDescription>Add menu items or combos to the order</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
                <div className="space-y-2">
                  <Label>Item Type</Label>
                  <Select value={selectedItemType} onValueChange={setSelectedItemType}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="menu">Menu Item</SelectItem>
                      <SelectItem value="combo">Combo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Select Item</Label>
                  <Select
                    value={selectedItem}
                    onValueChange={(value) => {
                      setSelectedItem(value)
                      const itemData =
                        selectedItemType === "menu"
                          ? mockMenuItems.find((item) => item.id === value)
                          : mockCombos.find((combo) => combo.id === value)
                      if (itemData) setRate(itemData.rate.toString())
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Choose item" />
                    </SelectTrigger>
                    <SelectContent>
                      {(selectedItemType === "menu" ? mockMenuItems : mockCombos).map((item) => (
                        <SelectItem key={item.id} value={item.id}>
                          {item.name} - ₹{item.rate}/{item.uom}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Quantity</Label>
                  <Input
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    placeholder="Enter quantity"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Rate (₹)</Label>
                  <Input
                    type="number"
                    value={rate}
                    onChange={(e) => setRate(e.target.value)}
                    placeholder="Enter rate"
                  />
                </div>
                <Button onClick={handleAddOrderLine}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Item
                </Button>
              </div>

              {orderLines.length > 0 && (
                <div className="border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Item</TableHead>
                        <TableHead>Quantity</TableHead>
                        <TableHead>Rate</TableHead>
                        <TableHead>Amount</TableHead>
                        <TableHead>Tax</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {orderLines.map((line) => (
                        <TableRow key={line.id}>
                          <TableCell>
                            <div>
                              <div className="font-medium">{line.itemName}</div>
                              <Badge variant="outline" className="text-xs">
                                {line.type === "menu" ? "Menu Item" : "Combo"}
                              </Badge>
                            </div>
                          </TableCell>
                          <TableCell>
                            {line.quantity} {line.uom}
                          </TableCell>
                          <TableCell>₹{line.rate}</TableCell>
                          <TableCell>₹{line.lineAmount.toFixed(2)}</TableCell>
                          <TableCell>₹{line.taxAmount.toFixed(2)}</TableCell>
                          <TableCell>₹{line.totalAmount.toFixed(2)}</TableCell>
                          <TableCell>
                            <Button variant="ghost" size="sm" onClick={() => handleRemoveOrderLine(line.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}

              {orderLines.length > 0 && (
                <div className="flex justify-end">
                  <Card className="w-96">
                    <CardContent className="pt-6">
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span>Subtotal:</span>
                          <span>₹{totals.subtotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Tax (18%):</span>
                          <span>₹{totals.totalTax.toFixed(2)}</span>
                        </div>
                        {totals.discountAmount > 0 && (
                          <div className="flex justify-between text-green-600">
                            <span>Discount:</span>
                            <span>-₹{totals.discountAmount.toFixed(2)}</span>
                          </div>
                        )}
                        {totals.otherCharges > 0 && (
                          <div className="flex justify-between">
                            <span>Other Charges:</span>
                            <span>₹{totals.otherCharges.toFixed(2)}</span>
                          </div>
                        )}
                        <Separator />
                        <div className="flex justify-between font-bold">
                          <span>Grand Total:</span>
                          <span>₹{totals.grandTotal.toFixed(2)}</span>
                        </div>
                        {Number.parseFloat(orderData.advancePaid) > 0 && (
                          <>
                            <div className="flex justify-between text-blue-600">
                              <span>Advance Paid:</span>
                              <span>₹{Number.parseFloat(orderData.advancePaid).toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between font-bold text-red-600">
                              <span>Balance Due:</span>
                              <span>₹{totals.balanceDue.toFixed(2)}</span>
                            </div>
                          </>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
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
          <h2 className="text-3xl font-bold tracking-tight">Catering Orders</h2>
          <p className="text-muted-foreground">Manage confirmed catering orders converted from approved quotes</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" asChild>
            <Link href="/catering/quotes">
              <FileText className="mr-2 h-4 w-4" />
              View Quotes
            </Link>
          </Button>
          <Button onClick={() => setCurrentView("create")}>
            <PartyPopper className="mr-2 h-4 w-4" />
            Create Order
          </Button>
        </div>
      </div>

      <div className="flex items-center space-x-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search orders..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="quoted">Quoted</SelectItem>
            <SelectItem value="confirmed">Confirmed</SelectItem>
            <SelectItem value="planned">Planned</SelectItem>
            <SelectItem value="inproduction">In Production</SelectItem>
            <SelectItem value="dispatched">Dispatched</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Order ID</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Event</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Guests</TableHead>
              <TableHead>Organization</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Source</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredOrders.map((order) => (
              <TableRow key={order.id}>
                <TableCell className="font-medium">{order.id}</TableCell>
                <TableCell>
                  <div>
                    <div className="font-medium">{order.customerName}</div>
                    <div className="text-sm text-muted-foreground">{order.eventType}</div>
                  </div>
                </TableCell>
                <TableCell>{order.eventName}</TableCell>
                <TableCell>{order.eventDate}</TableCell>
                <TableCell>
                  <div>
                    <div className="font-medium">{order.guestCountTotal}</div>
                    <div className="text-sm text-muted-foreground">
                      V: {order.guestCountVeg} | NV: {order.guestCountNonveg}
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div>
                    <div className="font-medium">{order.requestedOrgUnit}</div>
                    <div className="text-sm text-muted-foreground">{order.producingOrgUnit}</div>
                  </div>
                </TableCell>
                <TableCell>
                  <div>
                    <div className="font-medium">₹{order.totalAmount.toLocaleString()}</div>
                    <div className="text-sm text-muted-foreground">Bal: ₹{order.balanceAmount.toLocaleString()}</div>
                  </div>
                </TableCell>
                <TableCell>
                  <Badge variant={order.status === "Confirmed" ? "default" : "secondary"}>{order.status}</Badge>
                </TableCell>
                <TableCell>
                  {order.convertedFromQuote ? (
                    <div>
                      <Badge variant="outline" className="text-xs">
                        From Quote
                      </Badge>
                      <div className="text-xs text-muted-foreground mt-1">{order.quoteId}</div>
                    </div>
                  ) : (
                    <Badge variant="secondary" className="text-xs">
                      Direct Order
                    </Badge>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <FileText className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <DollarSign className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}
