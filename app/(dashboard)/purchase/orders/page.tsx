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
import { Plus, Search, Edit, Trash2, Eye, Download, Send, ShoppingCart, Package, Minus, X, ArrowLeft } from 'lucide-react'
import { toast } from "@/hooks/use-toast"

interface PRLineItem {
  id: string
  itemId: string
  itemName: string
  itemCode: string
  category: string
  uom: string
  requestedQty: number
  approvedQty: number
  remainingQty: number
  remarks?: string
  prId: string
  prNumber: string
}

interface PurchaseRequest {
  id: string
  prNumber: string
  requestDate: string
  requestedByOrgUnit: string
  deliveryWarehouse: string
  requiredByDate?: string
  priority: string
  status: string
  remarks?: string
  lineItems: PRLineItem[]
  vendorId?: string
  vendorName?: string
}

interface SelectedPOItem {
  id: string
  prLineItemId: string
  prId: string
  prNumber: string
  itemId: string
  itemName: string
  itemCode: string
  category: string
  uom: string
  selectedQty: number
  unitPrice: number
  discountPercent: number
  taxes: POTax[]
  totalPrice: number
  remarks?: string
}

interface POTax {
  id: string
  taxName: string
  taxPercent: number
  taxAmount: number
}

interface PurchaseOrder {
  id: string
  poNumber: string
  orderDate: string
  vendorId: string
  vendorName: string
  createdByOrgUnit: string
  deliveryWarehouse: string
  expectedDeliveryDate?: string
  paymentTerms?: string
  status: string
  remarks?: string
  lineItems: SelectedPOItem[]
  totalAmount: number
  sourcePRs: string[]
}

const mockVendors = [
  { id: "1", name: "Fresh Produce Suppliers Ltd" },
  { id: "2", name: "Meat & Poultry Co." },
  { id: "3", name: "Dairy Products Inc." },
  { id: "4", name: "Spices & Condiments Pvt Ltd" },
  { id: "5", name: "Bakery Ingredients Co." }
]

const mockOrgUnits = [
  { id: "1", name: "Main Kitchen", code: "MK001" },
  { id: "2", name: "Pastry Section", code: "PS002" },
  { id: "3", name: "Bar & Beverages", code: "BB003" },
  { id: "4", name: "Banquet Hall", code: "BH004" },
  { id: "5", name: "Room Service", code: "RS005" }
]

const mockWarehouses = [
  { id: "1", name: "Main Warehouse", code: "MW001" },
  { id: "2", name: "Cold Storage", code: "CS002" },
  { id: "3", name: "Dry Storage", code: "DS003" },
  { id: "4", name: "Beverage Storage", code: "BS004" },
  { id: "5", name: "Equipment Storage", code: "ES005" }
]

const mockTaxes = [
  { id: "1", name: "GST", percent: 18 },
  { id: "2", name: "CGST", percent: 9 },
  { id: "3", name: "SGST", percent: 9 },
  { id: "4", name: "CESS", percent: 1 }
]

// Mock approved Purchase Requests with vendor assignments
const mockApprovedPRs: PurchaseRequest[] = [
  {
    id: "1",
    prNumber: "PR-2024-001",
    requestDate: "2024-01-15",
    requestedByOrgUnit: "Main Kitchen",
    deliveryWarehouse: "Main Warehouse",
    requiredByDate: "2024-01-20",
    priority: "High",
    status: "Approved",
    vendorId: "1",
    vendorName: "Fresh Produce Suppliers Ltd",
    lineItems: [
      {
        id: "1",
        itemId: "1",
        itemName: "Tomatoes",
        itemCode: "VEG001",
        category: "Vegetables",
        uom: "kg",
        requestedQty: 10,
        approvedQty: 10,
        remainingQty: 10,
        prId: "1",
        prNumber: "PR-2024-001"
      },
      {
        id: "2",
        itemId: "6",
        itemName: "Onions",
        itemCode: "VEG002",
        category: "Vegetables",
        uom: "kg",
        requestedQty: 15,
        approvedQty: 12,
        remainingQty: 12,
        prId: "1",
        prNumber: "PR-2024-001"
      }
    ]
  },
  {
    id: "2",
    prNumber: "PR-2024-002",
    requestDate: "2024-01-16",
    requestedByOrgUnit: "Pastry Section",
    deliveryWarehouse: "Cold Storage",
    requiredByDate: "2024-01-18",
    priority: "Medium",
    status: "Approved",
    vendorId: "2",
    vendorName: "Meat & Poultry Co.",
    lineItems: [
      {
        id: "3",
        itemId: "2",
        itemName: "Chicken Breast",
        itemCode: "MEAT001",
        category: "Meat",
        uom: "kg",
        requestedQty: 5,
        approvedQty: 5,
        remainingQty: 5,
        prId: "2",
        prNumber: "PR-2024-002"
      }
    ]
  },
  {
    id: "3",
    prNumber: "PR-2024-003",
    requestDate: "2024-01-17",
    requestedByOrgUnit: "Main Kitchen",
    deliveryWarehouse: "Main Warehouse",
    requiredByDate: "2024-01-19",
    priority: "Medium",
    status: "Approved",
    vendorId: "1",
    vendorName: "Fresh Produce Suppliers Ltd",
    lineItems: [
      {
        id: "4",
        itemId: "1",
        itemName: "Tomatoes",
        itemCode: "VEG001",
        category: "Vegetables",
        uom: "kg",
        requestedQty: 8,
        approvedQty: 8,
        remainingQty: 8,
        prId: "3",
        prNumber: "PR-2024-003"
      },
      {
        id: "5",
        itemId: "7",
        itemName: "Flour",
        itemCode: "GRAIN002",
        category: "Grains",
        uom: "kg",
        requestedQty: 25,
        approvedQty: 20,
        remainingQty: 20,
        prId: "3",
        prNumber: "PR-2024-003"
      }
    ]
  },
  {
    id: "4",
    prNumber: "PR-2024-004",
    requestDate: "2024-01-18",
    requestedByOrgUnit: "Bar & Beverages",
    deliveryWarehouse: "Beverage Storage",
    requiredByDate: "2024-01-22",
    priority: "Low",
    status: "Approved",
    vendorId: "3",
    vendorName: "Dairy Products Inc.",
    lineItems: [
      {
        id: "6",
        itemId: "3",
        itemName: "Milk",
        itemCode: "DAIRY001",
        category: "Dairy",
        uom: "liter",
        requestedQty: 30,
        approvedQty: 30,
        remainingQty: 30,
        prId: "4",
        prNumber: "PR-2024-004"
      }
    ]
  }
]

const mockPOs: PurchaseOrder[] = [
  {
    id: "1",
    poNumber: "PO-2024-001",
    orderDate: "2024-01-15",
    vendorId: "1",
    vendorName: "Fresh Produce Suppliers Ltd",
    createdByOrgUnit: "Main Kitchen",
    deliveryWarehouse: "Main Warehouse",
    expectedDeliveryDate: "2024-01-20",
    status: "Draft",
    lineItems: [],
    totalAmount: 5250.00,
    sourcePRs: ["PR-2024-001"]
  }
]

export default function PurchaseOrdersPage() {
  const [pos, setPOs] = useState<PurchaseOrder[]>(mockPOs)
  const [approvedPRs] = useState<PurchaseRequest[]>(mockApprovedPRs)
  const [isCreating, setIsCreating] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

  // Dual panel states
  const [selectedPOItems, setSelectedPOItems] = useState<SelectedPOItem[]>([])
  const [selectedVendor, setSelectedVendor] = useState("")
  const [currentPR, setCurrentPR] = useState<PurchaseRequest | null>(null)
  const [itemQuantities, setItemQuantities] = useState<{[key: string]: number}>({})

  // Form states
  const [formData, setFormData] = useState({
    createdByOrgUnit: "",
    deliveryWarehouse: "",
    expectedDeliveryDate: "",
    paymentTerms: "",
    remarks: ""
  })

  // Filter states
  const [vendorFilter, setVendorFilter] = useState("all")
  const [orgUnitFilter, setOrgUnitFilter] = useState("all")
  const [prSearchTerm, setPRSearchTerm] = useState("")

  // Filter approved PRs
  const filteredPRs = approvedPRs.filter(pr => {
    const matchesSearch = pr.prNumber.toLowerCase().includes(prSearchTerm.toLowerCase()) ||
                         pr.requestedByOrgUnit.toLowerCase().includes(prSearchTerm.toLowerCase())
    const matchesVendor = vendorFilter === "all" || pr.vendorId === vendorFilter
    const matchesOrgUnit = orgUnitFilter === "all" || pr.requestedByOrgUnit === orgUnitFilter
    const hasRemainingItems = pr.lineItems.some(item => item.remainingQty > 0)
    const vendorCompatible = !selectedVendor || pr.vendorId === selectedVendor
    
    return matchesSearch && matchesVendor && matchesOrgUnit && hasRemainingItems && vendorCompatible
  })

  const handleSelectPR = (pr: PurchaseRequest) => {
    setCurrentPR(pr)
    // Reset item quantities when selecting new PR
    const quantities: {[key: string]: number} = {}
    pr.lineItems.forEach(item => {
      if (item.remainingQty > 0) {
        quantities[item.id] = 0
      }
    })
    setItemQuantities(quantities)
  }

  const handleQuantityChange = (itemId: string, quantity: number) => {
    const item = currentPR?.lineItems.find(i => i.id === itemId)
    if (item && quantity > item.remainingQty) {
      toast({
        title: "Invalid Quantity",
        description: `Maximum available quantity is ${item.remainingQty} ${item.uom}`,
        variant: "destructive"
      })
      return
    }
    
    setItemQuantities(prev => ({
      ...prev,
      [itemId]: Math.max(0, quantity)
    }))
  }

  const handleAddItemsToPO = () => {
    if (!currentPR) return

    const itemsToAdd = currentPR.lineItems.filter(item => 
      itemQuantities[item.id] > 0
    )

    if (itemsToAdd.length === 0) {
      toast({
        title: "No Items Selected",
        description: "Please select quantities for items to add",
        variant: "destructive"
      })
      return
    }

    // Set vendor if not already set
    if (!selectedVendor) {
      setSelectedVendor(currentPR.vendorId || "")
    }

    // Check vendor compatibility
    if (selectedVendor && currentPR.vendorId !== selectedVendor) {
      toast({
        title: "Vendor Mismatch",
        description: "All items must be from the same vendor",
        variant: "destructive"
      })
      return
    }

    const newItems: SelectedPOItem[] = itemsToAdd.map(item => ({
      id: Date.now().toString() + Math.random(),
      prLineItemId: item.id,
      prId: item.prId,
      prNumber: item.prNumber,
      itemId: item.itemId,
      itemName: item.itemName,
      itemCode: item.itemCode,
      category: item.category,
      uom: item.uom,
      selectedQty: itemQuantities[item.id],
      unitPrice: 0,
      discountPercent: 0,
      taxes: [],
      totalPrice: 0,
      remarks: ""
    }))

    // Check for existing items and merge or add new
    const updatedItems = [...selectedPOItems]
    
    newItems.forEach(newItem => {
      const existingIndex = updatedItems.findIndex(existing => 
        existing.itemId === newItem.itemId && 
        existing.uom === newItem.uom &&
        existing.prId === newItem.prId
      )
      
      if (existingIndex >= 0) {
        // Update existing item quantity
        updatedItems[existingIndex] = {
          ...updatedItems[existingIndex],
          selectedQty: updatedItems[existingIndex].selectedQty + newItem.selectedQty
        }
      } else {
        // Add new item
        updatedItems.push(newItem)
      }
    })

    setSelectedPOItems(updatedItems)
    
    // Reset quantities
    setItemQuantities({})
    
    toast({
      title: "Items Added",
      description: `Added ${itemsToAdd.length} items to Purchase Order`,
    })
  }

  const handleRemoveItem = (itemId: string) => {
    setSelectedPOItems(items => items.filter(item => item.id !== itemId))
  }

  const handleUpdateItemPrice = (itemId: string, field: string, value: number | string) => {
    setSelectedPOItems(items => 
      items.map(item => {
        if (item.id === itemId) {
          const updatedItem = { ...item, [field]: value }
          
          // Recalculate total price if it's a numeric field
          if (typeof value === 'number' && ['selectedQty', 'unitPrice', 'discountPercent'].includes(field)) {
            const baseAmount = updatedItem.selectedQty * updatedItem.unitPrice
            const discountAmount = (baseAmount * updatedItem.discountPercent) / 100
            const taxableAmount = baseAmount - discountAmount
            const totalTaxAmount = updatedItem.taxes.reduce((sum, tax) => sum + tax.taxAmount, 0)
            
            updatedItem.totalPrice = taxableAmount + totalTaxAmount
          }
          
          return updatedItem
        }
        return item
      })
    )
  }

  const handleSubmitPO = (action: 'draft' | 'submit' | 'approve' | 'issue') => {
    if (!selectedVendor || !formData.createdByOrgUnit || !formData.deliveryWarehouse || selectedPOItems.length === 0) {
      toast({
        title: "Validation Error",
        description: "Please fill all required fields and add items to the Purchase Order",
        variant: "destructive"
      })
      return
    }

    // Validate that all items have prices
    const itemsWithoutPrice = selectedPOItems.filter(item => item.unitPrice <= 0)
    if (itemsWithoutPrice.length > 0) {
      toast({
        title: "Missing Prices",
        description: "Please set unit prices for all items",
        variant: "destructive"
      })
      return
    }

    const totalAmount = selectedPOItems.reduce((sum, item) => sum + item.totalPrice, 0)
    const sourcePRNumbers = [...new Set(selectedPOItems.map(item => item.prNumber))]

    const newPO: PurchaseOrder = {
      id: Date.now().toString(),
      poNumber: `PO-2024-${String(pos.length + 1).padStart(3, '0')}`,
      orderDate: new Date().toISOString().split('T')[0],
      vendorId: selectedVendor,
      vendorName: mockVendors.find(v => v.id === selectedVendor)?.name || "",
      createdByOrgUnit: formData.createdByOrgUnit,
      deliveryWarehouse: formData.deliveryWarehouse,
      expectedDeliveryDate: formData.expectedDeliveryDate,
      paymentTerms: formData.paymentTerms,
      status: action === 'draft' ? 'Draft' : action === 'submit' ? 'Pending Approval' : action === 'approve' ? 'Approved' : 'Issued',
      remarks: formData.remarks,
      lineItems: selectedPOItems,
      totalAmount: totalAmount,
      sourcePRs: sourcePRNumbers
    }

    setPOs([...pos, newPO])
    setIsCreating(false)
    
    // Reset form
    setFormData({
      createdByOrgUnit: "",
      deliveryWarehouse: "",
      expectedDeliveryDate: "",
      paymentTerms: "",
      remarks: ""
    })
    setSelectedPOItems([])
    setSelectedVendor("")
    setCurrentPR(null)
    setItemQuantities({})

    toast({
      title: "Success",
      description: `Purchase Order ${action === 'draft' ? 'saved as draft' : action === 'submit' ? 'submitted for approval' : action === 'approve' ? 'approved' : 'issued'} successfully`
    })
  }

  const filteredPOs = pos.filter(po => {
    const matchesSearch = po.poNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         po.vendorName.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || po.status.toLowerCase() === statusFilter.toLowerCase()
    return matchesSearch && matchesStatus
  })

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      "Draft": "outline",
      "Pending Approval": "secondary",
      "Approved": "default",
      "Issued": "default",
      "Cancelled": "destructive"
    }
    return <Badge variant={variants[status] || "outline"}>{status}</Badge>
  }

  const getPriorityBadge = (priority: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      "High": "destructive",
      "Medium": "secondary",
      "Low": "outline"
    }
    return <Badge variant={variants[priority] || "outline"}>{priority}</Badge>
  }

  const totalPOAmount = selectedPOItems.reduce((sum, item) => sum + item.totalPrice, 0)

  if (isCreating) {
    return (
      <div className="flex-1 space-y-4 p-4 pt-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              onClick={() => setIsCreating(false)}
              className="flex items-center space-x-2"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Purchase Orders</span>
            </Button>
            <div>
              <h2 className="text-3xl font-bold tracking-tight">Create Purchase Order</h2>
              <p className="text-muted-foreground">
                Select items from approved purchase requests to create a purchase order
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" onClick={() => handleSubmitPO('draft')}>
              Save as Draft
            </Button>
            <Button variant="outline" onClick={() => handleSubmitPO('submit')}>
              Submit for Approval
            </Button>
            <Button onClick={() => handleSubmitPO('issue')}>
              <Send className="mr-2 h-4 w-4" />
              Issue Order
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 h-[calc(100vh-200px)]">
          {/* Left Panel - Selected Items */}
          <div className="flex flex-col space-y-4">
            <Card className="flex-1 flex flex-col">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Purchase Order Items ({selectedPOItems.length})</CardTitle>
                  {selectedVendor && (
                    <Badge variant="outline">
                      {mockVendors.find(v => v.id === selectedVendor)?.name}
                    </Badge>
                  )}
                </div>
                {totalPOAmount > 0 && (
                  <div className="text-sm text-muted-foreground">
                    Total: ₹{totalPOAmount.toFixed(2)}
                  </div>
                )}
              </CardHeader>
              <CardContent className="flex-1 overflow-y-auto">
                {selectedPOItems.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-center">
                    <ShoppingCart className="h-12 w-12 text-muted-foreground mb-4" />
                    <p className="text-muted-foreground mb-2">No items added yet</p>
                    <p className="text-sm text-muted-foreground">
                      Select a PR from the right panel and add items
                    </p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {selectedPOItems.map((item) => (
                      <div key={item.id} className="border rounded-lg p-3">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <div className="font-medium text-sm">{item.itemName}</div>
                            <div className="text-xs text-muted-foreground">
                              {item.itemCode} • {item.category}
                            </div>
                            <Badge variant="outline" className="text-xs mt-1">
                              {item.prNumber}
                            </Badge>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveItem(item.id)}
                            className="h-6 w-6 p-0"
                          >
                            <X className="h-3 w-3" />
                          </Button>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div>
                            <Label className="text-xs">Quantity</Label>
                            <Input
                              type="number"
                              min="0"
                              step="0.01"
                              value={item.selectedQty}
                              onChange={(e) => handleUpdateItemPrice(item.id, 'selectedQty', parseFloat(e.target.value) || 0)}
                              className="h-7"
                            />
                          </div>
                          <div>
                            <Label className="text-xs">Unit Price</Label>
                            <Input
                              type="number"
                              min="0"
                              step="0.01"
                              value={item.unitPrice}
                              onChange={(e) => handleUpdateItemPrice(item.id, 'unitPrice', parseFloat(e.target.value) || 0)}
                              className="h-7"
                            />
                          </div>
                          <div>
                            <Label className="text-xs">Discount %</Label>
                            <Input
                              type="number"
                              min="0"
                              max="100"
                              step="0.01"
                              value={item.discountPercent}
                              onChange={(e) => handleUpdateItemPrice(item.id, 'discountPercent', parseFloat(e.target.value) || 0)}
                              className="h-7"
                            />
                          </div>
                          <div>
                            <Label className="text-xs">Total</Label>
                            <div className="h-7 px-2 py-1 bg-muted rounded text-xs flex items-center">
                              ₹{item.totalPrice.toFixed(2)}
                            </div>
                          </div>
                        </div>
                        
                        <div className="mt-2">
                          <Label className="text-xs">Remarks</Label>
                          <Input
                            value={item.remarks || ""}
                            onChange={(e) => handleUpdateItemPrice(item.id, 'remarks', e.target.value)}
                            className="h-7 text-xs"
                            placeholder="Item remarks"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* PO Details Form */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">PO Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Created By Org Unit *</Label>
                    <Select value={formData.createdByOrgUnit} onValueChange={(value) => setFormData({...formData, createdByOrgUnit: value})}>
                      <SelectTrigger className="h-8">
                        <SelectValue placeholder="Select unit" />
                      </SelectTrigger>
                      <SelectContent>
                        {mockOrgUnits.map((unit) => (
                          <SelectItem key={unit.id} value={unit.name}>
                            {unit.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Delivery Warehouse *</Label>
                    <Select value={formData.deliveryWarehouse} onValueChange={(value) => setFormData({...formData, deliveryWarehouse: value})}>
                      <SelectTrigger className="h-8">
                        <SelectValue placeholder="Select warehouse" />
                      </SelectTrigger>
                      <SelectContent>
                        {mockWarehouses.map((warehouse) => (
                          <SelectItem key={warehouse.id} value={warehouse.name}>
                            {warehouse.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label className="text-xs">Expected Delivery</Label>
                    <Input
                      type="date"
                      value={formData.expectedDeliveryDate}
                      onChange={(e) => setFormData({...formData, expectedDeliveryDate: e.target.value})}
                      className="h-8"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Payment Terms</Label>
                    <Input
                      placeholder="e.g., Net 30 days"
                      value={formData.paymentTerms}
                      onChange={(e) => setFormData({...formData, paymentTerms: e.target.value})}
                      className="h-8"
                    />
                  </div>
                </div>
                
                <div className="space-y-1">
                  <Label className="text-xs">Remarks</Label>
                  <Textarea
                    placeholder="Enter remarks"
                    value={formData.remarks}
                    onChange={(e) => setFormData({...formData, remarks: e.target.value})}
                    className="h-16 text-xs"
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Panel - PR Selection */}
          <div className="flex flex-col space-y-4">
            <Card className="flex-1 flex flex-col">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">Select Purchase Requests</CardTitle>
                <div className="flex items-center space-x-2">
                  <div className="relative flex-1">
                    <Search className="absolute left-2 top-2 h-3 w-3 text-muted-foreground" />
                    <Input
                      placeholder="Search PRs..."
                      value={prSearchTerm}
                      onChange={(e) => setPRSearchTerm(e.target.value)}
                      className="pl-7 h-8 text-xs"
                    />
                  </div>
                  <Select value={vendorFilter} onValueChange={setVendorFilter}>
                    <SelectTrigger className="w-[140px] h-8">
                      <SelectValue placeholder="Vendor" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Vendors</SelectItem>
                      {mockVendors.map((vendor) => (
                        <SelectItem key={vendor.id} value={vendor.id}>
                          {vendor.name.split(' ')[0]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent className="flex-1 overflow-y-auto">
                <div className="space-y-3">
                  {filteredPRs.map((pr) => (
                    <div 
                      key={pr.id} 
                      className={`border rounded-lg p-3 cursor-pointer transition-colors ${
                        currentPR?.id === pr.id ? 'border-blue-500 bg-blue-50' : 'hover:bg-gray-50'
                      }`}
                      onClick={() => handleSelectPR(pr)}
                    >
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <div className="font-medium text-sm">{pr.prNumber}</div>
                          <div className="text-xs text-muted-foreground">
                            {pr.requestedByOrgUnit} • {pr.requestDate}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xs font-medium">{pr.vendorName?.split(' ')[0]}</div>
                          <div className="text-xs">{getPriorityBadge(pr.priority)}</div>
                        </div>
                      </div>
                      
                      <div className="text-xs text-muted-foreground">
                        {pr.lineItems.filter(item => item.remainingQty > 0).length} available items
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Selected PR Items */}
            {currentPR && (
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{currentPR.prNumber} - Items</CardTitle>
                    <Button 
                      onClick={handleAddItemsToPO}
                      size="sm"
                      disabled={Object.values(itemQuantities).every(qty => qty === 0)}
                    >
                      <Plus className="h-3 w-3 mr-1" />
                      Add Selected
                    </Button>
                  </div>
                </CardHeader>
                <CardContent className="max-h-[300px] overflow-y-auto">
                  <div className="space-y-2">
                    {currentPR.lineItems.filter(item => item.remainingQty > 0).map((item) => (
                      <div key={item.id} className="flex items-center justify-between p-2 border rounded">
                        <div className="flex-1">
                          <div className="font-medium text-xs">{item.itemName}</div>
                          <div className="text-xs text-muted-foreground">
                            Available: {item.remainingQty} {item.uom}
                          </div>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleQuantityChange(item.id, (itemQuantities[item.id] || 0) - 1)}
                            disabled={(itemQuantities[item.id] || 0) <= 0}
                            className="h-6 w-6 p-0"
                          >
                            <Minus className="h-3 w-3" />
                          </Button>
                          <Input
                            type="number"
                            min="0"
                            max={item.remainingQty}
                            step="0.01"
                            value={itemQuantities[item.id] || 0}
                            onChange={(e) => handleQuantityChange(item.id, parseFloat(e.target.value) || 0)}
                            className="w-16 h-6 text-center text-xs"
                          />
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleQuantityChange(item.id, (itemQuantities[item.id] || 0) + 1)}
                            disabled={(itemQuantities[item.id] || 0) >= item.remainingQty}
                            className="h-6 w-6 p-0"
                          >
                            <Plus className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-4 p-4 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Purchase Orders</h2>
          <p className="text-muted-foreground">
            Create purchase orders by selecting items from approved purchase requests
          </p>
        </div>
        <Button onClick={() => setIsCreating(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Create Purchase Order
        </Button>
      </div>

      <div className="flex items-center space-x-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search purchase orders..."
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
            <SelectItem value="pending approval">Pending Approval</SelectItem>
            <SelectItem value="approved">Approved</SelectItem>
            <SelectItem value="issued">Issued</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Purchase Orders</CardTitle>
          <CardDescription>
            Manage all purchase orders created from purchase requests
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>PO Number</TableHead>
                <TableHead>Order Date</TableHead>
                <TableHead>Vendor</TableHead>
                <TableHead>Created By</TableHead>
                <TableHead>Source PRs</TableHead>
                <TableHead>Expected Delivery</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Total Amount</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPOs.map((po) => (
                <TableRow key={po.id}>
                  <TableCell className="font-medium">{po.poNumber}</TableCell>
                  <TableCell>{po.orderDate}</TableCell>
                  <TableCell>{po.vendorName}</TableCell>
                  <TableCell>{po.createdByOrgUnit}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {po.sourcePRs.map((prNumber, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {prNumber}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>{po.expectedDeliveryDate || '-'}</TableCell>
                  <TableCell>{getStatusBadge(po.status)}</TableCell>
                  <TableCell>₹{po.totalAmount.toFixed(2)}</TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Button variant="ghost" size="sm">
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="sm">
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
