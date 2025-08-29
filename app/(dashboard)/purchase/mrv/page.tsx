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
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Plus, Search, Edit, Trash2, Eye, ArrowLeft, Download, Send, AlertTriangle, CheckCircle, X, ShoppingCart } from 'lucide-react'
import { toast } from "@/hooks/use-toast"

interface MRVLineItem {
  id: string
  itemId: string
  itemName: string
  uom: string
  poQty: number
  receivedQty: number
  unitCost: number
  taxAmount: number
  discountAmount: number
  totalCost: number
  batchNo?: string
  expiryDate?: string
  variance: number
  varianceType: 'over' | 'under' | 'exact'
  poNumber: string
  poLineItemId: string
}

interface OtherExpense {
  id: string
  description: string
  amount: number
  taxable: boolean
  taxAmount: number
}

interface MaterialReceiptVoucher {
  id: string
  mrvNumber: string
  receiptDate: string
  receivedOrgUnit: string
  receivingWarehouse: string
  vendorId: string
  vendorName: string
  linkedPOs: string[]
  status: string
  remarks?: string
  lineItems: MRVLineItem[]
  otherExpenses: OtherExpense[]
  totalAmount: number
}

const mockVendors = [
  { id: "1", name: "Fresh Produce Suppliers Ltd", code: "FPS001" },
  { id: "2", name: "Meat & Poultry Co.", code: "MPC002" },
  { id: "3", name: "Dairy Products Inc.", code: "DPI003" },
  { id: "4", name: "Spices & Condiments Ltd", code: "SCL004" }
]

const mockOrgUnits = [
  { id: "1", name: "Main Kitchen" },
  { id: "2", name: "Bakery Unit" },
  { id: "3", name: "Beverage Unit" }
]

const mockWarehouses = [
  { id: "1", name: "Main Warehouse" },
  { id: "2", name: "Cold Storage" },
  { id: "3", name: "Dry Storage" }
]

const mockPurchaseOrders = [
  {
    id: "1",
    poNumber: "PO-2024-001",
    vendorId: "1",
    vendorName: "Fresh Produce Suppliers Ltd",
    poDate: "2024-01-15",
    totalAmount: 15750.00,
    status: "Approved",
    orgUnit: "Main Kitchen",
    items: [
      { id: "1", itemId: "1", itemName: "Tomatoes", uom: "KG", quantity: 50, unitCost: 45.00, received: 0 },
      { id: "2", itemId: "2", itemName: "Onions", uom: "KG", quantity: 30, unitCost: 35.00, received: 0 },
      { id: "3", itemId: "3", itemName: "Potatoes", uom: "KG", quantity: 40, unitCost: 25.00, received: 0 }
    ]
  },
  {
    id: "2",
    poNumber: "PO-2024-002",
    vendorId: "2",
    vendorName: "Meat & Poultry Co.",
    poDate: "2024-01-16",
    totalAmount: 28500.00,
    status: "Approved",
    orgUnit: "Main Kitchen",
    items: [
      { id: "4", itemId: "4", itemName: "Chicken Breast", uom: "KG", quantity: 25, unitCost: 280.00, received: 0 },
      { id: "5", itemId: "5", itemName: "Mutton", uom: "KG", quantity: 15, unitCost: 450.00, received: 0 }
    ]
  },
  {
    id: "3",
    poNumber: "PO-2024-003",
    vendorId: "1",
    vendorName: "Fresh Produce Suppliers Ltd",
    poDate: "2024-01-17",
    totalAmount: 8750.00,
    status: "Approved",
    orgUnit: "Bakery Unit",
    items: [
      { id: "6", itemId: "6", itemName: "Carrots", uom: "KG", quantity: 20, unitCost: 40.00, received: 0 },
      { id: "7", itemId: "7", itemName: "Bell Peppers", uom: "KG", quantity: 15, unitCost: 120.00, received: 0 }
    ]
  }
]

const mockMRVs: MaterialReceiptVoucher[] = [
  {
    id: "1",
    mrvNumber: "MRV-2024-001",
    receiptDate: "2024-01-16",
    receivedOrgUnit: "Main Kitchen",
    receivingWarehouse: "Main Warehouse",
    vendorId: "1",
    vendorName: "Fresh Produce Suppliers Ltd",
    linkedPOs: ["PO-2024-001"],
    status: "Draft",
    remarks: "Partial delivery received",
    lineItems: [],
    otherExpenses: [],
    totalAmount: 2375.00
  }
]

export default function MaterialReceiptVoucherPage() {
  const [mrvs, setMRVs] = useState<MaterialReceiptVoucher[]>(mockMRVs)
  const [isCreating, setIsCreating] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")

  // Creation form states
  const [selectedVendor, setSelectedVendor] = useState("")
  const [selectedPO, setSelectedPO] = useState("")
  const [poSearchTerm, setPOSearchTerm] = useState("")
  const [lineItems, setLineItems] = useState<MRVLineItem[]>([])
  const [otherExpenses, setOtherExpenses] = useState<OtherExpense[]>([])
  const [selectedQuantities, setSelectedQuantities] = useState<Record<string, number>>({})

  // Form data
  const [formData, setFormData] = useState({
    receivedOrgUnit: "",
    receivingWarehouse: "",
    remarks: ""
  })

  const calculateVariance = (poQty: number, receivedQty: number) => {
    const variance = receivedQty - poQty
    const varianceType = variance > 0 ? 'over' : variance < 0 ? 'under' : 'exact'
    return { variance: Math.abs(variance), varianceType }
  }

  const calculateItemTotal = (receivedQty: number, unitCost: number, taxAmount: number, discountAmount: number) => {
    const baseAmount = receivedQty * unitCost
    return baseAmount + taxAmount - discountAmount
  }

  const filteredPOs = mockPurchaseOrders.filter(po => {
    const matchesVendor = !selectedVendor || po.vendorId === selectedVendor
    const matchesSearch = po.poNumber.toLowerCase().includes(poSearchTerm.toLowerCase()) ||
                         po.orgUnit.toLowerCase().includes(poSearchTerm.toLowerCase())
    return matchesVendor && matchesSearch && po.status === "Approved"
  })

  const selectedPOData = mockPurchaseOrders.find(po => po.id === selectedPO)

  const handleAddSingleItem = (poItem: any) => {
    const quantity = selectedQuantities[poItem.id] || 0
    if (quantity <= 0) {
      toast({
        title: "Invalid Quantity",
        description: "Please enter a valid quantity",
        variant: "destructive"
      })
      return
    }

    const { variance, varianceType } = calculateVariance(poItem.quantity, quantity)
    const taxAmount = (quantity * poItem.unitCost * 0.18) // 18% tax
    const totalCost = calculateItemTotal(quantity, poItem.unitCost, taxAmount, 0)

    const newLineItem: MRVLineItem = {
      id: Date.now().toString() + Math.random(),
      itemId: poItem.itemId,
      itemName: poItem.itemName,
      uom: poItem.uom,
      poQty: poItem.quantity,
      receivedQty: quantity,
      unitCost: poItem.unitCost,
      taxAmount: taxAmount,
      discountAmount: 0,
      totalCost: totalCost,
      batchNo: "",
      expiryDate: "",
      variance,
      varianceType,
      poNumber: selectedPOData?.poNumber || "",
      poLineItemId: poItem.id
    }

    setLineItems([...lineItems, newLineItem])
    setSelectedQuantities({ ...selectedQuantities, [poItem.id]: 0 })

    toast({
      title: "Item Added",
      description: `${poItem.itemName} added to MRV`
    })
  }

  const handleAddAllItems = () => {
    if (!selectedPOData) return

    const newLineItems = selectedPOData.items.map(poItem => {
      const { variance, varianceType } = calculateVariance(poItem.quantity, poItem.quantity)
      const taxAmount = (poItem.quantity * poItem.unitCost * 0.18)
      const totalCost = calculateItemTotal(poItem.quantity, poItem.unitCost, taxAmount, 0)

      return {
        id: Date.now().toString() + Math.random(),
        itemId: poItem.itemId,
        itemName: poItem.itemName,
        uom: poItem.uom,
        poQty: poItem.quantity,
        receivedQty: poItem.quantity,
        unitCost: poItem.unitCost,
        taxAmount: taxAmount,
        discountAmount: 0,
        totalCost: totalCost,
        batchNo: "",
        expiryDate: "",
        variance,
        varianceType,
        poNumber: selectedPOData.poNumber,
        poLineItemId: poItem.id
      }
    })

    setLineItems([...lineItems, ...newLineItems])
    toast({
      title: "All Items Added",
      description: `${newLineItems.length} items added from ${selectedPOData.poNumber}`
    })
  }

  const handleRemoveItem = (itemId: string) => {
    setLineItems(lineItems.filter(item => item.id !== itemId))
  }

  const handleItemFieldChange = (itemId: string, field: keyof MRVLineItem, value: any) => {
    const updatedLineItems = lineItems.map(item => {
      if (item.id === itemId) {
        const updatedItem = { ...item, [field]: value }
        
        if (field === 'receivedQty') {
          const { variance, varianceType } = calculateVariance(item.poQty, value)
          updatedItem.variance = variance
          updatedItem.varianceType = varianceType
        }
        
        if (['receivedQty', 'unitCost', 'taxAmount', 'discountAmount'].includes(field)) {
          updatedItem.totalCost = calculateItemTotal(
            updatedItem.receivedQty,
            updatedItem.unitCost,
            updatedItem.taxAmount,
            updatedItem.discountAmount
          )
        }
        
        return updatedItem
      }
      return item
    })
    setLineItems(updatedLineItems)
  }

  const handleAddOtherExpense = () => {
    const newExpense: OtherExpense = {
      id: Date.now().toString(),
      description: "",
      amount: 0,
      taxable: false,
      taxAmount: 0
    }
    setOtherExpenses([...otherExpenses, newExpense])
  }

  const handleOtherExpenseChange = (expenseId: string, field: keyof OtherExpense, value: any) => {
    const updatedExpenses = otherExpenses.map(expense => {
      if (expense.id === expenseId) {
        const updatedExpense = { ...expense, [field]: value }
        if (field === 'amount' || field === 'taxable') {
          updatedExpense.taxAmount = updatedExpense.taxable ? (updatedExpense.amount * 0.18) : 0
        }
        return updatedExpense
      }
      return expense
    })
    setOtherExpenses(updatedExpenses)
  }

  const handleRemoveOtherExpense = (expenseId: string) => {
    setOtherExpenses(otherExpenses.filter(expense => expense.id !== expenseId))
  }

  const handleSubmitMRV = (action: 'draft' | 'submit') => {
    if (!formData.receivedOrgUnit || !formData.receivingWarehouse || !selectedVendor || lineItems.length === 0) {
      toast({
        title: "Validation Error",
        description: "Please fill all required fields and add at least one line item",
        variant: "destructive"
      })
      return
    }

    const itemsTotal = lineItems.reduce((sum, item) => sum + item.totalCost, 0)
    const expensesTotal = otherExpenses.reduce((sum, expense) => sum + expense.amount + expense.taxAmount, 0)
    const totalAmount = itemsTotal + expensesTotal

    const linkedPOs = [...new Set(lineItems.map(item => item.poNumber))]
    const selectedVendorData = mockVendors.find(v => v.id === selectedVendor)

    const newMRV: MaterialReceiptVoucher = {
      id: Date.now().toString(),
      mrvNumber: `MRV-2024-${String(mrvs.length + 1).padStart(3, '0')}`,
      receiptDate: new Date().toISOString().split('T')[0],
      receivedOrgUnit: formData.receivedOrgUnit,
      receivingWarehouse: formData.receivingWarehouse,
      vendorId: selectedVendor,
      vendorName: selectedVendorData?.name || "",
      linkedPOs: linkedPOs,
      status: action === 'draft' ? 'Draft' : 'Received',
      remarks: formData.remarks,
      lineItems: lineItems,
      otherExpenses: otherExpenses,
      totalAmount: totalAmount
    }

    setMRVs([...mrvs, newMRV])
    
    // Reset form
    setIsCreating(false)
    setSelectedVendor("")
    setSelectedPO("")
    setLineItems([])
    setOtherExpenses([])
    setSelectedQuantities({})
    setFormData({
      receivedOrgUnit: "",
      receivingWarehouse: "",
      remarks: ""
    })

    toast({
      title: "Success",
      description: `Material Receipt Voucher ${action === 'draft' ? 'saved as draft' : 'submitted'} successfully`
    })
  }

  const filteredMRVs = mrvs.filter(mrv => {
    const matchesSearch = mrv.mrvNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         mrv.vendorName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         mrv.receivedOrgUnit.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || mrv.status.toLowerCase() === statusFilter.toLowerCase()
    return matchesSearch && matchesStatus
  })

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      "Draft": "outline",
      "Received": "default",
      "Cancelled": "destructive"
    }
    return <Badge variant={variants[status] || "outline"}>{status}</Badge>
  }

  const getVarianceBadge = (varianceType: string, variance: number) => {
    if (varianceType === 'exact') {
      return <Badge variant="default" className="bg-green-100 text-green-800">Exact</Badge>
    } else if (varianceType === 'over') {
      return <Badge variant="destructive">+{variance}</Badge>
    } else {
      return <Badge variant="secondary">-{variance}</Badge>
    }
  }

  const totalItemsAmount = lineItems.reduce((sum, item) => sum + item.totalCost, 0)
  const totalExpensesAmount = otherExpenses.reduce((sum, expense) => sum + expense.amount + expense.taxAmount, 0)
  const grandTotal = totalItemsAmount + totalExpensesAmount

  if (isCreating) {
    return (
      <div className="flex-1 space-y-4 p-4 pt-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="outline" onClick={() => setIsCreating(false)}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to MRVs
            </Button>
            <div>
              <h2 className="text-3xl font-bold tracking-tight">Create Material Receipt Voucher</h2>
              <p className="text-muted-foreground">
                Record receipt of materials from purchase orders
              </p>
            </div>
          </div>
          <div className="flex space-x-2">
            <Button variant="outline" onClick={() => handleSubmitMRV('draft')}>
              Save as Draft
            </Button>
            <Button onClick={() => handleSubmitMRV('submit')}>
              <Send className="mr-2 h-4 w-4" />
              Submit MRV
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-6 h-[calc(100vh-200px)]">
          {/* Left Panel - Selected Items & MRV Details */}
          <div className="space-y-4 overflow-y-auto">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Selected Items ({lineItems.length})</CardTitle>
                  {selectedVendor && (
                    <Badge variant="outline">
                      {mockVendors.find(v => v.id === selectedVendor)?.name}
                    </Badge>
                  )}
                </div>
                <CardDescription>
                  Total Amount: ₹{grandTotal.toFixed(2)}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {lineItems.length > 0 ? (
                  <div className="space-y-3">
                    {lineItems.map((item) => (
                      <Card key={item.id} className="p-4">
                        <div className="flex items-start justify-between mb-3">
                          <div>
                            <h4 className="font-medium">{item.itemName}</h4>
                            <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                              <Badge variant="outline" className="text-xs">{item.poNumber}</Badge>
                              <span>{item.uom}</span>
                              {getVarianceBadge(item.varianceType, item.variance)}
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveItem(item.id)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-3 text-sm">
                          <div>
                            <Label>PO Qty</Label>
                            <Input value={item.poQty} disabled className="h-8" />
                          </div>
                          <div>
                            <Label>Received Qty</Label>
                            <Input
                              type="number"
                              value={item.receivedQty}
                              onChange={(e) => handleItemFieldChange(item.id, 'receivedQty', parseFloat(e.target.value) || 0)}
                              className="h-8"
                            />
                          </div>
                          <div>
                            <Label>Unit Cost</Label>
                            <Input
                              type="number"
                              value={item.unitCost}
                              onChange={(e) => handleItemFieldChange(item.id, 'unitCost', parseFloat(e.target.value) || 0)}
                              className="h-8"
                            />
                          </div>
                          <div>
                            <Label>Tax Amount</Label>
                            <Input
                              type="number"
                              value={item.taxAmount}
                              onChange={(e) => handleItemFieldChange(item.id, 'taxAmount', parseFloat(e.target.value) || 0)}
                              className="h-8"
                            />
                          </div>
                          <div>
                            <Label>Discount</Label>
                            <Input
                              type="number"
                              value={item.discountAmount}
                              onChange={(e) => handleItemFieldChange(item.id, 'discountAmount', parseFloat(e.target.value) || 0)}
                              className="h-8"
                            />
                          </div>
                          <div>
                            <Label>Total Cost</Label>
                            <Input value={`₹${item.totalCost.toFixed(2)}`} disabled className="h-8 font-medium" />
                          </div>
                          <div>
                            <Label>Batch No</Label>
                            <Input
                              value={item.batchNo}
                              onChange={(e) => handleItemFieldChange(item.id, 'batchNo', e.target.value)}
                              className="h-8"
                              placeholder="Enter batch number"
                            />
                          </div>
                          <div>
                            <Label>Expiry Date</Label>
                            <Input
                              type="date"
                              value={item.expiryDate}
                              onChange={(e) => handleItemFieldChange(item.id, 'expiryDate', e.target.value)}
                              className="h-8"
                            />
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <ShoppingCart className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No items selected</p>
                    <p className="text-sm">Select a vendor and PO to add items</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Other Expenses */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Other Expenses</CardTitle>
                  <Button variant="outline" size="sm" onClick={handleAddOtherExpense}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Expense
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {otherExpenses.length > 0 ? (
                  <div className="space-y-3">
                    {otherExpenses.map((expense) => (
                      <Card key={expense.id} className="p-3">
                        <div className="flex items-start justify-between mb-3">
                          <div className="flex-1 space-y-2">
                            <Input
                              placeholder="Expense description"
                              value={expense.description}
                              onChange={(e) => handleOtherExpenseChange(expense.id, 'description', e.target.value)}
                            />
                            <div className="grid grid-cols-3 gap-2">
                              <Input
                                type="number"
                                placeholder="Amount"
                                value={expense.amount}
                                onChange={(e) => handleOtherExpenseChange(expense.id, 'amount', parseFloat(e.target.value) || 0)}
                              />
                              <div className="flex items-center space-x-2">
                                <input
                                  type="checkbox"
                                  checked={expense.taxable}
                                  onChange={(e) => handleOtherExpenseChange(expense.id, 'taxable', e.target.checked)}
                                />
                                <Label className="text-sm">Taxable</Label>
                              </div>
                              <Input
                                value={`₹${(expense.amount + expense.taxAmount).toFixed(2)}`}
                                disabled
                                className="font-medium"
                              />
                            </div>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemoveOtherExpense(expense.id)}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                      </Card>
                    ))}
                    <div className="text-right font-medium">
                      Total Expenses: ₹{totalExpensesAmount.toFixed(2)}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-4 text-muted-foreground">
                    <p>No additional expenses</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* MRV Details Form */}
            <Card>
              <CardHeader>
                <CardTitle>MRV Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Received Org Unit *</Label>
                    <Select value={formData.receivedOrgUnit} onValueChange={(value) => setFormData({...formData, receivedOrgUnit: value})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select organization unit" />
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
                  <div>
                    <Label>Receiving Warehouse *</Label>
                    <Select value={formData.receivingWarehouse} onValueChange={(value) => setFormData({...formData, receivingWarehouse: value})}>
                      <SelectTrigger>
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
                <div>
                  <Label>Remarks</Label>
                  <Textarea
                    placeholder="Enter any additional remarks"
                    value={formData.remarks}
                    onChange={(e) => setFormData({...formData, remarks: e.target.value})}
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Panel - Vendor & PO Selection */}
          <div className="space-y-4 overflow-y-auto">
            <Card>
              <CardHeader>
                <CardTitle>Vendor Selection</CardTitle>
                <CardDescription>Select vendor to filter purchase orders</CardDescription>
              </CardHeader>
              <CardContent>
                <Select value={selectedVendor} onValueChange={setSelectedVendor}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select vendor" />
                  </SelectTrigger>
                  <SelectContent>
                    {mockVendors.map((vendor) => (
                      <SelectItem key={vendor.id} value={vendor.id}>
                        {vendor.name} ({vendor.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Purchase Orders</CardTitle>
                <CardDescription>Select purchase order to receive items</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="relative">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search purchase orders..."
                      value={poSearchTerm}
                      onChange={(e) => setPOSearchTerm(e.target.value)}
                      className="pl-8"
                    />
                  </div>

                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {filteredPOs.map((po) => (
                      <Card
                        key={po.id}
                        className={`cursor-pointer transition-colors ${
                          selectedPO === po.id ? 'ring-2 ring-blue-500 bg-blue-50' : 'hover:bg-gray-50'
                        }`}
                        onClick={() => setSelectedPO(po.id)}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-center justify-between">
                            <div>
                              <h4 className="font-medium">{po.poNumber}</h4>
                              <p className="text-sm text-muted-foreground">{po.orgUnit}</p>
                            </div>
                            <div className="text-right">
                              <p className="font-medium">₹{po.totalAmount.toFixed(2)}</p>
                              <p className="text-sm text-muted-foreground">{po.poDate}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {selectedPOData && (
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>PO Items - {selectedPOData.poNumber}</CardTitle>
                    <Button variant="outline" size="sm" onClick={handleAddAllItems}>
                      <Plus className="h-4 w-4 mr-2" />
                      Add All Items
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {selectedPOData.items.map((item) => (
                      <Card key={item.id} className="p-3">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <h4 className="font-medium">{item.itemName}</h4>
                            <p className="text-sm text-muted-foreground">
                              {item.quantity} {item.uom} @ ₹{item.unitCost}
                            </p>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Input
                              type="number"
                              placeholder="Qty"
                              value={selectedQuantities[item.id] || ''}
                              onChange={(e) => setSelectedQuantities({
                                ...selectedQuantities,
                                [item.id]: parseFloat(e.target.value) || 0
                              })}
                              className="w-20 h-8"
                              max={item.quantity}
                            />
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleAddSingleItem(item)}
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </Card>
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
          <h2 className="text-3xl font-bold tracking-tight">Material Receipt Voucher</h2>
          <p className="text-muted-foreground">
            Record receipt of materials and manage inventory updates
          </p>
        </div>
        <Button onClick={() => setIsCreating(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Create MRV
        </Button>
      </div>

      <div className="flex items-center space-x-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search MRVs..."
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
            <SelectItem value="received">Received</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Material Receipt Vouchers</CardTitle>
          <CardDescription>
            Manage all material receipts and inventory updates
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>MRV Number</TableHead>
                <TableHead>Receipt Date</TableHead>
                <TableHead>Vendor</TableHead>
                <TableHead>Received By</TableHead>
                <TableHead>Warehouse</TableHead>
                <TableHead>Linked POs</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Total Amount</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredMRVs.map((mrv) => (
                <TableRow key={mrv.id}>
                  <TableCell className="font-medium">{mrv.mrvNumber}</TableCell>
                  <TableCell>{mrv.receiptDate}</TableCell>
                  <TableCell>{mrv.vendorName}</TableCell>
                  <TableCell>{mrv.receivedOrgUnit}</TableCell>
                  <TableCell>{mrv.receivingWarehouse}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {mrv.linkedPOs.map((po, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {po}
                        </Badge>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell>{getStatusBadge(mrv.status)}</TableCell>
                  <TableCell>₹{mrv.totalAmount.toFixed(2)}</TableCell>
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
