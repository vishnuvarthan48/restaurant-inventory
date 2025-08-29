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
import { Checkbox } from "@/components/ui/checkbox"
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Package,
  ChefHat,
  ArrowLeft,
  Send,
  Save,
  Calendar,
  User,
  Building,
} from "lucide-react"
import { toast } from "sonner"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { ClipboardList } from "lucide-react" // Import ClipboardList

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
  status: "Approved" | "Partially Allocated" | "Fulfilled"
  requestingOrgUnit: string
  remainingQty: number
  remarks?: string
  createdBy: string
  createdDate: string
}

interface KPOLineItem {
  id: string
  finishedItemId: string
  finishedItemName: string
  finishedItemSKU: string
  plannedQty: number
  uom: string
  allocatedPRs: {
    prId: string
    prNumber: string
    prLineId: string
    allocatedQty: number
    requestingUnit: string
  }[]
  blueprintVersion: string
  productionStages?: ProductionStage[]
  overallReadiness: number
  canStartProduction: boolean
  isMultiStage: boolean
}

interface KitchenProductionOrder {
  id: string
  kpoNumber: string
  toKitchen: string
  plannedDate: string
  status: "Draft" | "Released" | "InProduction" | "Completed" | "Cancelled"
  lineItems: KPOLineItem[]
  remarks?: string
  createdBy: string
  createdDate: string
}

const mockKitchens = [
  { id: "1", name: "Central Kitchen", code: "CK001" },
  { id: "2", name: "Pastry Kitchen", code: "PK002" },
  { id: "3", name: "Banquet Kitchen", code: "BK003" },
]

const mockPendingPRs: ProductionRequest[] = [
  {
    id: "1",
    requestNumber: "PR-2024-001",
    finishedItemId: "1",
    finishedItemName: "Sambar",
    finishedItemSKU: "FIN001",
    requestedQty: 50,
    remainingQty: 50,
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
    finishedItemId: "1",
    finishedItemName: "Sambar",
    finishedItemSKU: "FIN001",
    requestedQty: 30,
    remainingQty: 30,
    uom: "Litre",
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
    finishedItemId: "2",
    finishedItemName: "Chicken Biryani",
    finishedItemSKU: "FIN002",
    requestedQty: 100,
    remainingQty: 100,
    uom: "Portion",
    requiredDate: "2024-01-16",
    priority: "High",
    status: "Approved",
    requestingOrgUnit: "Banquet Hall",
    remarks: "Corporate event",
    createdBy: "Mike Johnson",
    createdDate: "2024-01-12",
  },
]

const mockKPOs: KitchenProductionOrder[] = [
  {
    id: "1",
    kpoNumber: "KPO-2024-001",
    toKitchen: "Central Kitchen",
    plannedDate: "2024-01-15",
    status: "Released",
    lineItems: [
      {
        id: "1",
        finishedItemId: "1",
        finishedItemName: "Idly",
        finishedItemSKU: "FIN001",
        plannedQty: 200,
        uom: "Nos",
        blueprintVersion: "v1.2",
        isMultiStage: true,
        overallReadiness: 60,
        canStartProduction: false,
        productionStages: [
          {
            stageId: "1",
            itemId: "batter-001",
            itemName: "Idly Batter",
            itemType: "SemiFinished",
            requiredQty: 20,
            uom: "KG",
            producingOrgUnit: "Central Kitchen",
            readinessPercentage: 80,
            status: "In Progress",
            dependencies: ["rice-001", "dal-001"],
          },
          {
            stageId: "2",
            itemId: "idly-001",
            itemName: "Idly",
            itemType: "Finished",
            requiredQty: 200,
            uom: "Nos",
            producingOrgUnit: "Restaurant Kitchen",
            readinessPercentage: 40,
            status: "Pending",
            dependencies: ["batter-001"],
          },
        ],
        allocatedPRs: [
          {
            prId: "1",
            prNumber: "PR-2024-001",
            prLineId: "1",
            allocatedQty: 100,
            requestingUnit: "Main Kitchen",
          },
          {
            prId: "2",
            prNumber: "PR-2024-002",
            prLineId: "1",
            allocatedQty: 100,
            requestingUnit: "Banquet Hall",
          },
        ],
      },
    ],
    remarks: "Multi-stage production with batter preparation",
    createdBy: "Production Manager",
    createdDate: "2024-01-13",
  },
]

export default function KitchenProductionOrdersPage() {
  const [currentView, setCurrentView] = useState<"list" | "create">("list")
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("All")
  const [selectedPRs, setSelectedPRs] = useState<string[]>([])

  // Form states for KPO creation
  const [formData, setFormData] = useState({
    toKitchen: "",
    plannedDate: "",
    remarks: "",
  })

  const [consolidatedItems, setConsolidatedItems] = useState<KPOLineItem[]>([])

  const handleSelectPR = (prId: string, checked: boolean) => {
    if (checked) {
      setSelectedPRs([...selectedPRs, prId])
    } else {
      setSelectedPRs(selectedPRs.filter((id) => id !== prId))
    }
  }

  const handleConsolidateRequests = () => {
    if (selectedPRs.length === 0) {
      toast.error("Please select at least one production request")
      return
    }

    // Group selected PRs by finished item
    const itemGroups: { [key: string]: ProductionRequest[] } = {}

    selectedPRs.forEach((prId) => {
      const pr = mockPendingPRs.find((p) => p.id === prId)
      if (pr) {
        if (!itemGroups[pr.finishedItemId]) {
          itemGroups[pr.finishedItemId] = []
        }
        itemGroups[pr.finishedItemId].push(pr)
      }
    })

    // Create consolidated line items
    const consolidated: KPOLineItem[] = Object.values(itemGroups).map((prs) => {
      const firstPR = prs[0]
      const totalQty = prs.reduce((sum, pr) => sum + pr.remainingQty, 0)

      return {
        id: Date.now().toString() + Math.random(),
        finishedItemId: firstPR.finishedItemId,
        finishedItemName: firstPR.finishedItemName,
        finishedItemSKU: firstPR.finishedItemSKU,
        plannedQty: totalQty,
        uom: firstPR.uom,
        blueprintVersion: "v1.2", // Mock version
        allocatedPRs: prs.map((pr) => ({
          prId: pr.id,
          prNumber: pr.requestNumber,
          prLineId: pr.id,
          allocatedQty: pr.remainingQty,
          requestingUnit: pr.requestingOrgUnit,
        })),
      }
    })

    setConsolidatedItems(consolidated)
    toast.success(`Consolidated ${selectedPRs.length} production requests into ${consolidated.length} line items`)
  }

  const handleSubmitKPO = (action: "draft" | "release") => {
    if (!formData.toKitchen || !formData.plannedDate || consolidatedItems.length === 0) {
      toast.error("Please fill all required fields and consolidate requests")
      return
    }

    toast.success(`KPO ${action === "draft" ? "saved as draft" : "released"} successfully`)

    // Reset form
    setFormData({
      toKitchen: "",
      plannedDate: "",
      remarks: "",
    })
    setConsolidatedItems([])
    setSelectedPRs([])
    setCurrentView("list")
  }

  const filteredPRs = mockPendingPRs.filter(
    (pr) =>
      pr.finishedItemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pr.finishedItemSKU.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pr.requestNumber.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const filteredKPOs = mockKPOs.filter((kpo) => statusFilter === "All" || kpo.status === statusFilter)

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "Draft":
        return "secondary"
      case "Released":
        return "default"
      case "InProduction":
        return "default"
      case "Completed":
        return "default"
      case "Cancelled":
        return "destructive"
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

  const ReadinessDashboard = ({ lineItems }: { lineItems: KPOLineItem[] }) => {
    const multiStageItems = lineItems.filter((item) => item.isMultiStage)
    const readyItems = multiStageItems.filter((item) => item.canStartProduction)
    const avgReadiness =
      multiStageItems.length > 0
        ? multiStageItems.reduce((sum, item) => sum + item.overallReadiness, 0) / multiStageItems.length
        : 0

    return (
      <div className="grid grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-blue-600">{multiStageItems.length}</div>
            <div className="text-sm text-muted-foreground">Multi-Stage Items</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-green-600">{readyItems.length}</div>
            <div className="text-sm text-muted-foreground">Ready to Start</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-orange-600">{avgReadiness.toFixed(1)}%</div>
            <div className="text-sm text-muted-foreground">Avg Readiness</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-2xl font-bold text-purple-600">
              {multiStageItems.filter((item) => item.overallReadiness >= 75).length}
            </div>
            <div className="text-sm text-muted-foreground">Near Ready (≥75%)</div>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (currentView === "create") {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center gap-4">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-6" />
          <Button variant="ghost" size="sm" onClick={() => setCurrentView("list")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to KPOs
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Create Kitchen Production Order</h1>
            <p className="text-muted-foreground">Consolidate production requests into kitchen orders</p>
          </div>
        </div>

        <div className="flex justify-end space-x-2">
          <Button variant="outline" onClick={() => handleSubmitKPO("draft")}>
            <Save className="h-4 w-4 mr-2" />
            Save as Draft
          </Button>
          <Button onClick={() => handleSubmitKPO("release")}>
            <Send className="h-4 w-4 mr-2" />
            Release KPO
          </Button>
        </div>

        {/* KPO Header Information */}
        <Card>
          <CardHeader>
            <CardTitle>KPO Information</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-4 gap-4">
              <div className="space-y-2">
                <Label>KPO Number</Label>
                <Input value="KPO-2024-002" disabled />
              </div>
              <div className="space-y-2">
                <Label>To Kitchen *</Label>
                <Select
                  value={formData.toKitchen}
                  onValueChange={(value) => setFormData({ ...formData, toKitchen: value })}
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
              <div className="space-y-2">
                <Label>Planned Date *</Label>
                <Input
                  type="date"
                  value={formData.plannedDate}
                  onChange={(e) => setFormData({ ...formData, plannedDate: e.target.value })}
                />
              </div>
              <div className="space-y-2">
                <Label>Status</Label>
                <div className="h-10 px-3 py-2 bg-muted rounded-md text-sm flex items-center">Draft</div>
              </div>
            </div>
            <div className="space-y-2 mt-4">
              <Label>Remarks</Label>
              <Textarea
                placeholder="Enter any remarks for this KPO"
                value={formData.remarks}
                onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
              />
            </div>
          </CardContent>
        </Card>

        {/* Dual Panel Layout */}
        <div className="grid grid-cols-2 gap-4 h-[600px]">
          {/* Left Panel - Consolidated Items */}
          <Card className="flex flex-col">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center">
                  <Package className="mr-2 h-5 w-5" />
                  Consolidated Items ({consolidatedItems.length})
                </CardTitle>
                <div className="text-sm text-muted-foreground">
                  Total Planned: {consolidatedItems.reduce((sum, item) => sum + item.plannedQty, 0)}
                </div>
              </div>
            </CardHeader>
            <CardContent className="flex-1 overflow-hidden">
              {consolidatedItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                  <ChefHat className="h-12 w-12 mb-4" />
                  <p className="text-lg font-medium">No items consolidated yet</p>
                  <p className="text-sm">Select production requests and click consolidate</p>
                </div>
              ) : (
                <div className="space-y-3 overflow-y-auto h-full">
                  {consolidatedItems.map((item) => (
                    <div key={item.id} className="border rounded-lg p-4 space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <div className="font-medium">{item.finishedItemName}</div>
                            {item.isMultiStage && (
                              <Badge variant="secondary" className="text-xs">
                                Multi-Stage
                              </Badge>
                            )}
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {item.finishedItemSKU} | Version: {item.blueprintVersion}
                          </div>
                          <div className="text-lg font-semibold text-blue-600 mt-1">
                            {item.plannedQty} {item.uom}
                          </div>
                        </div>
                        {item.isMultiStage && (
                          <Badge variant={item.canStartProduction ? "default" : "secondary"} className="text-xs">
                            {item.canStartProduction ? "Ready" : "Pending"}
                          </Badge>
                        )}
                      </div>

                      {/* Readiness indicator for multi-stage items */}
                      {item.isMultiStage && item.productionStages && (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span>Overall Readiness</span>
                            <span className="font-medium">{item.overallReadiness.toFixed(1)}%</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full transition-all duration-300 ${
                                item.overallReadiness >= 100
                                  ? "bg-green-500"
                                  : item.overallReadiness >= 75
                                    ? "bg-yellow-500"
                                    : item.overallReadiness >= 50
                                      ? "bg-orange-500"
                                      : "bg-red-500"
                              }`}
                              style={{ width: `${item.overallReadiness}%` }}
                            />
                          </div>

                          <div className="space-y-1">
                            <Label className="text-xs font-medium">Production Stages:</Label>
                            {item.productionStages.map((stage, index) => (
                              <div
                                key={stage.stageId}
                                className="flex items-center justify-between text-xs bg-muted p-2 rounded"
                              >
                                <div className="flex items-center space-x-2">
                                  <Badge variant="outline" className="text-xs">
                                    {index + 1}
                                  </Badge>
                                  <span>{stage.itemName}</span>
                                  <Badge
                                    variant={stage.itemType === "SemiFinished" ? "secondary" : "default"}
                                    className="text-xs"
                                  >
                                    {stage.itemType}
                                  </Badge>
                                </div>
                                <div className="flex items-center space-x-2">
                                  <span>{stage.readinessPercentage}%</span>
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
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="space-y-2">
                        <Label className="text-xs font-medium">Allocated Production Requests:</Label>
                        <div className="space-y-1">
                          {item.allocatedPRs.map((pr) => (
                            <div
                              key={pr.prId}
                              className="flex items-center justify-between text-xs bg-muted p-2 rounded"
                            >
                              <div className="flex items-center space-x-2">
                                <Badge variant="outline" className="text-xs">
                                  {pr.prNumber}
                                </Badge>
                                <span>{pr.requestingUnit}</span>
                              </div>
                              <span className="font-medium">
                                {pr.allocatedQty} {item.uom}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Right Panel - PR Selection */}
          <Card className="flex flex-col">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg flex items-center">
                  <ClipboardList className="mr-2 h-5 w-5" />
                  Pending Production Requests
                </CardTitle>
                <Button onClick={handleConsolidateRequests} disabled={selectedPRs.length === 0} size="sm">
                  <Package className="h-4 w-4 mr-1" />
                  Consolidate ({selectedPRs.length})
                </Button>
              </div>
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search production requests..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </CardHeader>
            <CardContent className="flex-1 overflow-auto">
              {filteredPRs.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">No pending production requests found</div>
              ) : (
                <div className="space-y-2">
                  {filteredPRs.map((pr) => (
                    <div
                      key={pr.id}
                      className={`border rounded-lg p-3 space-y-2 ${
                        selectedPRs.includes(pr.id) ? "border-blue-500 bg-blue-50" : "hover:bg-muted/50"
                      }`}
                    >
                      <div className="flex items-start space-x-3">
                        <Checkbox
                          checked={selectedPRs.includes(pr.id)}
                          onCheckedChange={(checked) => handleSelectPR(pr.id, checked as boolean)}
                          className="mt-1"
                        />
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center justify-between">
                            <div className="font-medium">{pr.finishedItemName}</div>
                            <Badge variant={getPriorityBadgeVariant(pr.priority)} className="text-xs">
                              {pr.priority}
                            </Badge>
                          </div>
                          <div className="text-sm text-muted-foreground">
                            {pr.requestNumber} | {pr.finishedItemSKU}
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <div className="flex items-center space-x-4">
                              <span className="font-medium text-green-600">
                                {pr.remainingQty} {pr.uom}
                              </span>
                              <div className="flex items-center text-muted-foreground">
                                <Calendar className="h-3 w-3 mr-1" />
                                {pr.requiredDate}
                              </div>
                            </div>
                          </div>
                          <div className="text-xs text-muted-foreground">
                            <Building className="h-3 w-3 inline mr-1" />
                            {pr.requestingOrgUnit}
                          </div>
                          {pr.remarks && <div className="text-xs text-muted-foreground italic">"{pr.remarks}"</div>}
                        </div>
                      </div>
                    </div>
                  ))}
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
      <div className="flex items-center gap-4">
        <SidebarTrigger />
        <Separator orientation="vertical" className="h-6" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Kitchen Production Orders</h1>
          <p className="text-muted-foreground">Consolidate production requests into kitchen orders</p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="Search KPOs..." className="pl-8 w-[300px]" />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[150px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="All">All Status</SelectItem>
              <SelectItem value="Draft">Draft</SelectItem>
              <SelectItem value="Released">Released</SelectItem>
              <SelectItem value="InProduction">In Production</SelectItem>
              <SelectItem value="Completed">Completed</SelectItem>
              <SelectItem value="Cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button onClick={() => setCurrentView("create")}>
          <Plus className="h-4 w-4 mr-2" />
          Create KPO
        </Button>
      </div>

      {/* Readiness Dashboard */}
      <ReadinessDashboard lineItems={mockKPOs.flatMap((kpo) => kpo.lineItems)} />

      <Card>
        <CardHeader>
          <CardTitle>Kitchen Production Orders ({filteredKPOs.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>KPO Number</TableHead>
                <TableHead>To Kitchen</TableHead>
                <TableHead>Planned Date</TableHead>
                <TableHead>Line Items</TableHead>
                <TableHead>Readiness</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created By</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredKPOs.map((kpo) => {
                const multiStageItems = kpo.lineItems.filter((item) => item.isMultiStage)
                const avgReadiness =
                  multiStageItems.length > 0
                    ? multiStageItems.reduce((sum, item) => sum + item.overallReadiness, 0) / multiStageItems.length
                    : 100

                return (
                  <TableRow key={kpo.id}>
                    <TableCell className="font-medium">{kpo.kpoNumber}</TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <Building className="h-4 w-4 mr-1" />
                        {kpo.toKitchen}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <Calendar className="h-4 w-4 mr-1" />
                        {kpo.plannedDate}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <Badge variant="secondary">{kpo.lineItems.length} items</Badge>
                        {multiStageItems.length > 0 && (
                          <Badge variant="outline" className="text-xs">
                            {multiStageItems.length} multi-stage
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      {multiStageItems.length > 0 ? (
                        <div className="space-y-1">
                          <div className="text-sm font-medium">{avgReadiness.toFixed(1)}%</div>
                          <div className="w-16 bg-gray-200 rounded-full h-1.5">
                            <div
                              className={`h-1.5 rounded-full ${
                                avgReadiness >= 100
                                  ? "bg-green-500"
                                  : avgReadiness >= 75
                                    ? "bg-yellow-500"
                                    : avgReadiness >= 50
                                      ? "bg-orange-500"
                                      : "bg-red-500"
                              }`}
                              style={{ width: `${avgReadiness}%` }}
                            />
                          </div>
                        </div>
                      ) : (
                        <Badge variant="default" className="text-xs">
                          Ready
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusBadgeVariant(kpo.status)}>{kpo.status}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center">
                        <User className="h-4 w-4 mr-1" />
                        {kpo.createdBy}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex space-x-2">
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
