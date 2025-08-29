"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, Search, Edit, FileText, Send, Clock, Users, Calculator } from "lucide-react"
import { toast } from "sonner"

// Mock data for quotes
const mockQuotes = [
  {
    id: "CQ-2024-001",
    quoteNumber: "CQ-2024-001",
    version: 1,
    customerName: "ABC Corporation",
    eventType: "Corporate",
    eventDate: "2024-02-15",
    guestTotal: 150,
    guestVeg: 90,
    guestNonveg: 60,
    grandTotal: 45000,
    marginPercent: 25.5,
    status: "Draft",
    validUntil: "2024-02-10",
    createdBy: "Sales Team",
    createdAt: "2024-01-20",
  },
  {
    id: "CQ-2024-002",
    quoteNumber: "CQ-2024-002",
    version: 2,
    customerName: "XYZ Wedding",
    eventType: "Wedding",
    eventDate: "2024-02-20",
    guestTotal: 300,
    guestVeg: 150,
    guestNonveg: 150,
    grandTotal: 85000,
    marginPercent: 30.2,
    status: "Approved",
    validUntil: "2024-02-15",
    createdBy: "Sales Team",
    createdAt: "2024-01-25",
  },
]

// Mock menu profiles
const mockMenuProfiles = [
  {
    id: "MP-001",
    profileName: "Executive Lunch Buffet",
    profileType: "BUFFET",
    orgUnitId: "1",
    isActive: true,
    items: [
      {
        id: "1",
        finishedItemId: "FI-001",
        itemName: "Chicken Biryani",
        servingUomId: "UOM-001",
        perGuestQtyVeg: 0,
        perGuestQtyNonveg: 0.25,
        perGuestQtyChild: 0.15,
        yieldFactor: 0.95,
        bufferPct: 0.1,
      },
      {
        id: "2",
        finishedItemId: "FI-002",
        itemName: "Paneer Butter Masala",
        servingUomId: "UOM-001",
        perGuestQtyVeg: 0.2,
        perGuestQtyNonveg: 0,
        perGuestQtyChild: 0.1,
        yieldFactor: 0.92,
        bufferPct: 0.15,
      },
    ],
  },
]

export default function CateringQuotesPage() {
  const [currentView, setCurrentView] = useState<"list" | "create">("list")
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedProfile, setSelectedProfile] = useState("")
  const [showApplyProfile, setShowApplyProfile] = useState(false)

  // Quote form data
  const [quoteData, setQuoteData] = useState({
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
    pricingModel: "BUFFET",
    guestTotal: "",
    guestVeg: "",
    guestNonveg: "",
    guestChild: "",
    baseAmount: "",
    discountAmount: "",
    taxAmount: "",
    otherCharges: "",
    validUntil: "",
    remarks: "",
  })

  const [quoteItems, setQuoteItems] = useState<any[]>([])

  const filteredQuotes = mockQuotes.filter((quote) => {
    const matchesSearch =
      quote.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      quote.quoteNumber.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || quote.status.toLowerCase() === statusFilter.toLowerCase()
    return matchesSearch && matchesStatus
  })

  const calculateBuffetQuantities = (item: any, guestCounts: any) => {
    const { guestVeg = 0, guestNonveg = 0, guestChild = 0 } = guestCounts

    const plannedServingQty =
      guestVeg * item.perGuestQtyVeg + guestNonveg * item.perGuestQtyNonveg + guestChild * item.perGuestQtyChild

    const bufferedQty = plannedServingQty * (1 + item.bufferPct)
    const requiredProductionQty = bufferedQty / item.yieldFactor

    return {
      plannedServingQty: Math.ceil(bufferedQty * 10) / 10, // Round to 1 decimal
      requiredProductionQty: Math.ceil(requiredProductionQty * 10) / 10,
    }
  }

  const handleApplyProfile = () => {
    if (!selectedProfile) {
      toast.error("Please select a menu profile")
      return
    }

    const profile = mockMenuProfiles.find((p) => p.id === selectedProfile)
    if (!profile) return

    const guestCounts = {
      guestVeg: Number.parseInt(quoteData.guestVeg) || 0,
      guestNonveg: Number.parseInt(quoteData.guestNonveg) || 0,
      guestChild: Number.parseInt(quoteData.guestChild) || 0,
    }

    const newItems = profile.items.map((item) => {
      const quantities = calculateBuffetQuantities(item, guestCounts)
      return {
        id: Date.now().toString() + Math.random(),
        finishedItemId: item.finishedItemId,
        itemName: item.itemName,
        servingUomId: item.servingUomId,
        perGuestQtyVeg: item.perGuestQtyVeg,
        perGuestQtyNonveg: item.perGuestQtyNonveg,
        perGuestQtyChild: item.perGuestQtyChild,
        yieldFactor: item.yieldFactor,
        bufferPct: item.bufferPct,
        plannedServingQty: quantities.plannedServingQty,
        plannedProductionQty: quantities.requiredProductionQty,
        rate: 180, // Mock rate
        lineAmount: quantities.plannedServingQty * 180,
        taxAmount: quantities.plannedServingQty * 180 * 0.18,
        totalAmount: quantities.plannedServingQty * 180 * 1.18,
      }
    })

    setQuoteItems(newItems)
    setShowApplyProfile(false)
    toast.success("Menu profile applied successfully")
  }

  const calculateQuoteTotals = () => {
    const subtotal = quoteItems.reduce((sum, item) => sum + item.lineAmount, 0)
    const totalTax = quoteItems.reduce((sum, item) => sum + item.taxAmount, 0)
    const discountAmount = Number.parseFloat(quoteData.discountAmount) || 0
    const otherCharges = Number.parseFloat(quoteData.otherCharges) || 0
    const grandTotal = subtotal + totalTax - discountAmount + otherCharges
    const marginPercent = subtotal > 0 ? ((grandTotal - subtotal * 0.7) / grandTotal) * 100 : 0 // Mock cost calculation

    return { subtotal, totalTax, discountAmount, otherCharges, grandTotal, marginPercent }
  }

  const handleSaveQuote = (action: "draft" | "submit" | "approve") => {
    if (!quoteData.customerName || !quoteData.eventDate || quoteItems.length === 0) {
      toast.error("Please fill all required fields and add menu items")
      return
    }

    const actionText =
      action === "draft" ? "saved as draft" : action === "submit" ? "submitted for approval" : "approved"
    toast.success(`Quote ${actionText} successfully`)
    setCurrentView("list")
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      Draft: "secondary",
      Submitted: "outline",
      InReview: "outline",
      Approved: "default",
      Sent: "default",
      Accepted: "default",
      Declined: "destructive",
      Expired: "destructive",
    }
    return <Badge variant={variants[status] || "secondary"}>{status}</Badge>
  }

  if (currentView === "create") {
    const totals = calculateQuoteTotals()

    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setCurrentView("list")}>
              ← Back to Quotes
            </Button>
            <div>
              <h2 className="text-3xl font-bold tracking-tight">Create Catering Quote</h2>
              <p className="text-muted-foreground">Create detailed quote with menu profiles and buffet calculations</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => handleSaveQuote("draft")}>
              Save Draft
            </Button>
            <Button variant="outline" onClick={() => handleSaveQuote("submit")}>
              Submit for Approval
            </Button>
            <Button onClick={() => handleSaveQuote("approve")}>Generate Quote</Button>
          </div>
        </div>

        <Tabs defaultValue="details" className="space-y-4">
          <TabsList>
            <TabsTrigger value="details">Quote Details</TabsTrigger>
            <TabsTrigger value="menu">Menu & Quantities</TabsTrigger>
            <TabsTrigger value="pricing">Pricing & Totals</TabsTrigger>
            <TabsTrigger value="approval">Approval Workflow</TabsTrigger>
          </TabsList>

          <TabsContent value="details" className="space-y-4">
            <div className="grid gap-6">
              {/* Customer Details */}
              <Card>
                <CardHeader>
                  <CardTitle>Customer & Event Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="customerName">Customer Name *</Label>
                      <Input
                        id="customerName"
                        value={quoteData.customerName}
                        onChange={(e) => setQuoteData({ ...quoteData, customerName: e.target.value })}
                        placeholder="Enter customer name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="customerPhone">Customer Phone</Label>
                      <Input
                        id="customerPhone"
                        value={quoteData.customerPhone}
                        onChange={(e) => setQuoteData({ ...quoteData, customerPhone: e.target.value })}
                        placeholder="Enter phone number"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="eventType">Event Type</Label>
                      <Select
                        value={quoteData.eventType}
                        onValueChange={(value) => setQuoteData({ ...quoteData, eventType: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select event type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Wedding">Wedding</SelectItem>
                          <SelectItem value="Corporate">Corporate</SelectItem>
                          <SelectItem value="Party">Party</SelectItem>
                          <SelectItem value="Conference">Conference</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="eventDate">Event Date *</Label>
                      <Input
                        id="eventDate"
                        type="date"
                        value={quoteData.eventDate}
                        onChange={(e) => setQuoteData({ ...quoteData, eventDate: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="pricingModel">Pricing Model</Label>
                      <Select
                        value={quoteData.pricingModel}
                        onValueChange={(value) => setQuoteData({ ...quoteData, pricingModel: value })}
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
                      <Label htmlFor="validUntil">Valid Until</Label>
                      <Input
                        id="validUntil"
                        type="date"
                        value={quoteData.validUntil}
                        onChange={(e) => setQuoteData({ ...quoteData, validUntil: e.target.value })}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Guest Details */}
              <Card>
                <CardHeader>
                  <CardTitle>Guest Count Details</CardTitle>
                  <CardDescription>Specify guest counts for accurate quantity calculations</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="guestTotal">Total Guests *</Label>
                      <Input
                        id="guestTotal"
                        type="number"
                        value={quoteData.guestTotal}
                        onChange={(e) => setQuoteData({ ...quoteData, guestTotal: e.target.value })}
                        placeholder="Total count"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="guestVeg">Vegetarian</Label>
                      <Input
                        id="guestVeg"
                        type="number"
                        value={quoteData.guestVeg}
                        onChange={(e) => setQuoteData({ ...quoteData, guestVeg: e.target.value })}
                        placeholder="Veg count"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="guestNonveg">Non-Vegetarian</Label>
                      <Input
                        id="guestNonveg"
                        type="number"
                        value={quoteData.guestNonveg}
                        onChange={(e) => setQuoteData({ ...quoteData, guestNonveg: e.target.value })}
                        placeholder="Non-veg count"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="guestChild">Children</Label>
                      <Input
                        id="guestChild"
                        type="number"
                        value={quoteData.guestChild}
                        onChange={(e) => setQuoteData({ ...quoteData, guestChild: e.target.value })}
                        placeholder="Child count"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="menu" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  Menu Profile & Items
                  <Dialog open={showApplyProfile} onOpenChange={setShowApplyProfile}>
                    <DialogTrigger asChild>
                      <Button variant="outline">
                        <Calculator className="h-4 w-4 mr-2" />
                        Apply Menu Profile
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Apply Menu Profile</DialogTitle>
                        <DialogDescription>
                          Select a predefined menu profile to auto-calculate quantities based on guest counts
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label>Select Profile</Label>
                          <Select value={selectedProfile} onValueChange={setSelectedProfile}>
                            <SelectTrigger>
                              <SelectValue placeholder="Choose menu profile" />
                            </SelectTrigger>
                            <SelectContent>
                              {mockMenuProfiles.map((profile) => (
                                <SelectItem key={profile.id} value={profile.id}>
                                  {profile.profileName} ({profile.profileType})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="flex justify-end gap-2">
                          <Button variant="outline" onClick={() => setShowApplyProfile(false)}>
                            Cancel
                          </Button>
                          <Button onClick={handleApplyProfile}>Apply Profile</Button>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </CardTitle>
                <CardDescription>Menu items with buffet quantity calculations based on guest types</CardDescription>
              </CardHeader>
              <CardContent>
                {quoteItems.length > 0 ? (
                  <div className="border rounded-lg">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Item</TableHead>
                          <TableHead>Per Guest Qty</TableHead>
                          <TableHead>Yield %</TableHead>
                          <TableHead>Buffer %</TableHead>
                          <TableHead>Serving Qty</TableHead>
                          <TableHead>Production Qty</TableHead>
                          <TableHead>Rate</TableHead>
                          <TableHead>Amount</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {quoteItems.map((item) => (
                          <TableRow key={item.id}>
                            <TableCell>
                              <div className="font-medium">{item.itemName}</div>
                            </TableCell>
                            <TableCell>
                              <div className="text-sm">
                                <div>V: {item.perGuestQtyVeg}</div>
                                <div>NV: {item.perGuestQtyNonveg}</div>
                                <div>C: {item.perGuestQtyChild}</div>
                              </div>
                            </TableCell>
                            <TableCell>{(item.yieldFactor * 100).toFixed(1)}%</TableCell>
                            <TableCell>{(item.bufferPct * 100).toFixed(1)}%</TableCell>
                            <TableCell className="font-medium">{item.plannedServingQty}</TableCell>
                            <TableCell className="font-medium">{item.plannedProductionQty}</TableCell>
                            <TableCell>₹{item.rate}</TableCell>
                            <TableCell>₹{item.lineAmount.toFixed(2)}</TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Users className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No menu items added yet</p>
                    <p className="text-sm">Apply a menu profile to get started</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="pricing" className="space-y-4">
            <div className="grid gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Pricing Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="discountAmount">Discount Amount (₹)</Label>
                      <Input
                        id="discountAmount"
                        type="number"
                        value={quoteData.discountAmount}
                        onChange={(e) => setQuoteData({ ...quoteData, discountAmount: e.target.value })}
                        placeholder="Enter discount"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="otherCharges">Other Charges (₹)</Label>
                      <Input
                        id="otherCharges"
                        type="number"
                        value={quoteData.otherCharges}
                        onChange={(e) => setQuoteData({ ...quoteData, otherCharges: e.target.value })}
                        placeholder="Service charges, etc."
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Quote Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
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
                        <div className="flex justify-between font-bold text-lg">
                          <span>Grand Total:</span>
                          <span>₹{totals.grandTotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-sm text-muted-foreground">
                          <span>Estimated Margin:</span>
                          <span>{totals.marginPercent.toFixed(1)}%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="approval" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Approval Workflow</CardTitle>
                <CardDescription>Multi-level approval process based on amount and margin thresholds</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-4 p-4 border rounded-lg">
                    <Clock className="h-8 w-8 text-yellow-500" />
                    <div>
                      <div className="font-medium">Sales Manager Approval</div>
                      <div className="text-sm text-muted-foreground">Required for quotes above ₹25,000</div>
                    </div>
                    <Badge variant="outline">Pending</Badge>
                  </div>
                  <div className="flex items-center gap-4 p-4 border rounded-lg">
                    <Clock className="h-8 w-8 text-yellow-500" />
                    <div>
                      <div className="font-medium">Finance Approval</div>
                      <div className="text-sm text-muted-foreground">Required for margin below 20%</div>
                    </div>
                    <Badge variant="outline">Pending</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Catering Quotes</h2>
          <p className="text-muted-foreground">Manage catering quotes with approval workflow and menu profiles</p>
        </div>
        <Button onClick={() => setCurrentView("create")}>
          <Plus className="mr-2 h-4 w-4" />
          Create Quote
        </Button>
      </div>

      <div className="flex items-center space-x-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search quotes..."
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
            <SelectItem value="submitted">Submitted</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="sent">Sent</SelectItem>
            <SelectItem value="accepted">Accepted</SelectItem>
            <SelectItem value="declined">Declined</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Quote Number</TableHead>
              <TableHead>Customer</TableHead>
              <TableHead>Event</TableHead>
              <TableHead>Guests</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Margin</TableHead>
              <TableHead>Valid Until</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredQuotes.map((quote) => (
              <TableRow key={quote.id}>
                <TableCell>
                  <div>
                    <div className="font-medium">{quote.quoteNumber}</div>
                    <div className="text-sm text-muted-foreground">v{quote.version}</div>
                  </div>
                </TableCell>
                <TableCell>
                  <div>
                    <div className="font-medium">{quote.customerName}</div>
                    <div className="text-sm text-muted-foreground">{quote.eventType}</div>
                  </div>
                </TableCell>
                <TableCell>{quote.eventDate}</TableCell>
                <TableCell>
                  <div>
                    <div className="font-medium">{quote.guestTotal}</div>
                    <div className="text-sm text-muted-foreground">
                      V: {quote.guestVeg} | NV: {quote.guestNonveg}
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="font-medium">₹{quote.grandTotal.toLocaleString()}</div>
                </TableCell>
                <TableCell>
                  <Badge variant={quote.marginPercent > 20 ? "default" : "destructive"}>
                    {quote.marginPercent.toFixed(1)}%
                  </Badge>
                </TableCell>
                <TableCell>{quote.validUntil}</TableCell>
                <TableCell>{getStatusBadge(quote.status)}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <FileText className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Send className="h-4 w-4" />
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
