"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { ArrowLeft, ArrowRight, CheckCircle, Package, Plus, Minus, Search, Star, Send, Save } from "lucide-react"
import { toast } from "sonner"

interface ProductionRequest {
  id: string
  requestNumber: string
  finishedItemId: string
  finishedItemName: string
  finishedItemSKU: string
  requestedQty: number
  uom: string
  requiredDate: string
  priority: "High" | "Medium" | "Low"
  status: "Approved"
  requestingOrgUnit: string
  remarks?: string
  createdBy: string
  createdDate: string
}

interface RawMaterialRequirement {
  rawItemId: string
  rawItemName: string
  rawItemSKU: string
  totalRequiredQty: number
  uom: string
  sourceRequests: {
    requestId: string
    requestNumber: string
    finishedItem: string
    contributedQty: number
  }[]
}

interface IndentLineItem {
  id: string
  itemId: string
  itemName: string
  itemSKU: string
  quantity: number
  uom: string
  remarks: string
  sourceRequests: {
    requestId: string
    requestNumber: string
    finishedItem: string
    contributedQty: number
  }[]
}

const mockRawMaterials = [
  { id: "1", name: "Tomatoes", sku: "RAW001", uom: "KG" },
  { id: "2", name: "Onions", sku: "RAW002", uom: "KG" },
  { id: "3", name: "Rice", sku: "RAW003", uom: "KG" },
  { id: "4", name: "Chicken", sku: "RAW004", uom: "KG" },
  { id: "5", name: "Oil", sku: "RAW005", uom: "Litre" },
  { id: "6", name: "Salt", sku: "RAW006", uom: "KG" },
  { id: "7", name: "Spices Mix", sku: "RAW007", uom: "KG" },
]

const mockApprovedRequests: ProductionRequest[] = [
  {
    id: "1",
    requestNumber: "PR-2024-001",
    finishedItemId: "1",
    finishedItemName: "Sambar",
    finishedItemSKU: "FIN001",
    requestedQty: 50,
    uom: "Litre",
    requiredDate: "2024-01-15",
    priority: "High",
    status: "Approved",
    requestingOrgUnit: "Main Kitchen",
    remarks: "For lunch service",
    createdBy: "John Doe",
    createdDate: "2024-01-10",
  },
  {
    id: "2",
    requestNumber: "PR-2024-002",
    finishedItemId: "2",
    finishedItemName: "Chicken Biryani",
    finishedItemSKU: "FIN002",
    requestedQty: 100,
    uom: "Portion",
    requiredDate: "2024-01-16",
    priority: "Medium",
    status: "Approved",
    requestingOrgUnit: "Banquet Hall",
    remarks: "Wedding event",
    createdBy: "Jane Smith",
    createdDate: "2024-01-11",
  },
  {
    id: "3",
    requestNumber: "PR-2024-003",
    finishedItemId: "3",
    finishedItemName: "Masala Dosa",
    finishedItemSKU: "FIN003",
    requestedQty: 200,
    uom: "Piece",
    requiredDate: "2024-01-17",
    priority: "Low",
    status: "Approved",
    requestingOrgUnit: "Room Service",
    remarks: "Breakfast menu",
    createdBy: "Mike Johnson",
    createdDate: "2024-01-12",
  },
]

const mockOrgUnits = [
  { id: "1", name: "Central Kitchen", code: "CK001" },
  { id: "2", name: "Raw Store", code: "RS001" },
  { id: "3", name: "Dry Store", code: "DS001" },
]

const mockWarehouses = [
  { id: "1", name: "Main Warehouse", code: "WH001" },
  { id: "2", name: "Cold Storage", code: "WH002" },
  { id: "3", name: "Dry Storage", code: "WH003" },
]

export default function ConsolidateRequestsPage() {
  const [currentStep, setCurrentStep] = useState<"select" | "review" | "create">("select")
  const [selectedRequests, setSelectedRequests] = useState<string[]>([])
  const [rawMaterialRequirements, setRawMaterialRequirements] = useState<RawMaterialRequirement[]>([])
  const [indentLineItems, setIndentLineItems] = useState<IndentLineItem[]>([])

  const [favorites, setFavorites] = useState<string[]>(["1", "2", "3"]) // Mock favorite raw material IDs
  const [showFavorites, setShowFavorites] = useState(false)
  const [itemSearchTerm, setItemSearchTerm] = useState("")
  const [showIndividualDialog, setShowIndividualDialog] = useState(false)
  const [individualItem, setIndividualItem] = useState({
    itemId: "",
    quantity: 1,
    remarks: "",
  })

  // Indent form data
  const [indentData, setIndentData] = useState({
    organizationUnit: "",
    warehouse: "",
    priority: "Medium" as const,
    remarks: "",
  })

  const handleRequestSelection = (requestId: string) => {
    setSelectedRequests((prev) =>
      prev.includes(requestId) ? prev.filter((id) => id !== requestId) : [...prev, requestId],
    )
  }

  const explodeRequests = () => {
    if (selectedRequests.length === 0) {
      toast.error("Please select at least one production request")
      return
    }

    // Mock explosion logic - in real app, this would call blueprint explosion API
    const mockRequirements: RawMaterialRequirement[] = [
      {
        rawItemId: "1",
        rawItemName: "Tomatoes",
        rawItemSKU: "RAW001",
        totalRequiredQty: 25.5,
        uom: "KG",
        sourceRequests: [
          { requestId: "1", requestNumber: "PR-2024-001", finishedItem: "Sambar", contributedQty: 15.0 },
          { requestId: "2", requestNumber: "PR-2024-002", finishedItem: "Chicken Biryani", contributedQty: 10.5 },
        ],
      },
      {
        rawItemId: "2",
        rawItemName: "Onions",
        rawItemSKU: "RAW002",
        totalRequiredQty: 18.0,
        uom: "KG",
        sourceRequests: [
          { requestId: "1", requestNumber: "PR-2024-001", finishedItem: "Sambar", contributedQty: 8.0 },
          { requestId: "2", requestNumber: "PR-2024-002", finishedItem: "Chicken Biryani", contributedQty: 10.0 },
        ],
      },
      {
        rawItemId: "3",
        rawItemName: "Rice",
        rawItemSKU: "RAW003",
        totalRequiredQty: 45.0,
        uom: "KG",
        sourceRequests: [
          { requestId: "2", requestNumber: "PR-2024-002", finishedItem: "Chicken Biryani", contributedQty: 30.0 },
          { requestId: "3", requestNumber: "PR-2024-003", finishedItem: "Masala Dosa", contributedQty: 15.0 },
        ],
      },
    ]

    setRawMaterialRequirements(mockRequirements)
    setCurrentStep("review")
    toast.success(`Exploded ${selectedRequests.length} production requests into raw material requirements`)
  }

  const createIndent = () => {
    const lineItems: IndentLineItem[] = rawMaterialRequirements.map((requirement, index) => ({
      id: `line-${index + 1}`,
      itemId: requirement.rawItemId,
      itemName: requirement.rawItemName,
      itemSKU: requirement.rawItemSKU,
      quantity: requirement.totalRequiredQty,
      uom: requirement.uom,
      remarks: "",
      sourceRequests: requirement.sourceRequests,
    }))

    setIndentLineItems(lineItems)
    setCurrentStep("create")
    toast.success("Raw material requirements converted to indent line items")
  }

  const handleUpdateQuantity = (itemId: string, quantity: number) => {
    setIndentLineItems(
      indentLineItems.map((item) => (item.id === itemId ? { ...item, quantity: Math.max(0, quantity) } : item)),
    )
  }

  const handleUpdateRemarks = (itemId: string, remarks: string) => {
    setIndentLineItems(indentLineItems.map((item) => (item.id === itemId ? { ...item, remarks } : item)))
  }

  const handleRemoveItem = (itemId: string) => {
    setIndentLineItems(indentLineItems.filter((item) => item.id !== itemId))
  }

  const toggleFavorite = (itemId: string) => {
    setFavorites((prev) => (prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]))
    toast.success(favorites.includes(itemId) ? "Removed from favorites" : "Added to favorites")
  }

  const handleAddIndividualItem = () => {
    if (!individualItem.itemId) {
      toast.error("Please select an item")
      return
    }

    const selectedRawItem = mockRawMaterials.find((item) => item.id === individualItem.itemId)
    if (!selectedRawItem) return

    const newLineItem: IndentLineItem = {
      id: `individual-${Date.now()}`,
      itemId: selectedRawItem.id,
      itemName: selectedRawItem.name,
      itemSKU: selectedRawItem.sku,
      quantity: individualItem.quantity,
      uom: selectedRawItem.uom,
      remarks: individualItem.remarks,
      sourceRequests: [], // Individual items don't have source requests
    }

    setIndentLineItems([...indentLineItems, newLineItem])
    toast.success(`Added ${selectedRawItem.name} to indent`)

    // Reset form
    setIndividualItem({
      itemId: "",
      quantity: 1,
      remarks: "",
    })
    setShowIndividualDialog(false)
  }

  const handleSubmitIndent = (action: "draft" | "approval" | "issue") => {
    if (!indentData.organizationUnit || !indentData.warehouse || indentLineItems.length === 0) {
      toast.error("Please fill all required fields and add at least one item")
      return
    }

    const actionText =
      action === "draft" ? "saved as draft" : action === "approval" ? "submitted for approval" : "issued directly"
    toast.success(`Indent ${actionText} successfully`)

    // Reset and go back to select step
    setCurrentStep("select")
    setSelectedRequests([])
    setRawMaterialRequirements([])
    setIndentLineItems([])
    setIndentData({
      organizationUnit: "",
      warehouse: "",
      priority: "Medium",
      remarks: "",
    })
  }

  const filteredRawMaterials = mockRawMaterials.filter(
    (item) =>
      item.name.toLowerCase().includes(itemSearchTerm.toLowerCase()) ||
      item.sku.toLowerCase().includes(itemSearchTerm.toLowerCase()),
  )

  const favoriteItems = mockRawMaterials.filter((item) => favorites.includes(item.id))
  const displayItems = showFavorites ? favoriteItems : filteredRawMaterials

  const getStepStatus = (step: string) => {
    if (currentStep === step) return "current"
    if (
      (step === "review" && (currentStep === "review" || currentStep === "create")) ||
      (step === "create" && currentStep === "create")
    ) {
      return "completed"
    }
    return "upcoming"
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Consolidate Production Requests & Create Indent</h1>
          <p className="text-muted-foreground">
            Select production requests, explode to raw materials, and create indent
          </p>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="flex items-center space-x-4">
        <div
          className={`flex items-center space-x-2 ${getStepStatus("select") === "current" ? "text-blue-600" : getStepStatus("select") === "completed" ? "text-green-600" : "text-gray-400"}`}
        >
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center ${getStepStatus("select") === "current" ? "bg-blue-100 border-2 border-blue-600" : getStepStatus("select") === "completed" ? "bg-green-100" : "bg-gray-100"}`}
          >
            {getStepStatus("select") === "completed" ? <CheckCircle className="h-5 w-5" /> : "1"}
          </div>
          <span className="font-medium">Select Requests</span>
        </div>
        <ArrowRight className="h-4 w-4 text-gray-400" />
        <div
          className={`flex items-center space-x-2 ${getStepStatus("review") === "current" ? "text-blue-600" : getStepStatus("review") === "completed" ? "text-green-600" : "text-gray-400"}`}
        >
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center ${getStepStatus("review") === "current" ? "bg-blue-100 border-2 border-blue-600" : getStepStatus("review") === "completed" ? "bg-green-100" : "bg-gray-100"}`}
          >
            {getStepStatus("review") === "completed" ? <CheckCircle className="h-5 w-5" /> : "2"}
          </div>
          <span className="font-medium">Review Requirements</span>
        </div>
        <ArrowRight className="h-4 w-4 text-gray-400" />
        <div
          className={`flex items-center space-x-2 ${getStepStatus("create") === "current" ? "text-blue-600" : "text-gray-400"}`}
        >
          <div
            className={`w-8 h-8 rounded-full flex items-center justify-center ${getStepStatus("create") === "current" ? "bg-blue-100 border-2 border-blue-600" : "bg-gray-100"}`}
          >
            3
          </div>
          <span className="font-medium">Create Indent</span>
        </div>
      </div>

      {/* Step 1: Select Production Requests */}
      {currentStep === "select" && (
        <div className="space-y-6">
          {/* Selection Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Select Production Requests</CardTitle>
              <CardDescription>Choose requests to consolidate raw material requirements</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {mockApprovedRequests.map((request) => (
                  <div
                    key={request.id}
                    className={`border rounded-lg p-3 cursor-pointer ${
                      selectedRequests.includes(request.id) ? "bg-muted/50" : "hover:bg-muted/20"
                    }`}
                    onClick={() => handleRequestSelection(request.id)}
                  >
                    <div className="font-medium">{request.requestNumber}</div>
                    <div className="text-sm text-muted-foreground">
                      {request.finishedItemName} - {request.requestedQty} {request.uom}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {request.requestingOrgUnit} • {request.requiredDate}
                    </div>
                    {request.remarks && (
                      <div className="text-xs text-muted-foreground mt-1">Remarks: {request.remarks}</div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Navigation */}
          <div className="flex justify-end">
            <Button onClick={explodeRequests} disabled={selectedRequests.length === 0}>
              <ArrowRight className="h-4 w-4 mr-2" />
              Explode Selected ({selectedRequests.length})
            </Button>
          </div>
        </div>
      )}

      {/* Step 2: Review Raw Material Requirements */}
      {currentStep === "review" && (
        <div className="space-y-6">
          {/* Navigation */}
          <div className="flex items-center justify-between">
            <Button variant="outline" onClick={() => setCurrentStep("select")}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Selection
            </Button>
            <Button onClick={createIndent}>
              <Send className="h-4 w-4 mr-2" />
              Create Indent
            </Button>
          </div>

          {/* Raw Material Requirements Table */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Raw Material Requirements</CardTitle>
              <CardDescription>Consolidated raw materials needed for selected production requests</CardDescription>
            </CardHeader>
            <CardContent>
              {rawMaterialRequirements.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">No raw material requirements found</div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Raw Material
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Total Required Qty
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Source Production Requests
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {rawMaterialRequirements.map((requirement) => (
                        <tr key={requirement.rawItemId}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="ml-4">
                                <div className="text-sm font-medium text-gray-900">{requirement.rawItemName}</div>
                                <div className="text-sm text-gray-500">{requirement.rawItemSKU}</div>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-900">
                              {requirement.totalRequiredQty.toFixed(2)} {requirement.uom}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="text-sm text-gray-500">
                              {requirement.sourceRequests.map((source, index) => (
                                <div key={index}>
                                  {source.requestNumber} ({source.finishedItem}: {source.contributedQty.toFixed(2)}{" "}
                                  {requirement.uom})
                                </div>
                              ))}
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Step 3: Create Indent */}
      {currentStep === "create" && (
        <div className="space-y-6">
          {/* Navigation */}
          <div className="flex items-center justify-between">
            <Button variant="outline" onClick={() => setCurrentStep("review")}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Review
            </Button>
            <div className="flex space-x-2">
              <Button variant="outline" onClick={() => handleSubmitIndent("draft")}>
                <Save className="h-4 w-4 mr-2" />
                Save as Draft
              </Button>
              <Button variant="outline" onClick={() => handleSubmitIndent("approval")}>
                <Send className="h-4 w-4 mr-2" />
                Submit for Approval
              </Button>
              <Button onClick={() => handleSubmitIndent("issue")}>Issue Directly</Button>
            </div>
          </div>

          {/* Indent Details Form */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Indent Details</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label>Indent Number</Label>
                  <Input value="IND-2024-001" disabled />
                </div>
                <div className="space-y-2">
                  <Label>Indent Date</Label>
                  <Input value={new Date().toISOString().split("T")[0]} disabled />
                </div>
                <div className="space-y-2">
                  <Label>Priority</Label>
                  <Select
                    value={indentData.priority}
                    onValueChange={(value: any) => setIndentData({ ...indentData, priority: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="High">High</SelectItem>
                      <SelectItem value="Medium">Medium</SelectItem>
                      <SelectItem value="Low">Low</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Status</Label>
                  <div className="h-10 px-3 py-2 bg-muted rounded-md text-sm flex items-center">Draft</div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div className="space-y-2">
                  <Label>Organization Unit *</Label>
                  <Select
                    value={indentData.organizationUnit}
                    onValueChange={(value) => setIndentData({ ...indentData, organizationUnit: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select organization unit" />
                    </SelectTrigger>
                    <SelectContent>
                      {mockOrgUnits.map((unit) => (
                        <SelectItem key={unit.id} value={unit.name}>
                          {unit.name} ({unit.code})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Warehouse *</Label>
                  <Select
                    value={indentData.warehouse}
                    onValueChange={(value) => setIndentData({ ...indentData, warehouse: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select warehouse" />
                    </SelectTrigger>
                    <SelectContent>
                      {mockWarehouses.map((warehouse) => (
                        <SelectItem key={warehouse.id} value={warehouse.name}>
                          {warehouse.name} ({warehouse.code})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2 mt-4">
                <Label>General Remarks</Label>
                <Textarea
                  placeholder="Enter any additional remarks for this indent"
                  value={indentData.remarks}
                  onChange={(e) => setIndentData({ ...indentData, remarks: e.target.value })}
                />
              </div>
            </CardContent>
          </Card>

          {/* Dual Panel Layout for Item Management */}
          <div className="grid grid-cols-2 gap-4 h-[600px]">
            {/* Left Panel - Indent Line Items */}
            <Card className="flex flex-col">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center">
                    <Package className="mr-2 h-5 w-5" />
                    Indent Items ({indentLineItems.length})
                  </CardTitle>
                  <div className="text-sm text-muted-foreground">
                    Total Qty: {indentLineItems.reduce((sum, item) => sum + item.quantity, 0).toFixed(2)}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="flex-1 overflow-auto">
                {indentLineItems.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                    <Package className="h-12 w-12 mb-4" />
                    <p className="text-lg font-medium">No items added yet</p>
                    <p className="text-sm">Add items from the right panel or use individual item creation</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {indentLineItems.map((item) => (
                      <div key={item.id} className="border rounded-lg p-4">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="flex items-center space-x-4">
                              <div className="flex-1">
                                <h4 className="font-medium">{item.itemName}</h4>
                                <p className="text-sm text-muted-foreground">{item.itemSKU}</p>
                              </div>
                              <div className="flex items-center space-x-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                                >
                                  <Minus className="h-4 w-4" />
                                </Button>
                                <Input
                                  type="number"
                                  value={item.quantity}
                                  onChange={(e) =>
                                    handleUpdateQuantity(item.id, Number.parseFloat(e.target.value) || 0)
                                  }
                                  className="w-20 text-center"
                                  min="0"
                                  step="0.01"
                                />
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                                >
                                  <Plus className="h-4 w-4" />
                                </Button>
                                <span className="text-sm text-muted-foreground min-w-[40px]">{item.uom}</span>
                              </div>
                              <Button variant="outline" size="sm" onClick={() => handleRemoveItem(item.id)}>
                                Remove
                              </Button>
                            </div>

                            {/* Source Requests */}
                            {item.sourceRequests.length > 0 && (
                              <div className="mt-3">
                                <Label className="text-xs text-muted-foreground">Source Production Requests:</Label>
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {item.sourceRequests.map((source, index) => (
                                    <Badge key={index} variant="outline" className="text-xs">
                                      {source.requestNumber} ({source.contributedQty.toFixed(2)} {item.uom})
                                    </Badge>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Remarks */}
                            <div className="mt-3">
                              <Label className="text-xs text-muted-foreground">Remarks:</Label>
                              <Input
                                placeholder="Add remarks for this item..."
                                value={item.remarks}
                                onChange={(e) => handleUpdateRemarks(item.id, e.target.value)}
                                className="mt-1"
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Right Panel - Add Individual Items */}
            <Card className="flex flex-col">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center">
                    <Package className="mr-2 h-5 w-5" />
                    Add Raw Materials
                  </CardTitle>
                  <div className="flex space-x-2">
                    <Button variant="outline" size="sm" onClick={() => setShowIndividualDialog(true)}>
                      <Plus className="h-4 w-4 mr-1" />
                      Add Individual
                    </Button>
                    <Button
                      variant={showFavorites ? "default" : "outline"}
                      size="sm"
                      onClick={() => setShowFavorites(!showFavorites)}
                    >
                      <Star className={`h-4 w-4 mr-1 ${showFavorites ? "fill-current" : ""}`} />
                      Favorites ({favorites.length})
                    </Button>
                  </div>
                </div>
                {!showFavorites && (
                  <div className="relative">
                    <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search raw materials..."
                      value={itemSearchTerm}
                      onChange={(e) => setItemSearchTerm(e.target.value)}
                      className="pl-8"
                    />
                  </div>
                )}
              </CardHeader>
              <CardContent className="flex-1 overflow-auto">
                {displayItems.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    {showFavorites ? "No favorite items found" : "No raw materials found"}
                  </div>
                ) : (
                  <div className="space-y-2">
                    {displayItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50"
                      >
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <h4 className="font-medium">{item.name}</h4>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => toggleFavorite(item.id)}
                              className="h-6 w-6 p-0"
                            >
                              <Star
                                className={`h-3 w-3 ${favorites.includes(item.id) ? "fill-current text-yellow-500" : ""}`}
                              />
                            </Button>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            SKU: {item.sku} | UOM: {item.uom}
                          </p>
                        </div>
                        <Button
                          size="sm"
                          onClick={() => {
                            setIndividualItem({
                              itemId: item.id,
                              quantity: 1,
                              remarks: "",
                            })
                            setShowIndividualDialog(true)
                          }}
                        >
                          <Plus className="h-4 w-4 mr-1" />
                          Add
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Individual Item Dialog */}
          <Dialog open={showIndividualDialog} onOpenChange={setShowIndividualDialog}>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Add Individual Raw Material</DialogTitle>
                <DialogDescription>Add a single raw material item to your indent</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Raw Material *</Label>
                  <Select
                    value={individualItem.itemId}
                    onValueChange={(value) => setIndividualItem({ ...individualItem, itemId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select raw material" />
                    </SelectTrigger>
                    <SelectContent>
                      {mockRawMaterials.map((item) => (
                        <SelectItem key={item.id} value={item.id}>
                          {item.name} ({item.sku})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Quantity *</Label>
                  <Input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={individualItem.quantity}
                    onChange={(e) =>
                      setIndividualItem({ ...individualItem, quantity: Number.parseFloat(e.target.value) || 1 })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Remarks</Label>
                  <Textarea
                    placeholder="Enter any specific remarks for this item"
                    value={individualItem.remarks}
                    onChange={(e) => setIndividualItem({ ...individualItem, remarks: e.target.value })}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowIndividualDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAddIndividualItem}>Add Item</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      )}
    </div>
  )
}
