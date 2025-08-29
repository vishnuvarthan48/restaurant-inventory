"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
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
import { Plus, Search, Trash2, Package, ChefHat, ArrowLeft, Send, Save, Calendar, User, Star } from "lucide-react"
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
  status: "Draft" | "Submitted" | "Approved" | "In Production" | "Completed"
  requestingOrgUnit: string
  remarks?: string
  createdBy: string
  createdDate: string
  productionStages?: ProductionStage[]
  overallReadiness: number
  canStartProduction: boolean
}

interface ProductionRequestLineItem {
  id: string
  finishedItemId: string
  finishedItemName: string
  finishedItemSKU: string
  requestedQty: number
  uom: string
  requiredDate: string
  priority: "High" | "Medium" | "Low"
  remarks?: string
}

interface ProductionProfile {
  id: string
  name: string
  type: "Production"
  orgUnitId: string
  orgUnitName: string
  isActive: boolean
  items: {
    itemId: string
    itemName: string
    itemSKU: string
    uom: string
    monday: number
    tuesday: number
    wednesday: number
    thursday: number
    friday: number
    saturday: number
    sunday: number
    remarks?: string
  }[]
}

interface SemiFinishedItem {
  id: string
  name: string
  sku: string
  itemType: "SemiFinished"
  requiredQty: number
  uom: string
  producingOrgUnit: string
  readinessStatus: "Not Started" | "In Progress" | "Ready" | "Dispatched"
  dependentOnItems: string[]
}

interface ProductionStage {
  stageId: string
  itemId: string
  itemName: string
  itemType: "Raw" | "SemiFinished" | "Finished"
  requiredQty: number
  uom: string
  producingOrgUnit: string
  readinessPercentage: number
  status: "Pending" | "In Progress" | "Ready" | "Completed"
  dependencies: string[]
}

const mockProfiles: ProductionProfile[] = [
  {
    id: "1",
    name: "Main Kitchen Daily Production",
    type: "Production",
    orgUnitId: "1",
    orgUnitName: "Main Kitchen",
    isActive: true,
    items: [
      {
        itemId: "1",
        itemName: "Sambar",
        itemSKU: "FIN001",
        uom: "Litre",
        monday: 50,
        tuesday: 45,
        wednesday: 55,
        thursday: 60,
        friday: 70,
        saturday: 80,
        sunday: 40,
        remarks: "Standard daily production",
      },
      {
        itemId: "2",
        itemName: "Chicken Biryani",
        itemSKU: "FIN002",
        uom: "Portion",
        monday: 100,
        tuesday: 90,
        wednesday: 110,
        thursday: 120,
        friday: 150,
        saturday: 180,
        sunday: 80,
      },
    ],
  },
  {
    id: "2",
    name: "Banquet Hall Events",
    type: "Production",
    orgUnitId: "4",
    orgUnitName: "Banquet Hall",
    isActive: true,
    items: [
      {
        itemId: "2",
        itemName: "Chicken Biryani",
        itemSKU: "FIN002",
        uom: "Portion",
        monday: 200,
        tuesday: 150,
        wednesday: 180,
        thursday: 220,
        friday: 300,
        saturday: 400,
        sunday: 250,
        remarks: "Event-based production",
      },
    ],
  },
]

const mockOrgUnits = [
  { id: "1", name: "Main Kitchen", code: "MK001" },
  { id: "2", name: "Pastry Section", code: "PS002" },
  { id: "3", name: "Bar & Beverages", code: "BB003" },
  { id: "4", name: "Banquet Hall", code: "BH004" },
  { id: "5", name: "Room Service", code: "RS005" },
]

const mockFinishedItems = [
  { id: "1", name: "Sambar", sku: "FIN001", uom: "Litre", blueprintVersion: "v1.2" },
  { id: "2", name: "Chicken Biryani", sku: "FIN002", uom: "Portion", blueprintVersion: "v2.1" },
  { id: "3", name: "Masala Dosa", sku: "FIN003", uom: "Piece", blueprintVersion: "v1.0" },
  { id: "4", name: "Butter Chicken", sku: "FIN004", uom: "Portion", blueprintVersion: "v1.5" },
  { id: "5", name: "Paneer Tikka", sku: "FIN005", uom: "Portion", blueprintVersion: "v1.1" },
]

const mockProductionStages: ProductionStage[] = [
  {
    stageId: "1",
    itemId: "batter-001",
    itemName: "Idly Batter",
    itemType: "SemiFinished",
    requiredQty: 10,
    uom: "KG",
    producingOrgUnit: "Central Kitchen",
    readinessPercentage: 75,
    status: "In Progress",
    dependencies: ["rice-001", "dal-001"],
  },
  {
    stageId: "2",
    itemId: "idly-001",
    itemName: "Idly",
    itemType: "Finished",
    requiredQty: 100,
    uom: "Nos",
    producingOrgUnit: "Restaurant Kitchen",
    readinessPercentage: 0,
    status: "Pending",
    dependencies: ["batter-001"],
  },
]

const mockProductionRequests: ProductionRequest[] = [
  {
    id: "1",
    requestNumber: "PR-2024-001",
    finishedItemId: "1",
    finishedItemName: "Idly",
    finishedItemSKU: "FIN001",
    requestedQty: 100,
    uom: "Nos",
    requiredDate: "2024-01-15",
    priority: "High",
    status: "Approved",
    requestingOrgUnit: "Main Restaurant",
    remarks: "Multi-stage production item",
    createdBy: "John Doe",
    createdDate: "2024-01-10",
    productionStages: mockProductionStages,
    overallReadiness: 37.5, // Average of stage readiness
    canStartProduction: false,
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
    status: "Submitted",
    requestingOrgUnit: "Banquet Hall",
    remarks: "Wedding event",
    createdBy: "Jane Smith",
    createdDate: "2024-01-11",
  },
]

const ReadinessIndicator = ({ readiness, canStart }: { readiness: number; canStart: boolean }) => {
  const getReadinessColor = (percentage: number) => {
    if (percentage >= 100) return "bg-green-500"
    if (percentage >= 75) return "bg-yellow-500"
    if (percentage >= 50) return "bg-orange-500"
    return "bg-red-500"
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span>Production Readiness</span>
        <span className="font-medium">{readiness.toFixed(1)}%</span>
      </div>
      <div className="w-full bg-gray-200 rounded-full h-2">
        <div
          className={`h-2 rounded-full transition-all duration-300 ${getReadinessColor(readiness)}`}
          style={{ width: `${readiness}%` }}
        />
      </div>
      <div className="flex items-center justify-between">
        <Badge variant={canStart ? "default" : "secondary"} className="text-xs">
          {canStart ? "Ready to Start" : "Dependencies Pending"}
        </Badge>
      </div>
    </div>
  )
}

const ProductionStagesView = ({ stages }: { stages: ProductionStage[] }) => {
  return (
    <div className="space-y-3">
      <Label className="text-sm font-medium">Production Stages</Label>
      {stages.map((stage, index) => (
        <div key={stage.stageId} className="border rounded-lg p-3 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Badge variant="outline" className="text-xs">
                Stage {index + 1}
              </Badge>
              <span className="font-medium text-sm">{stage.itemName}</span>
              <Badge variant={stage.itemType === "SemiFinished" ? "secondary" : "default"} className="text-xs">
                {stage.itemType}
              </Badge>
            </div>
            <Badge
              variant={
                stage.status === "Completed"
                  ? "default"
                  : stage.status === "In Progress"
                    ? "secondary"
                    : stage.status === "Ready"
                      ? "default"
                      : "outline"
              }
              className="text-xs"
            >
              {stage.status}
            </Badge>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">Quantity: </span>
              <span className="font-medium">
                {stage.requiredQty} {stage.uom}
              </span>
            </div>
            <div>
              <span className="text-muted-foreground">Producing Unit: </span>
              <span className="font-medium">{stage.producingOrgUnit}</span>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span>Stage Readiness</span>
              <span>{stage.readinessPercentage}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-1.5">
              <div
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  stage.readinessPercentage >= 100
                    ? "bg-green-500"
                    : stage.readinessPercentage >= 75
                      ? "bg-yellow-500"
                      : stage.readinessPercentage >= 50
                        ? "bg-orange-500"
                        : "bg-red-500"
                }`}
                style={{ width: `${stage.readinessPercentage}%` }}
              />
            </div>
          </div>

          {stage.dependencies.length > 0 && (
            <div className="text-xs text-muted-foreground">
              <span>Dependencies: </span>
              {stage.dependencies.join(", ")}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export default function ProductionRequestsPage() {
  const [currentView, setCurrentView] = useState<"list" | "create">("list")
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("All")
  const [priorityFilter, setPriorityFilter] = useState("All")
  const [selectedProfile, setSelectedProfile] = useState<string>("")
  const [showProfiles, setShowProfiles] = useState(false)

  const [formData, setFormData] = useState({
    requestingOrgUnit: "",
    requiredDate: "",
    priority: "Medium" as const,
    remarks: "",
  })

  const [lineItems, setLineItems] = useState<ProductionRequestLineItem[]>([])
  const [itemSearchTerm, setItemSearchTerm] = useState("")

  const [showIndividualDialog, setShowIndividualDialog] = useState(false)
  const [individualItem, setIndividualItem] = useState({
    finishedItemId: "",
    requestedQty: 1,
    requiredDate: "",
    priority: "Medium" as const,
    remarks: "",
  })

  const getCurrentDay = () => {
    const days = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]
    return days[new Date().getDay()]
  }

  const getAvailableProfiles = () => {
    if (!formData.requestingOrgUnit) return []
    return mockProfiles.filter(
      (profile) =>
        profile.isActive &&
        profile.type === "Production" &&
        mockOrgUnits.find((unit) => unit.name === formData.requestingOrgUnit),
    )
  }

  const getProfileItems = () => {
    if (!selectedProfile) return []
    const profile = mockProfiles.find((p) => p.id === selectedProfile)
    if (!profile) return []

    const currentDay = getCurrentDay() as keyof (typeof profile.items)[0]
    return profile.items.map((item) => ({
      ...item,
      todayQuantity: item[currentDay] as number,
    }))
  }

  const handleAddItem = (item: (typeof mockFinishedItems)[0]) => {
    if (!formData.requestingOrgUnit) {
      toast.error("Please select requesting organization unit first")
      return
    }

    const existingItemIndex = lineItems.findIndex((li) => li.finishedItemId === item.id)

    if (existingItemIndex >= 0) {
      const updatedItems = [...lineItems]
      updatedItems[existingItemIndex].requestedQty += 1
      setLineItems(updatedItems)
      toast.success(`Updated ${item.name} quantity`)
    } else {
      const newLineItem: ProductionRequestLineItem = {
        id: Date.now().toString() + Math.random(),
        finishedItemId: item.id,
        finishedItemName: item.name,
        finishedItemSKU: item.sku,
        requestedQty: 1,
        uom: item.uom,
        requiredDate: formData.requiredDate || new Date().toISOString().split("T")[0],
        priority: formData.priority,
      }

      setLineItems([...lineItems, newLineItem])
      toast.success(`Added ${item.name} to production request`)
    }
  }

  const handleAddProfileItem = (profileItem: any) => {
    if (!formData.requestingOrgUnit) {
      toast.error("Please select requesting organization unit first")
      return
    }

    const existingItemIndex = lineItems.findIndex((li) => li.finishedItemId === profileItem.itemId)

    if (existingItemIndex >= 0) {
      const updatedItems = [...lineItems]
      updatedItems[existingItemIndex].requestedQty += profileItem.todayQuantity
      setLineItems(updatedItems)
      toast.success(`Updated ${profileItem.itemName} quantity`)
    } else {
      const newLineItem: ProductionRequestLineItem = {
        id: Date.now().toString() + Math.random(),
        finishedItemId: profileItem.itemId,
        finishedItemName: profileItem.itemName,
        finishedItemSKU: profileItem.itemSKU,
        requestedQty: profileItem.todayQuantity,
        uom: profileItem.uom,
        requiredDate: formData.requiredDate || new Date().toISOString().split("T")[0],
        priority: formData.priority,
        remarks: profileItem.remarks,
      }

      setLineItems([...lineItems, newLineItem])
      toast.success(`Added ${profileItem.itemName} from profile`)
    }
  }

  const handleUpdateQuantity = (itemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      handleRemoveItem(itemId)
      return
    }

    setLineItems(lineItems.map((item) => (item.id === itemId ? { ...item, requestedQty: newQuantity } : item)))
  }

  const handleRemoveItem = (itemId: string) => {
    setLineItems(lineItems.filter((item) => item.id !== itemId))
    toast.success("Item removed from production request")
  }

  const handleSubmitRequest = (action: "draft" | "submit") => {
    if (!formData.requestingOrgUnit || !formData.requiredDate || lineItems.length === 0) {
      toast.error("Please fill all required fields and add at least one item")
      return
    }

    toast.success(`Production request ${action === "draft" ? "saved as draft" : "submitted"} successfully`)

    setFormData({
      requestingOrgUnit: "",
      requiredDate: "",
      priority: "Medium",
      remarks: "",
    })
    setLineItems([])
    setSelectedProfile("")
    setCurrentView("list")
  }

  const handleAddIndividualItem = () => {
    if (!formData.requestingOrgUnit) {
      toast.error("Please select requesting organization unit first")
      return
    }

    if (!individualItem.finishedItemId || !individualItem.requiredDate) {
      toast.error("Please fill all required fields")
      return
    }

    const selectedItem = mockFinishedItems.find((item) => item.id === individualItem.finishedItemId)
    if (!selectedItem) return

    const newLineItem: ProductionRequestLineItem = {
      id: Date.now().toString() + Math.random(),
      finishedItemId: selectedItem.id,
      finishedItemName: selectedItem.name,
      finishedItemSKU: selectedItem.sku,
      requestedQty: individualItem.requestedQty,
      uom: selectedItem.uom,
      requiredDate: individualItem.requiredDate,
      priority: individualItem.priority,
      remarks: individualItem.remarks,
    }

    setLineItems([...lineItems, newLineItem])
    toast.success(`Added ${selectedItem.name} to production request`)

    setIndividualItem({
      finishedItemId: "",
      requestedQty: 1,
      requiredDate: "",
      priority: "Medium",
      remarks: "",
    })
    setShowIndividualDialog(false)
  }

  const handleAddAllProfileItems = () => {
    if (!formData.requestingOrgUnit) {
      toast.error("Please select requesting organization unit first")
      return
    }

    const profileItems = getProfileItems()
    if (profileItems.length === 0) {
      toast.error("No items found in selected profile")
      return
    }

    let addedCount = 0
    let updatedCount = 0

    profileItems.forEach((profileItem) => {
      const existingItemIndex = lineItems.findIndex((li) => li.finishedItemId === profileItem.itemId)

      if (existingItemIndex >= 0) {
        const updatedItems = [...lineItems]
        updatedItems[existingItemIndex].requestedQty += profileItem.todayQuantity
        setLineItems(updatedItems)
        updatedCount++
      } else {
        const newLineItem: ProductionRequestLineItem = {
          id: Date.now().toString() + Math.random(),
          finishedItemId: profileItem.itemId,
          finishedItemName: profileItem.itemName,
          finishedItemSKU: profileItem.itemSKU,
          requestedQty: profileItem.todayQuantity,
          uom: profileItem.uom,
          requiredDate: formData.requiredDate || new Date().toISOString().split("T")[0],
          priority: formData.priority,
          remarks: profileItem.remarks,
        }

        setLineItems((prev) => [...prev, newLineItem])
        addedCount++
      }
    })

    toast.success(`Added ${addedCount} new items and updated ${updatedCount} existing items from profile`)
  }

  const filteredRequests = mockProductionRequests.filter((request) => {
    const matchesSearch =
      request.finishedItemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.finishedItemSKU.toLowerCase().includes(searchTerm.toLowerCase()) ||
      request.requestNumber.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "All" || request.status === statusFilter
    const matchesPriority = priorityFilter === "All" || request.priority === priorityFilter

    return matchesSearch && matchesStatus && matchesPriority
  })

  const filteredFinishedItems = mockFinishedItems.filter(
    (item) =>
      item.name.toLowerCase().includes(itemSearchTerm.toLowerCase()) ||
      item.sku.toLowerCase().includes(itemSearchTerm.toLowerCase()),
  )

  const availableProfiles = getAvailableProfiles()
  const profileItems = getProfileItems()
  const displayItems = showProfiles ? [] : filteredFinishedItems

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "Draft":
        return "secondary"
      case "Submitted":
        return "default"
      case "Approved":
        return "default"
      case "In Production":
        return "default"
      case "Completed":
        return "default"
      default:
        return "secondary"
    }
  }

  const getPriorityBadgeVariant = (priority: string) => {
    switch (priority) {
      case "High":
        return "destructive"
      case "Medium":
        return "default"
      case "Low":
        return "secondary"
      default:
        return "default"
    }
  }

  if (currentView === "create") {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" size="sm" onClick={() => setCurrentView("list")}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Production Requests
            </Button>
            <div>
              <h1 className="text-2xl font-bold">Create Production Request</h1>
              <p className="text-muted-foreground">Request finished items for production</p>
            </div>
          </div>
          <div className="flex space-x-2">
            <Button variant="outline" onClick={() => handleSubmitRequest("draft")}>
              <Save className="h-4 w-4 mr-2" />
              Save as Draft
            </Button>
            <Button onClick={() => handleSubmitRequest("submit")}>
              <Send className="h-4 w-4 mr-2" />
              Submit Request
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Request Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label>Request Number</Label>
                <Input value="PR-2024-003" disabled />
              </div>
              <div className="space-y-2">
                <Label>Request Date</Label>
                <Input value={new Date().toISOString().split("T")[0]} disabled />
              </div>
              <div className="space-y-2">
                <Label>Priority</Label>
                <Select
                  value={formData.priority}
                  onValueChange={(value: any) => setFormData({ ...formData, priority: value })}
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
                <Label>Requesting Organization Unit *</Label>
                <Select
                  value={formData.requestingOrgUnit}
                  onValueChange={(value) => {
                    setFormData({ ...formData, requestingOrgUnit: value })
                    setSelectedProfile("")
                  }}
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
                <Label>Required Date *</Label>
                <Input
                  type="date"
                  value={formData.requiredDate}
                  onChange={(e) => setFormData({ ...formData, requiredDate: e.target.value })}
                />
              </div>
            </div>
            <div className="space-y-2 mt-4">
              <Label>General Remarks</Label>
              <Textarea
                placeholder="Enter any additional remarks for this production request"
                value={formData.remarks}
                onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
              />
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-2 gap-4 h-[600px]">
          <Card className="flex flex-col">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center">
                  <ChefHat className="mr-2 h-5 w-5" />
                  Requested Items ({lineItems.length})
                </CardTitle>
                <div className="text-sm text-muted-foreground">
                  Total Items: {lineItems.reduce((sum, item) => sum + item.requestedQty, 0)}
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex-1 overflow-hidden">
              {lineItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                  <Package className="h-12 w-12 mb-4" />
                  <p className="text-lg font-medium">No items added yet</p>
                  <p className="text-sm">Search and add finished items from the right panel</p>
                </div>
              ) : (
                <div className="space-y-2 overflow-y-auto h-full">
                  {lineItems.map((item) => (
                    <div key={item.id} className="border rounded-lg p-3 space-y-2">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="font-medium">{item.finishedItemName}</div>
                          <div className="text-sm text-muted-foreground">{item.finishedItemSKU}</div>
                        </div>
                        <Button variant="ghost" size="sm" onClick={() => handleRemoveItem(item.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="space-y-1">
                          <Label className="text-xs">Quantity ({item.uom})</Label>
                          <Input
                            type="number"
                            min="1"
                            step="1"
                            value={item.requestedQty}
                            onChange={(e) => handleUpdateQuantity(item.id, Number.parseInt(e.target.value) || 0)}
                            className="h-8"
                          />
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Required Date</Label>
                          <Input
                            type="date"
                            value={item.requiredDate}
                            onChange={(e) =>
                              setLineItems(
                                lineItems.map((li) =>
                                  li.id === item.id ? { ...li, requiredDate: e.target.value } : li,
                                ),
                              )
                            }
                            className="h-8"
                          />
                        </div>
                      </div>
                      <div className="space-y-1">
                        <Label className="text-xs">Item Remarks</Label>
                        <Input
                          placeholder="Enter remarks for this item"
                          value={item.remarks || ""}
                          onChange={(e) =>
                            setLineItems(
                              lineItems.map((li) => (li.id === item.id ? { ...li, remarks: e.target.value } : li)),
                            )
                          }
                          className="h-8"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="flex flex-col">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center">
                  <Package className="mr-2 h-5 w-5" />
                  Available Finished Items
                </CardTitle>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm" onClick={() => setShowIndividualDialog(true)}>
                    <Plus className="h-4 w-4 mr-1" />
                    Add Individual
                  </Button>
                  <Button
                    variant={showProfiles ? "default" : "outline"}
                    size="sm"
                    onClick={() => setShowProfiles(!showProfiles)}
                    disabled={!formData.requestingOrgUnit}
                  >
                    <Star className={`h-4 w-4 mr-1 ${showProfiles ? "fill-current" : ""}`} />
                    Profiles
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {showProfiles ? (
                <div className="space-y-2">
                  <div className="space-y-2">
                    <Label className="text-sm">Production Profile</Label>
                    <Select value={selectedProfile} onValueChange={setSelectedProfile}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a production profile" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableProfiles.map((profile) => (
                          <SelectItem key={profile.id} value={profile.id}>
                            {profile.name} ({profile.items.length} items)
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {selectedProfile && (
                      <div className="flex items-center justify-between">
                        <div className="text-xs text-muted-foreground bg-blue-50 p-2 rounded">
                          Today is {getCurrentDay().charAt(0).toUpperCase() + getCurrentDay().slice(1)} - showing
                          today's quantities
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={handleAddAllProfileItems}
                          disabled={profileItems.length === 0}
                          className="text-xs ml-2 bg-transparent"
                        >
                          <Plus className="h-3 w-3 mr-1" />
                          Select All
                        </Button>
                      </div>
                    )}
                  </div>
                  {selectedProfile ? (
                    profileItems.length === 0 ? (
                      <div className="text-center py-8 text-muted-foreground">No items in selected profile</div>
                    ) : (
                      <div className="space-y-2">
                        {profileItems.map((item) => (
                          <div
                            key={item.itemId}
                            className="p-3 border rounded-lg hover:bg-muted/50 bg-yellow-50 border-yellow-200"
                          >
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex-1">
                                <h4 className="font-medium">{item.itemName}</h4>
                                <p className="text-sm text-muted-foreground">
                                  SKU: {item.itemSKU} | UOM: {item.uom}
                                </p>
                              </div>
                              <Button size="sm" onClick={() => handleAddProfileItem(item)}>
                                <Plus className="h-4 w-4 mr-1" />
                                Add Profile
                              </Button>
                            </div>
                            <div className="flex items-center justify-between text-sm">
                              <span className="font-medium text-blue-600">
                                Today: {item.todayQuantity} {item.uom}
                              </span>
                            </div>
                            <div className="grid grid-cols-7 gap-1 mt-2 text-xs">
                              <div className="text-center">
                                <div className="font-medium">Mon</div>
                                <div>{item.monday}</div>
                              </div>
                              <div className="text-center">
                                <div className="font-medium">Tue</div>
                                <div>{item.tuesday}</div>
                              </div>
                              <div className="text-center">
                                <div className="font-medium">Wed</div>
                                <div>{item.wednesday}</div>
                              </div>
                              <div className="text-center">
                                <div className="font-medium">Thu</div>
                                <div>{item.thursday}</div>
                              </div>
                              <div className="text-center">
                                <div className="font-medium">Fri</div>
                                <div>{item.friday}</div>
                              </div>
                              <div className="text-center">
                                <div className="font-medium">Sat</div>
                                <div>{item.saturday}</div>
                              </div>
                              <div className="text-center">
                                <div className="font-medium">Sun</div>
                                <div>{item.sunday}</div>
                              </div>
                            </div>
                            {item.remarks && (
                              <div className="text-xs text-muted-foreground mt-2 italic">{item.remarks}</div>
                            )}
                          </div>
                        ))}
                      </div>
                    )
                  ) : (
                    <div className="text-center py-8 text-muted-foreground">
                      Select a production profile to view items
                    </div>
                  )}
                </div>
              ) : displayItems.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">No finished items found</div>
              ) : (
                <div className="space-y-2">
                  {displayItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50"
                    >
                      <div className="flex-1">
                        <h4 className="font-medium">{item.name}</h4>
                        <p className="text-sm text-muted-foreground">
                          SKU: {item.sku} | UOM: {item.uom} | Version: {item.blueprintVersion}
                        </p>
                      </div>
                      <Button size="sm" onClick={() => handleAddItem(item)}>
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

        <Dialog open={showIndividualDialog} onOpenChange={setShowIndividualDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add Individual Item</DialogTitle>
              <DialogDescription>Add a single finished item to your production request</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Finished Item *</Label>
                <Select
                  value={individualItem.finishedItemId}
                  onValueChange={(value) => setIndividualItem({ ...individualItem, finishedItemId: value })}
                >
                  <SelectTrigger>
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
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Quantity *</Label>
                  <Input
                    type="number"
                    min="1"
                    value={individualItem.requestedQty}
                    onChange={(e) =>
                      setIndividualItem({ ...individualItem, requestedQty: Number.parseInt(e.target.value) || 1 })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Priority</Label>
                  <Select
                    value={individualItem.priority}
                    onValueChange={(value: any) => setIndividualItem({ ...individualItem, priority: value })}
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
              </div>
              <div className="space-y-2">
                <Label>Required Date *</Label>
                <Input
                  type="date"
                  value={individualItem.requiredDate}
                  onChange={(e) => setIndividualItem({ ...individualItem, requiredDate: e.target.value })}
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
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Production Requests</h1>
          <p className="text-muted-foreground">Manage production requests for finished items</p>
        </div>
        <Button onClick={() => setCurrentView("create")}>
          <Plus className="h-4 w-4 mr-2" />
          Create Production Request
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Search & Filter</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Search</Label>
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by item name, SKU, or request number..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Status</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Status</SelectItem>
                  <SelectItem value="Draft">Draft</SelectItem>
                  <SelectItem value="Submitted">Submitted</SelectItem>
                  <SelectItem value="Approved">Approved</SelectItem>
                  <SelectItem value="In Production">In Production</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Priority</Label>
              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Priority</SelectItem>
                  <SelectItem value="High">High</SelectItem>
                  <SelectItem value="Medium">Medium</SelectItem>
                  <SelectItem value="Low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Organization Unit</Label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="All Units" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All Units</SelectItem>
                  {mockOrgUnits.map((unit) => (
                    <SelectItem key={unit.id} value={unit.name}>
                      {unit.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Production Requests ({filteredRequests.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredRequests.map((request) => (
              <div key={request.id} className="border rounded-lg p-4 space-y-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <div className="font-medium">{request.finishedItemName}</div>
                      <Badge variant="outline" className="text-xs">
                        {request.requestNumber}
                      </Badge>
                      <Badge variant={getPriorityBadgeVariant(request.priority)} className="text-xs">
                        {request.priority}
                      </Badge>
                    </div>
                    <div className="text-sm text-muted-foreground mt-1">
                      {request.finishedItemSKU} | {request.requestingOrgUnit}
                    </div>
                    <div className="text-lg font-semibold text-blue-600 mt-1">
                      {request.requestedQty} {request.uom}
                    </div>
                  </div>
                  <Badge variant={getStatusBadgeVariant(request.status)} className="text-xs">
                    {request.status}
                  </Badge>
                </div>

                {request.productionStages && request.productionStages.length > 0 && (
                  <div className="space-y-3">
                    <ReadinessIndicator readiness={request.overallReadiness} canStart={request.canStartProduction} />
                    <ProductionStagesView stages={request.productionStages} />
                  </div>
                )}

                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center text-muted-foreground">
                      <Calendar className="h-3 w-3 mr-1" />
                      {request.requiredDate}
                    </div>
                    <div className="flex items-center text-muted-foreground">
                      <User className="h-3 w-3 mr-1" />
                      {request.createdBy}
                    </div>
                  </div>
                </div>

                {request.remarks && <div className="text-xs text-muted-foreground italic">"{request.remarks}"</div>}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
