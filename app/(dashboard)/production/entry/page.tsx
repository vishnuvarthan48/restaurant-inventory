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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Package,
  ArrowLeft,
  Send,
  Save,
  Calendar,
  DollarSign,
  FileText,
  Calculator,
} from "lucide-react"
import { toast } from "sonner"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"

interface ProductionEntry {
  id: string
  batchId: string
  producingOrgUnit: string
  outputOrgUnit: string
  productionDate: string
  status: "Draft" | "Submitted" | "Approved" | "Posted"
  finishedOutputs: FinishedOutput[]
  materialConsumption: MaterialConsumption[]
  hiddenCosts: HiddenCost[]
  totalMaterialCost: number
  totalHiddenCost: number
  totalBatchCost: number
  unitCost: number
  linkedPRs: LinkedPR[]
  remarks?: string
  createdBy: string
  createdDate: string
}

interface FinishedOutput {
  id: string
  itemId: string
  itemName: string
  itemSKU: string
  producedQty: number
  uom: string
  blueprintVersion: string
}

interface MaterialConsumption {
  id: string
  itemId: string
  itemName: string
  itemSKU: string
  qtyConsumed: number
  uom: string
  unitCost: number
  totalCost: number
  lastGRNRates: number[]
  isOverride: boolean
}

interface HiddenCost {
  id: string
  costType: string
  qty: number
  uom?: string
  rate: number
  allocationBasis: "PerBatch" | "PerUnit" | "PerTime"
  totalCost: number
}

interface LinkedPR {
  prId: string
  prNumber: string
  requestingUnit: string
  itemName: string
  fulfilledQty: number
  uom: string
}

const mockOrgUnits = [
  { id: "1", name: "Central Kitchen", code: "CK001" },
  { id: "2", name: "Pastry Kitchen", code: "PK002" },
  { id: "3", name: "Main Warehouse", code: "MW003" },
  { id: "4", name: "FG Store", code: "FGS004" },
]

const mockFinishedItems = [
  { id: "1", name: "Sambar", sku: "FIN001", uom: "Litre", blueprintVersion: "v1.2" },
  { id: "2", name: "Chicken Biryani", sku: "FIN002", uom: "Portion", blueprintVersion: "v2.1" },
  { id: "3", name: "Masala Dosa", sku: "FIN003", uom: "Piece", blueprintVersion: "v1.0" },
]

const mockRawMaterials = [
  { id: "1", name: "Toor Dal", sku: "RAW001", uom: "KG", lastGRNRates: [85.5, 87.2, 84.8] },
  { id: "2", name: "Tamarind", sku: "RAW002", uom: "KG", lastGRNRates: [120.0, 118.5, 122.0] },
  { id: "3", name: "Turmeric Powder", sku: "RAW003", uom: "KG", lastGRNRates: [180.0, 175.0, 185.0] },
  { id: "4", name: "Basmati Rice", sku: "RAW004", uom: "KG", lastGRNRates: [95.0, 98.5, 92.0] },
  { id: "5", name: "Chicken", sku: "RAW005", uom: "KG", lastGRNRates: [280.0, 285.0, 275.0] },
]

const mockCostTypes = [
  { id: "1", name: "Gas/Fuel", uom: "Unit" },
  { id: "2", name: "Labour", uom: "Hour" },
  { id: "3", name: "Electricity", uom: "Unit" },
  { id: "4", name: "Water", uom: "Litre" },
  { id: "5", name: "Packaging", uom: "Unit" },
]

const mockProductionEntries: ProductionEntry[] = [
  {
    id: "1",
    batchId: "BATCH-2024-001",
    producingOrgUnit: "Central Kitchen",
    outputOrgUnit: "FG Store",
    productionDate: "2024-01-15",
    status: "Posted",
    finishedOutputs: [
      {
        id: "1",
        itemId: "1",
        itemName: "Sambar",
        itemSKU: "FIN001",
        producedQty: 80,
        uom: "Litre",
        blueprintVersion: "v1.2",
      },
    ],
    materialConsumption: [
      {
        id: "1",
        itemId: "1",
        itemName: "Toor Dal",
        itemSKU: "RAW001",
        qtyConsumed: 15,
        uom: "KG",
        unitCost: 85.5,
        totalCost: 1282.5,
        lastGRNRates: [85.5, 87.2, 84.8],
        isOverride: false,
      },
    ],
    hiddenCosts: [
      {
        id: "1",
        costType: "Gas/Fuel",
        qty: 2,
        uom: "Unit",
        rate: 150.0,
        allocationBasis: "PerBatch",
        totalCost: 300.0,
      },
    ],
    totalMaterialCost: 1282.5,
    totalHiddenCost: 300.0,
    totalBatchCost: 1582.5,
    unitCost: 19.78,
    linkedPRs: [
      {
        prId: "1",
        prNumber: "PR-2024-001",
        requestingUnit: "Main Kitchen",
        itemName: "Sambar",
        fulfilledQty: 50,
        uom: "Litre",
      },
      {
        prId: "2",
        prNumber: "PR-2024-002",
        requestingUnit: "Banquet Hall",
        itemName: "Sambar",
        fulfilledQty: 30,
        uom: "Litre",
      },
    ],
    remarks: "Standard batch production",
    createdBy: "Production Manager",
    createdDate: "2024-01-15",
  },
]

export default function ProductionEntryPage() {
  const [currentView, setCurrentView] = useState<"list" | "create">("list")
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("All")
  const [activeTab, setActiveTab] = useState("header")

  // Form states for production entry creation
  const [formData, setFormData] = useState({
    producingOrgUnit: "",
    outputOrgUnit: "",
    productionDate: new Date().toISOString().split("T")[0],
    remarks: "",
  })

  const [finishedOutputs, setFinishedOutputs] = useState<FinishedOutput[]>([])
  const [materialConsumption, setMaterialConsumption] = useState<MaterialConsumption[]>([])
  const [hiddenCosts, setHiddenCosts] = useState<HiddenCost[]>([])

  // Dialog states
  const [showOutputDialog, setShowOutputDialog] = useState(false)
  const [showMaterialDialog, setShowMaterialDialog] = useState(false)
  const [showCostDialog, setShowCostDialog] = useState(false)

  const [newOutput, setNewOutput] = useState({
    itemId: "",
    producedQty: 1,
  })

  const [newMaterial, setNewMaterial] = useState({
    itemId: "",
    qtyConsumed: 1,
    unitCost: 0,
    isOverride: false,
  })

  const [newCost, setNewCost] = useState({
    costType: "",
    qty: 1,
    rate: 0,
    allocationBasis: "PerBatch" as const,
  })

  const calculateTotals = () => {
    const totalMaterialCost = materialConsumption.reduce((sum, item) => sum + item.totalCost, 0)
    const totalHiddenCost = hiddenCosts.reduce((sum, cost) => {
      let calculatedCost = cost.totalCost
      if (cost.allocationBasis === "PerUnit") {
        const totalProducedQty = finishedOutputs.reduce((sum, output) => sum + output.producedQty, 0)
        calculatedCost = cost.qty * cost.rate * totalProducedQty
      } else if (cost.allocationBasis === "PerTime") {
        // Assuming 8 hours production time for demo
        calculatedCost = cost.qty * cost.rate * 8
      }
      return sum + calculatedCost
    }, 0)
    const totalBatchCost = totalMaterialCost + totalHiddenCost
    const totalProducedQty = finishedOutputs.reduce((sum, output) => sum + output.producedQty, 0)
    const unitCost = totalProducedQty > 0 ? totalBatchCost / totalProducedQty : 0

    return { totalMaterialCost, totalHiddenCost, totalBatchCost, unitCost }
  }

  const handleAddOutput = () => {
    if (!newOutput.itemId) {
      toast.error("Please select a finished item")
      return
    }

    const selectedItem = mockFinishedItems.find((item) => item.id === newOutput.itemId)
    if (!selectedItem) return

    const output: FinishedOutput = {
      id: Date.now().toString() + Math.random(),
      itemId: selectedItem.id,
      itemName: selectedItem.name,
      itemSKU: selectedItem.sku,
      producedQty: newOutput.producedQty,
      uom: selectedItem.uom,
      blueprintVersion: selectedItem.blueprintVersion,
    }

    setFinishedOutputs([...finishedOutputs, output])
    setNewOutput({ itemId: "", producedQty: 1 })
    setShowOutputDialog(false)
    toast.success("Finished output added successfully")
  }

  const handleAddMaterial = () => {
    if (!newMaterial.itemId) {
      toast.error("Please select a raw material")
      return
    }

    const selectedItem = mockRawMaterials.find((item) => item.id === newMaterial.itemId)
    if (!selectedItem) return

    const unitCost = newMaterial.isOverride
      ? newMaterial.unitCost
      : selectedItem.lastGRNRates.reduce((sum, rate) => sum + rate, 0) / selectedItem.lastGRNRates.length

    const material: MaterialConsumption = {
      id: Date.now().toString() + Math.random(),
      itemId: selectedItem.id,
      itemName: selectedItem.name,
      itemSKU: selectedItem.sku,
      qtyConsumed: newMaterial.qtyConsumed,
      uom: selectedItem.uom,
      unitCost: unitCost,
      totalCost: newMaterial.qtyConsumed * unitCost,
      lastGRNRates: selectedItem.lastGRNRates,
      isOverride: newMaterial.isOverride,
    }

    setMaterialConsumption([...materialConsumption, material])
    setNewMaterial({ itemId: "", qtyConsumed: 1, unitCost: 0, isOverride: false })
    setShowMaterialDialog(false)
    toast.success("Material consumption added successfully")
  }

  const handleAddCost = () => {
    if (!newCost.costType) {
      toast.error("Please select a cost type")
      return
    }

    const cost: HiddenCost = {
      id: Date.now().toString() + Math.random(),
      costType: newCost.costType,
      qty: newCost.qty,
      uom: mockCostTypes.find((ct) => ct.name === newCost.costType)?.uom,
      rate: newCost.rate,
      allocationBasis: newCost.allocationBasis,
      totalCost: newCost.qty * newCost.rate,
    }

    setHiddenCosts([...hiddenCosts, cost])
    setNewCost({ costType: "", qty: 1, rate: 0, allocationBasis: "PerBatch" })
    setShowCostDialog(false)
    toast.success("Hidden cost added successfully")
  }

  const handleSubmitEntry = (action: "draft" | "post") => {
    if (!formData.producingOrgUnit || !formData.outputOrgUnit || finishedOutputs.length === 0) {
      toast.error("Please fill all required fields and add at least one finished output")
      return
    }

    toast.success(`Production entry ${action === "draft" ? "saved as draft" : "posted"} successfully`)

    // Reset form
    setFormData({
      producingOrgUnit: "",
      outputOrgUnit: "",
      productionDate: new Date().toISOString().split("T")[0],
      remarks: "",
    })
    setFinishedOutputs([])
    setMaterialConsumption([])
    setHiddenCosts([])
    setCurrentView("list")
  }

  const filteredEntries = mockProductionEntries.filter(
    (entry) =>
      (entry.batchId.toLowerCase().includes(searchTerm.toLowerCase()) ||
        entry.finishedOutputs.some(
          (output) =>
            output.itemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            output.itemSKU.toLowerCase().includes(searchTerm.toLowerCase()),
        )) &&
      (statusFilter === "All" || entry.status === statusFilter),
  )

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case "Draft":
        return "secondary"
      case "Submitted":
        return "default"
      case "Approved":
        return "default"
      case "Posted":
        return "default"
      default:
        return "secondary"
    }
  }

  const totals = calculateTotals()

  if (currentView === "create") {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center gap-4">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-6" />
          <Button variant="ghost" size="sm" onClick={() => setCurrentView("list")}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Production Entries
          </Button>
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Create Production Entry</h1>
            <p className="text-muted-foreground">Record batch production with cost tracking</p>
          </div>
        </div>

        <div className="flex justify-end space-x-2">
          <Button variant="outline" onClick={() => handleSubmitEntry("draft")}>
            <Save className="h-4 w-4 mr-2" />
            Save Draft
          </Button>
          <Button onClick={() => handleSubmitEntry("post")}>
            <Send className="h-4 w-4 mr-2" />
            Post Production
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList>
            <TabsTrigger value="header">Batch Details</TabsTrigger>
            <TabsTrigger value="outputs">Finished Output</TabsTrigger>
            <TabsTrigger value="materials">Materials</TabsTrigger>
            <TabsTrigger value="costs">Hidden Costs</TabsTrigger>
            <TabsTrigger value="summary">Summary</TabsTrigger>
          </TabsList>

          <TabsContent value="header" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Batch Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-4 gap-4">
                  <div className="space-y-2">
                    <Label>Batch ID</Label>
                    <Input value="BATCH-2024-002" disabled />
                  </div>
                  <div className="space-y-2">
                    <Label>Production Date *</Label>
                    <Input
                      type="date"
                      value={formData.productionDate}
                      onChange={(e) => setFormData({ ...formData, productionDate: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Status</Label>
                    <div className="h-10 px-3 py-2 bg-muted rounded-md text-sm flex items-center">Draft</div>
                  </div>
                  <div className="space-y-2">
                    <Label>Created By</Label>
                    <div className="h-10 px-3 py-2 bg-muted rounded-md text-sm flex items-center">Current User</div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 mt-4">
                  <div className="space-y-2">
                    <Label>Producing Org Unit *</Label>
                    <Select
                      value={formData.producingOrgUnit}
                      onValueChange={(value) => setFormData({ ...formData, producingOrgUnit: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select producing unit" />
                      </SelectTrigger>
                      <SelectContent>
                        {mockOrgUnits
                          .filter((unit) => unit.name.includes("Kitchen"))
                          .map((unit) => (
                            <SelectItem key={unit.id} value={unit.name}>
                              {unit.name} ({unit.code})
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Output Org Unit *</Label>
                    <Select
                      value={formData.outputOrgUnit}
                      onValueChange={(value) => setFormData({ ...formData, outputOrgUnit: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select output unit" />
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
                </div>
                <div className="space-y-2 mt-4">
                  <Label>Remarks</Label>
                  <Textarea
                    placeholder="Enter any remarks for this production batch"
                    value={formData.remarks}
                    onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="outputs" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Finished Output Grid</CardTitle>
                  <Button onClick={() => setShowOutputDialog(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Output
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {finishedOutputs.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Package className="h-12 w-12 mx-auto mb-4" />
                    <p>No finished outputs added yet</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Item</TableHead>
                        <TableHead>Produced Qty</TableHead>
                        <TableHead>UOM</TableHead>
                        <TableHead>Blueprint Version</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {finishedOutputs.map((output) => (
                        <TableRow key={output.id}>
                          <TableCell>
                            <div>
                              <div className="font-medium">{output.itemName}</div>
                              <div className="text-sm text-muted-foreground">{output.itemSKU}</div>
                            </div>
                          </TableCell>
                          <TableCell className="font-medium">{output.producedQty}</TableCell>
                          <TableCell>{output.uom}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{output.blueprintVersion}</Badge>
                          </TableCell>
                          <TableCell>
                            <Button variant="ghost" size="sm">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="materials" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Materials Grid</CardTitle>
                  <Button onClick={() => setShowMaterialDialog(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Material
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {materialConsumption.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <Package className="h-12 w-12 mx-auto mb-4" />
                    <p>No materials added yet</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Item</TableHead>
                        <TableHead>Qty Consumed</TableHead>
                        <TableHead>UOM</TableHead>
                        <TableHead>Unit Cost (₹)</TableHead>
                        <TableHead>Total Cost (₹)</TableHead>
                        <TableHead>Last GRN Rates</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {materialConsumption.map((material) => (
                        <TableRow key={material.id}>
                          <TableCell>
                            <div>
                              <div className="font-medium">{material.itemName}</div>
                              <div className="text-sm text-muted-foreground">{material.itemSKU}</div>
                            </div>
                          </TableCell>
                          <TableCell>{material.qtyConsumed}</TableCell>
                          <TableCell>{material.uom}</TableCell>
                          <TableCell>
                            <div className="flex items-center">
                              ₹{material.unitCost.toFixed(2)}
                              {material.isOverride && (
                                <Badge variant="secondary" className="ml-2 text-xs">
                                  Override
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell className="font-medium">₹{material.totalCost.toFixed(2)}</TableCell>
                          <TableCell>
                            <div className="text-xs">
                              {material.lastGRNRates.map((rate, index) => (
                                <div key={index}>₹{rate.toFixed(2)}</div>
                              ))}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Button variant="ghost" size="sm">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="costs" className="space-y-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Hidden Costs Grid</CardTitle>
                  <Button onClick={() => setShowCostDialog(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Cost
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {hiddenCosts.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    <DollarSign className="h-12 w-12 mx-auto mb-4" />
                    <p>No hidden costs added yet</p>
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Cost Type</TableHead>
                        <TableHead>Quantity</TableHead>
                        <TableHead>UOM</TableHead>
                        <TableHead>Rate (₹)</TableHead>
                        <TableHead>Allocation Basis</TableHead>
                        <TableHead>Total Cost (₹)</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {hiddenCosts.map((cost) => (
                        <TableRow key={cost.id}>
                          <TableCell className="font-medium">{cost.costType}</TableCell>
                          <TableCell>{cost.qty}</TableCell>
                          <TableCell>{cost.uom}</TableCell>
                          <TableCell>₹{cost.rate.toFixed(2)}</TableCell>
                          <TableCell>
                            <Badge variant="outline">{cost.allocationBasis}</Badge>
                          </TableCell>
                          <TableCell className="font-medium">₹{cost.totalCost.toFixed(2)}</TableCell>
                          <TableCell>
                            <Button variant="ghost" size="sm">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="summary" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Calculator className="mr-2 h-5 w-5" />
                    Cost Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Total Material Cost:</span>
                    <span className="font-medium">₹{totals.totalMaterialCost.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Total Hidden Cost:</span>
                    <span className="font-medium">₹{totals.totalHiddenCost.toFixed(2)}</span>
                  </div>
                  <Separator />
                  <div className="flex justify-between items-center text-lg font-semibold">
                    <span>Total Batch Cost:</span>
                    <span>₹{totals.totalBatchCost.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center text-lg font-semibold text-blue-600">
                    <span>Unit Cost:</span>
                    <span>₹{totals.unitCost.toFixed(2)}</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <FileText className="mr-2 h-5 w-5" />
                    PR Linkage
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-muted-foreground">
                    <p>PR linkage will be shown here</p>
                    <p className="text-sm">Based on KPO allocation</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Dialogs */}
        <Dialog open={showOutputDialog} onOpenChange={setShowOutputDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Finished Output</DialogTitle>
              <DialogDescription>Add a finished item to this production batch</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Finished Item *</Label>
                <Select
                  value={newOutput.itemId}
                  onValueChange={(value) => setNewOutput({ ...newOutput, itemId: value })}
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
              <div className="space-y-2">
                <Label>Produced Quantity *</Label>
                <Input
                  type="number"
                  min="1"
                  value={newOutput.producedQty}
                  onChange={(e) => setNewOutput({ ...newOutput, producedQty: Number.parseInt(e.target.value) || 1 })}
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowOutputDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddOutput}>Add Output</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={showMaterialDialog} onOpenChange={setShowMaterialDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Material Consumption</DialogTitle>
              <DialogDescription>Add raw material consumption for this batch</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Raw Material *</Label>
                <Select
                  value={newMaterial.itemId}
                  onValueChange={(value) => {
                    const selectedItem = mockRawMaterials.find((item) => item.id === value)
                    const avgRate = selectedItem
                      ? selectedItem.lastGRNRates.reduce((sum, rate) => sum + rate, 0) /
                        selectedItem.lastGRNRates.length
                      : 0
                    setNewMaterial({ ...newMaterial, itemId: value, unitCost: avgRate })
                  }}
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
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Quantity Consumed *</Label>
                  <Input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={newMaterial.qtyConsumed}
                    onChange={(e) =>
                      setNewMaterial({ ...newMaterial, qtyConsumed: Number.parseFloat(e.target.value) || 1 })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>Unit Cost (₹)</Label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={newMaterial.unitCost}
                    onChange={(e) =>
                      setNewMaterial({ ...newMaterial, unitCost: Number.parseFloat(e.target.value) || 0 })
                    }
                    disabled={!newMaterial.isOverride}
                  />
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="override"
                  checked={newMaterial.isOverride}
                  onChange={(e) => setNewMaterial({ ...newMaterial, isOverride: e.target.checked })}
                />
                <Label htmlFor="override">Override unit cost (use custom rate instead of GRN average)</Label>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowMaterialDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddMaterial}>Add Material</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        <Dialog open={showCostDialog} onOpenChange={setShowCostDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Hidden Cost</DialogTitle>
              <DialogDescription>Add operational costs for this production batch</DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Cost Type *</Label>
                <Select value={newCost.costType} onValueChange={(value) => setNewCost({ ...newCost, costType: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select cost type" />
                  </SelectTrigger>
                  <SelectContent>
                    {mockCostTypes.map((type) => (
                      <SelectItem key={type.id} value={type.name}>
                        {type.name} ({type.uom})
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
                    min="0.01"
                    step="0.01"
                    value={newCost.qty}
                    onChange={(e) => setNewCost({ ...newCost, qty: Number.parseFloat(e.target.value) || 1 })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Rate (₹) *</Label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={newCost.rate}
                    onChange={(e) => setNewCost({ ...newCost, rate: Number.parseFloat(e.target.value) || 0 })}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Allocation Basis *</Label>
                <Select
                  value={newCost.allocationBasis}
                  onValueChange={(value: any) => setNewCost({ ...newCost, allocationBasis: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PerBatch">Per Batch</SelectItem>
                    <SelectItem value="PerUnit">Per Unit</SelectItem>
                    <SelectItem value="PerTime">Per Time</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setShowCostDialog(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddCost}>Add Cost</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center gap-4">
        <SidebarTrigger />
        <Separator orientation="vertical" className="h-6" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Production Entry</h1>
          <p className="text-muted-foreground">Record batch production with cost calculations</p>
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by batch ID or item..."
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
              <SelectItem value="Draft">Draft</SelectItem>
              <SelectItem value="Submitted">Submitted</SelectItem>
              <SelectItem value="Approved">Approved</SelectItem>
              <SelectItem value="Posted">Posted</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button onClick={() => setCurrentView("create")}>
          <Plus className="h-4 w-4 mr-2" />
          Create Production Entry
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Production Entries ({filteredEntries.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Batch ID</TableHead>
                <TableHead>Finished Product</TableHead>
                <TableHead>Production Date</TableHead>
                <TableHead>Produced Qty</TableHead>
                <TableHead>Total Batch Cost</TableHead>
                <TableHead>Unit Cost</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredEntries.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="font-medium">{entry.batchId}</TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{entry.finishedOutputs[0]?.itemName}</div>
                      <div className="text-sm text-muted-foreground">{entry.finishedOutputs[0]?.itemSKU}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      {entry.productionDate}
                    </div>
                  </TableCell>
                  <TableCell>
                    {entry.finishedOutputs[0]?.producedQty} {entry.finishedOutputs[0]?.uom}
                  </TableCell>
                  <TableCell className="font-medium">₹{entry.totalBatchCost.toFixed(2)}</TableCell>
                  <TableCell className="font-medium text-blue-600">₹{entry.unitCost.toFixed(2)}</TableCell>
                  <TableCell>
                    <Badge variant={getStatusBadgeVariant(entry.status)}>{entry.status}</Badge>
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
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
