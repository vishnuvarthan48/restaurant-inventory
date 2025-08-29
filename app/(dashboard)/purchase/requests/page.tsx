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
import { Plus, Search, Edit, Trash2, Eye, Download, Send, Star, Package, ShoppingCart, ArrowLeft } from "lucide-react"
import { toast } from "sonner"

interface PRLineItem {
  id: string
  itemId: string
  itemName: string
  itemCode: string
  category: string
  uom: string
  requestedQty: number
  remarks?: string
  isFavorite?: boolean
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
}

interface Profile {
  id: string
  name: string
  type: "Purchase" | "Production"
  orgUnitId: string
  orgUnitName: string
  isActive: boolean
  createdDate: string
  itemCount: number
  items: ProfileItem[]
}

interface ProfileItem {
  id: string
  itemId: string
  itemName: string
  itemCode: string
  category: string
  uomId: string
  uomName: string
  quantities: {
    monday: number
    tuesday: number
    wednesday: number
    thursday: number
    friday: number
    saturday: number
    sunday: number
  }
  remarks?: string
}

const mockOrgUnits = [
  { id: "1", name: "Main Kitchen", code: "MK001" },
  { id: "2", name: "Pastry Section", code: "PS002" },
  { id: "3", name: "Bar & Beverages", code: "BB003" },
  { id: "4", name: "Banquet Hall", code: "BH004" },
  { id: "5", name: "Room Service", code: "RS005" },
]

const mockWarehouses = [
  { id: "1", name: "Main Warehouse", code: "MW001" },
  { id: "2", name: "Cold Storage", code: "CS002" },
  { id: "3", name: "Dry Storage", code: "DS003" },
  { id: "4", name: "Beverage Storage", code: "BS004" },
  { id: "5", name: "Equipment Storage", code: "ES005" },
]

const mockItems = [
  {
    id: "1",
    name: "Tomatoes",
    code: "VEG001",
    category: "Vegetables",
    uoms: ["kg", "g", "piece"],
    currentStock: 25,
    reorderLevel: 10,
    unitPrice: 45.5,
  },
  {
    id: "2",
    name: "Chicken Breast",
    code: "MEAT001",
    category: "Meat",
    uoms: ["kg", "g", "piece"],
    currentStock: 15,
    reorderLevel: 5,
    unitPrice: 280.0,
  },
  {
    id: "3",
    name: "Milk",
    code: "DAIRY001",
    category: "Dairy",
    uoms: ["liter", "ml", "bottle"],
    currentStock: 50,
    reorderLevel: 20,
    unitPrice: 55.0,
  },
  {
    id: "4",
    name: "Basmati Rice",
    code: "GRAIN001",
    category: "Grains",
    uoms: ["kg", "g", "bag"],
    currentStock: 100,
    reorderLevel: 25,
    unitPrice: 120.0,
  },
  {
    id: "5",
    name: "Olive Oil",
    code: "OIL001",
    category: "Oils",
    uoms: ["liter", "ml", "bottle"],
    currentStock: 8,
    reorderLevel: 15,
    unitPrice: 450.0,
  },
  {
    id: "6",
    name: "Onions",
    code: "VEG002",
    category: "Vegetables",
    uoms: ["kg", "g", "piece"],
    currentStock: 30,
    reorderLevel: 12,
    unitPrice: 35.0,
  },
  {
    id: "7",
    name: "Flour",
    code: "GRAIN002",
    category: "Grains",
    uoms: ["kg", "g", "bag"],
    currentStock: 75,
    reorderLevel: 20,
    unitPrice: 40.0,
  },
  {
    id: "8",
    name: "Salt",
    code: "SPICE001",
    category: "Spices",
    uoms: ["kg", "g", "packet"],
    currentStock: 20,
    reorderLevel: 5,
    unitPrice: 25.0,
  },
]

const mockProfiles: Profile[] = [
  {
    id: "1",
    name: "Daily Kitchen Essentials",
    type: "Purchase",
    orgUnitId: "1",
    orgUnitName: "Main Kitchen",
    isActive: true,
    createdDate: "2024-01-10",
    itemCount: 3,
    items: [
      {
        id: "1",
        itemId: "1",
        itemName: "Tomatoes",
        itemCode: "VEG001",
        category: "Vegetables",
        uomId: "1",
        uomName: "kg",
        quantities: {
          monday: 15,
          tuesday: 12,
          wednesday: 18,
          thursday: 14,
          friday: 20,
          saturday: 25,
          sunday: 22,
        },
        remarks: "Fresh tomatoes for daily cooking",
      },
      {
        id: "2",
        itemId: "2",
        itemName: "Chicken Breast",
        itemCode: "MEAT001",
        category: "Meat",
        uomId: "1",
        uomName: "kg",
        quantities: {
          monday: 8,
          tuesday: 6,
          wednesday: 10,
          thursday: 7,
          friday: 12,
          saturday: 15,
          sunday: 14,
        },
        remarks: "Premium quality chicken",
      },
      {
        id: "3",
        itemId: "3",
        itemName: "Milk",
        itemCode: "DAIRY001",
        category: "Dairy",
        uomId: "4",
        uomName: "liter",
        quantities: {
          monday: 25,
          tuesday: 20,
          wednesday: 30,
          thursday: 22,
          friday: 35,
          saturday: 40,
          sunday: 38,
        },
        remarks: "Fresh milk for beverages and cooking",
      },
    ],
  },
  {
    id: "2",
    name: "Weekend Special Menu",
    type: "Purchase",
    orgUnitId: "1",
    orgUnitName: "Main Kitchen",
    isActive: true,
    createdDate: "2024-01-12",
    itemCount: 2,
    items: [
      {
        id: "4",
        itemId: "4",
        itemName: "Basmati Rice",
        itemCode: "GRAIN001",
        category: "Grains",
        uomId: "1",
        uomName: "kg",
        quantities: {
          monday: 5,
          tuesday: 5,
          wednesday: 5,
          thursday: 5,
          friday: 8,
          saturday: 12,
          sunday: 10,
        },
        remarks: "Premium basmati for weekend specials",
      },
      {
        id: "5",
        itemId: "5",
        itemName: "Olive Oil",
        itemCode: "OIL001",
        category: "Oils",
        uomId: "4",
        uomName: "liter",
        quantities: {
          monday: 1,
          tuesday: 1,
          wednesday: 1,
          thursday: 1,
          friday: 2,
          saturday: 3,
          sunday: 2,
        },
        remarks: "Extra virgin olive oil",
      },
    ],
  },
  {
    id: "3",
    name: "Pastry Daily Requirements",
    type: "Purchase",
    orgUnitId: "2",
    orgUnitName: "Pastry Section",
    isActive: true,
    createdDate: "2024-01-08",
    itemCount: 2,
    items: [
      {
        id: "6",
        itemId: "3",
        itemName: "Milk",
        itemCode: "DAIRY001",
        category: "Dairy",
        uomId: "4",
        uomName: "liter",
        quantities: {
          monday: 15,
          tuesday: 12,
          wednesday: 18,
          thursday: 14,
          friday: 20,
          saturday: 25,
          sunday: 22,
        },
        remarks: "For pastry and dessert preparation",
      },
      {
        id: "7",
        itemId: "7",
        itemName: "Flour",
        itemCode: "GRAIN002",
        category: "Grains",
        uomId: "1",
        uomName: "kg",
        quantities: {
          monday: 10,
          tuesday: 8,
          wednesday: 12,
          thursday: 9,
          friday: 15,
          saturday: 18,
          sunday: 16,
        },
        remarks: "All-purpose flour for baking",
      },
    ],
  },
]

const mockPRs: PurchaseRequest[] = [
  {
    id: "1",
    prNumber: "PR-2024-001",
    requestDate: "2024-01-15",
    requestedByOrgUnit: "Main Kitchen",
    deliveryWarehouse: "Main Warehouse",
    requiredByDate: "2024-01-20",
    priority: "High",
    status: "Draft",
    lineItems: [],
  },
  {
    id: "2",
    prNumber: "PR-2024-002",
    requestDate: "2024-01-16",
    requestedByOrgUnit: "Pastry Section",
    deliveryWarehouse: "Cold Storage",
    requiredByDate: "2024-01-18",
    priority: "Medium",
    status: "Pending Approval",
    lineItems: [],
  },
]

export default function PurchaseRequestsPage() {
  const [prs, setPRs] = useState<PurchaseRequest[]>(mockPRs)
  const [profiles] = useState<Profile[]>(mockProfiles)
  const [currentView, setCurrentView] = useState<"list" | "create">("list")
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [itemSearchTerm, setItemSearchTerm] = useState("")
  const [showProfiles, setShowProfiles] = useState(false)
  const [selectedProfile, setSelectedProfile] = useState<string>("")

  // Form states
  const [formData, setFormData] = useState({
    requestedByOrgUnit: "",
    deliveryWarehouse: "",
    requiredByDate: "",
    priority: "Medium",
    remarks: "",
  })

  const [lineItems, setLineItems] = useState<PRLineItem[]>([])

  // Track selected UOM for each item
  const [selectedUOMs, setSelectedUOMs] = useState<{ [itemId: string]: string }>({})

  const handleAddItem = (item: (typeof mockItems)[0]) => {
    if (!formData.requestedByOrgUnit) {
      toast.error("Please select an organization unit first")
      return
    }

    const selectedUOM = selectedUOMs[item.id] || item.uoms[0]
    const existingItemIndex = lineItems.findIndex((li) => li.itemId === item.id && li.uom === selectedUOM)

    if (existingItemIndex >= 0) {
      // Update existing item quantity
      const updatedItems = [...lineItems]
      updatedItems[existingItemIndex].requestedQty += 1
      setLineItems(updatedItems)
      toast.success(`Updated ${item.name} quantity`)
    } else {
      // Add new item
      const newLineItem: PRLineItem = {
        id: Date.now().toString() + Math.random(),
        itemId: item.id,
        itemName: item.name,
        itemCode: item.code,
        category: item.category,
        uom: selectedUOM,
        requestedQty: 1,
        isFavorite: false,
      }

      setLineItems([...lineItems, newLineItem])
      toast.success(`Added ${item.name} to purchase request`)
    }
  }

  const getCurrentDayOfWeek = (): keyof ProfileItem["quantities"] => {
    const days: (keyof ProfileItem["quantities"])[] = [
      "sunday",
      "monday",
      "tuesday",
      "wednesday",
      "thursday",
      "friday",
      "saturday",
    ]
    return days[new Date().getDay()]
  }

  const getProfileItems = () => {
    if (!formData.requestedByOrgUnit || !selectedProfile) return []

    const orgUnit = mockOrgUnits.find((unit) => unit.name === formData.requestedByOrgUnit)
    if (!orgUnit) return []

    const profile = profiles.find((p) => p.id === selectedProfile && p.orgUnitId === orgUnit.id && p.isActive)
    if (!profile) return []

    const currentDay = getCurrentDayOfWeek()

    return profile.items.map((item) => ({
      id: item.id,
      orgUnitId: profile.orgUnitId,
      orgUnitName: profile.orgUnitName,
      itemId: item.itemId,
      itemName: item.itemName,
      itemCode: item.itemCode,
      uomId: item.uomId,
      uomName: item.uomName,
      defaultQty: item.quantities[currentDay],
      remarks: item.remarks,
      isActive: true,
      profileName: profile.name,
      dayWiseQuantities: item.quantities,
    }))
  }

  const handleAddItemFromProfile = (profileItem: ReturnType<typeof getProfileItems>[0]) => {
    if (!formData.requestedByOrgUnit) {
      toast.error("Please select an organization unit first")
      return
    }

    const item = mockItems.find((item) => item.id === profileItem.itemId)
    if (!item) return

    const existingItemIndex = lineItems.findIndex(
      (li) => li.itemId === profileItem.itemId && li.uom === profileItem.uomName,
    )

    if (existingItemIndex >= 0) {
      const updatedItems = [...lineItems]
      updatedItems[existingItemIndex].requestedQty += profileItem.defaultQty
      setLineItems(updatedItems)
      toast.success(`Updated ${profileItem.itemName} quantity`)
    } else {
      const newLineItem: PRLineItem = {
        id: Date.now().toString() + Math.random(),
        itemId: profileItem.itemId,
        itemName: profileItem.itemName,
        itemCode: profileItem.itemCode,
        category: item.category,
        uom: profileItem.uomName,
        requestedQty: profileItem.defaultQty,
        remarks: profileItem.remarks,
        isFavorite: false,
      }

      setLineItems([...lineItems, newLineItem])
      toast.success(`Added ${profileItem.itemName} from profile`)
    }
  }

  const handleAddAllProfileItems = () => {
    if (!formData.requestedByOrgUnit) {
      toast.error("Please select an organization unit first")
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
      const item = mockItems.find((item) => item.id === profileItem.itemId)
      if (!item) return

      const existingItemIndex = lineItems.findIndex(
        (li) => li.itemId === profileItem.itemId && li.uom === profileItem.uomName,
      )

      if (existingItemIndex >= 0) {
        const updatedItems = [...lineItems]
        updatedItems[existingItemIndex].requestedQty += profileItem.defaultQty
        setLineItems(updatedItems)
        updatedCount++
      } else {
        const newLineItem: PRLineItem = {
          id: Date.now().toString() + Math.random(),
          itemId: profileItem.itemId,
          itemName: profileItem.itemName,
          itemCode: profileItem.itemCode,
          category: item.category,
          uom: profileItem.uomName,
          requestedQty: profileItem.defaultQty,
          remarks: profileItem.remarks,
          isFavorite: false,
        }

        setLineItems((prev) => [...prev, newLineItem])
        addedCount++
      }
    })

    toast.success(`Added ${addedCount} new items and updated ${updatedCount} existing items from profile`)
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
    toast.success("Item removed from purchase request")
  }

  const handleUpdateRemarks = (itemId: string, remarks: string) => {
    setLineItems(lineItems.map((item) => (item.id === itemId ? { ...item, remarks } : item)))
  }

  const handleSubmitPR = (action: "draft" | "submit") => {
    if (!formData.requestedByOrgUnit || !formData.deliveryWarehouse || lineItems.length === 0) {
      toast.error("Please fill all required fields and add at least one line item")
      return
    }

    const newPR: PurchaseRequest = {
      id: Date.now().toString(),
      prNumber: `PR-2024-${String(prs.length + 1).padStart(3, "0")}`,
      requestDate: new Date().toISOString().split("T")[0],
      requestedByOrgUnit: formData.requestedByOrgUnit,
      deliveryWarehouse: formData.deliveryWarehouse,
      requiredByDate: formData.requiredByDate,
      priority: formData.priority,
      status: action === "draft" ? "Draft" : "Pending Approval",
      remarks: formData.remarks,
      lineItems: lineItems,
    }

    setPRs([...prs, newPR])
    setCurrentView("list")
    setFormData({
      requestedByOrgUnit: "",
      deliveryWarehouse: "",
      requiredByDate: "",
      priority: "Medium",
      remarks: "",
    })
    setLineItems([])
    setSelectedUOMs({})

    toast.success(`Purchase Request ${action === "draft" ? "saved as draft" : "submitted for approval"} successfully`)
  }

  const filteredPRs = prs.filter((pr) => {
    const matchesSearch =
      pr.prNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      pr.requestedByOrgUnit.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || pr.status.toLowerCase() === statusFilter.toLowerCase()
    return matchesSearch && matchesStatus
  })

  const filteredItems = mockItems.filter(
    (item) =>
      item.name.toLowerCase().includes(itemSearchTerm.toLowerCase()) ||
      item.code.toLowerCase().includes(itemSearchTerm.toLowerCase()) ||
      item.category.toLowerCase().includes(itemSearchTerm.toLowerCase()),
  )

  const filteredProfileItems = showProfiles
    ? getProfileItems().filter(
        (item) =>
          item.itemName.toLowerCase().includes(itemSearchTerm.toLowerCase()) ||
          item.itemCode.toLowerCase().includes(itemSearchTerm.toLowerCase()),
      )
    : []

  const getAvailableProfiles = () => {
    if (!formData.requestedByOrgUnit) return []

    const orgUnit = mockOrgUnits.find((unit) => unit.name === formData.requestedByOrgUnit)
    if (!orgUnit) return []

    return profiles.filter((p) => p.orgUnitId === orgUnit.id && p.type === "Purchase" && p.isActive)
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      Draft: "outline",
      "Pending Approval": "secondary",
      Approved: "default",
      Rejected: "destructive",
    }
    return <Badge variant={variants[status] || "outline"}>{status}</Badge>
  }

  const getPriorityBadge = (priority: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      High: "destructive",
      Medium: "secondary",
      Low: "outline",
    }
    return <Badge variant={variants[priority] || "outline"}>{priority}</Badge>
  }

  const getStockBadge = (currentStock: number, reorderLevel: number) => {
    if (currentStock === 0) {
      return <Badge variant="destructive">Out of Stock</Badge>
    } else if (currentStock <= reorderLevel) {
      return <Badge variant="secondary">Low Stock</Badge>
    } else {
      return <Badge variant="outline">In Stock</Badge>
    }
  }

  const getTotalQuantity = () => {
    return lineItems.reduce((total, item) => total + item.requestedQty, 0)
  }

  const getItemQuantityInCart = (itemId: string) => {
    const items = lineItems.filter((li) => li.itemId === itemId)
    return items.reduce((total, item) => total + item.requestedQty, 0)
  }

  const handleUOMChange = (itemId: string, uom: string) => {
    setSelectedUOMs((prev) => ({
      ...prev,
      [itemId]: uom,
    }))
  }

  if (currentView === "create") {
    return (
      <div className="space-y-4 p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button variant="ghost" onClick={() => setCurrentView("list")}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Purchase Requests
            </Button>
            <div>
              <h2 className="text-3xl font-bold tracking-tight">Create Purchase Request</h2>
              <p className="text-muted-foreground">Create a new purchase request by selecting items and quantities</p>
            </div>
          </div>
          <div className="flex space-x-2">
            <Button variant="outline" onClick={() => handleSubmitPR("draft")}>
              Save as Draft
            </Button>
            <Button onClick={() => handleSubmitPR("submit")}>
              <Send className="mr-2 h-4 w-4" />
              Submit for Approval
            </Button>
          </div>
        </div>

        <div className="space-y-4">
          {/* Header Information */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Request Information</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label>PR Number</Label>
                  <Input value={`PR-2024-${String(prs.length + 1).padStart(3, "0")}`} disabled />
                </div>
                <div className="space-y-2">
                  <Label>Request Date</Label>
                  <Input value={new Date().toISOString().split("T")[0]} disabled />
                </div>
                <div className="space-y-2">
                  <Label>Priority</Label>
                  <Select
                    value={formData.priority}
                    onValueChange={(value) => setFormData({ ...formData, priority: value })}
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
                  <Label>Required By Date</Label>
                  <Input
                    type="date"
                    value={formData.requiredByDate}
                    onChange={(e) => setFormData({ ...formData, requiredByDate: e.target.value })}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div className="space-y-2">
                  <Label>Requested By Org Unit *</Label>
                  <Select
                    value={formData.requestedByOrgUnit}
                    onValueChange={(value) => {
                      setFormData({ ...formData, requestedByOrgUnit: value })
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
                  <Label>Delivery Warehouse *</Label>
                  <Select
                    value={formData.deliveryWarehouse}
                    onValueChange={(value) => setFormData({ ...formData, deliveryWarehouse: value })}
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
                  placeholder="Enter any additional remarks for this purchase request"
                  value={formData.remarks}
                  onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                />
              </div>
            </CardContent>
          </Card>

          {/* Dual Panel Layout */}
          <div className="grid grid-cols-2 gap-4 h-[calc(100vh-400px)]">
            {/* Left Panel - Added Items */}
            <Card className="flex flex-col">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg flex items-center">
                    <ShoppingCart className="mr-2 h-5 w-5" />
                    Added Items ({lineItems.length})
                  </CardTitle>
                  <div className="text-sm text-muted-foreground">Total Qty: {getTotalQuantity()}</div>
                </div>
              </CardHeader>
              <CardContent className="flex-1 overflow-hidden">
                {lineItems.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                    <Package className="h-12 w-12 mb-4" />
                    <p className="text-lg font-medium">No items added yet</p>
                    <p className="text-sm">Search and add items from the right panel</p>
                  </div>
                ) : (
                  <div className="space-y-2 overflow-y-auto h-full">
                    {lineItems.map((item) => (
                      <div key={item.id} className="border rounded-lg p-3 space-y-2">
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <div className="font-medium">{item.itemName}</div>
                            <div className="text-sm text-muted-foreground">
                              {item.itemCode} • {item.category}
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Button variant="ghost" size="sm" onClick={() => handleRemoveItem(item.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <div className="space-y-1">
                            <Label className="text-xs">Quantity ({item.uom})</Label>
                            <Input
                              type="number"
                              min="1"
                              step="0.01"
                              value={item.requestedQty}
                              onChange={(e) => handleUpdateQuantity(item.id, Number.parseFloat(e.target.value) || 0)}
                              className="h-8"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label className="text-xs">UOM</Label>
                            <div className="h-8 px-3 py-1 bg-muted rounded-md text-sm flex items-center">
                              {item.uom}
                            </div>
                          </div>
                        </div>
                        <div className="space-y-1">
                          <Label className="text-xs">Item Remarks</Label>
                          <Input
                            placeholder="Enter remarks for this item"
                            value={item.remarks || ""}
                            onChange={(e) => handleUpdateRemarks(item.id, e.target.value)}
                            className="h-8"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Right Panel - Item Search */}
            <Card className="flex flex-col">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{showProfiles ? "Profile Items" : "Search Items"}</CardTitle>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowProfiles(!showProfiles)}
                    disabled={!formData.requestedByOrgUnit}
                  >
                    {showProfiles ? (
                      <>
                        <Package className="mr-2 h-4 w-4" />
                        All Items
                      </>
                    ) : (
                      <>
                        <Star className="mr-2 h-4 w-4" />
                        Profiles
                      </>
                    )}
                  </Button>
                </div>

                {showProfiles && formData.requestedByOrgUnit && (
                  <div className="space-y-2">
                    <Label className="text-sm">Select Profile</Label>
                    <Select value={selectedProfile} onValueChange={setSelectedProfile}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a profile" />
                      </SelectTrigger>
                      <SelectContent>
                        {getAvailableProfiles().map((profile) => (
                          <SelectItem key={profile.id} value={profile.id}>
                            {profile.name} ({profile.itemCount} items)
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {selectedProfile && (
                      <div className="flex items-center justify-between">
                        <div className="text-xs text-muted-foreground">
                          Showing quantities for:{" "}
                          {getCurrentDayOfWeek().charAt(0).toUpperCase() + getCurrentDayOfWeek().slice(1)}
                        </div>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={handleAddAllProfileItems}
                          disabled={filteredProfileItems.length === 0}
                          className="text-xs bg-transparent"
                        >
                          <Plus className="h-3 w-3 mr-1" />
                          Select All
                        </Button>
                      </div>
                    )}
                  </div>
                )}

                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder={showProfiles ? "Search profile items..." : "Search by name, SKU, or category..."}
                    value={itemSearchTerm}
                    onChange={(e) => setItemSearchTerm(e.target.value)}
                    className="pl-8"
                  />
                </div>
              </CardHeader>
              <CardContent className="flex-1 overflow-hidden">
                <div className="space-y-2 overflow-y-auto h-full">
                  {showProfiles ? (
                    <>
                      {!formData.requestedByOrgUnit ? (
                        <div className="text-center py-8">
                          <Star className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                          <p className="text-muted-foreground">Please select an organization unit to view profiles.</p>
                        </div>
                      ) : !selectedProfile ? (
                        <div className="text-center py-8">
                          <Star className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                          <p className="text-muted-foreground">Please select a profile to view items.</p>
                          <p className="text-sm text-muted-foreground mt-1">
                            Available profiles: {getAvailableProfiles().length}
                          </p>
                        </div>
                      ) : filteredProfileItems.length === 0 ? (
                        <div className="text-center py-8">
                          <Star className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                          <p className="text-muted-foreground">No items found in selected profile.</p>
                        </div>
                      ) : (
                        filteredProfileItems.map((profileItem) => {
                          const item = mockItems.find((item) => item.id === profileItem.itemId)
                          if (!item) return null

                          const addedQuantity = getItemQuantityInCart(profileItem.itemId)
                          const currentDay = getCurrentDayOfWeek()

                          return (
                            <div key={profileItem.id} className="border rounded-lg p-3 bg-blue-50 border-blue-200">
                              <div className="flex items-start justify-between mb-2">
                                <div className="flex-1">
                                  <div className="font-medium flex items-center">
                                    <Star className="h-4 w-4 fill-blue-400 text-blue-400 mr-1" />
                                    {profileItem.itemName}
                                  </div>
                                  <div className="text-sm text-muted-foreground">
                                    {profileItem.itemCode} • {item.category}
                                  </div>
                                  <div className="text-sm font-medium text-blue-700">
                                    Today ({currentDay}): {profileItem.defaultQty} {profileItem.uomName}
                                  </div>
                                  {profileItem.remarks && (
                                    <div className="text-xs text-muted-foreground mt-1">
                                      Note: {profileItem.remarks}
                                    </div>
                                  )}

                                  <div className="mt-2 p-2 bg-white rounded border">
                                    <div className="text-xs font-medium mb-1">Weekly Quantities:</div>
                                    <div className="grid grid-cols-7 gap-1 text-xs">
                                      {Object.entries(profileItem.dayWiseQuantities).map(([day, qty]) => (
                                        <div
                                          key={day}
                                          className={`text-center p-1 rounded ${day === currentDay ? "bg-blue-100 font-medium" : "bg-gray-50"}`}
                                        >
                                          <div className="truncate">{day.slice(0, 3)}</div>
                                          <div>{qty}</div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                                <div className="text-right">
                                  {getStockBadge(item.currentStock, item.reorderLevel)}
                                  <div className="text-xs text-muted-foreground mt-1">
                                    Stock: {item.currentStock} {item.uoms[0]}
                                  </div>
                                </div>
                              </div>

                              {addedQuantity > 0 && (
                                <div className="mb-2 p-2 bg-green-50 border border-green-200 rounded text-sm text-green-700">
                                  Added: {addedQuantity} total quantity
                                </div>
                              )}

                              <div className="flex items-center justify-between">
                                <div className="text-sm text-muted-foreground">Profile: {profileItem.profileName}</div>
                                <Button
                                  size="sm"
                                  onClick={() => handleAddItemFromProfile(profileItem)}
                                  disabled={item.currentStock === 0}
                                  className="bg-blue-600 hover:bg-blue-700"
                                >
                                  <Plus className="h-4 w-4 mr-1" />
                                  Add ({profileItem.defaultQty})
                                </Button>
                              </div>
                            </div>
                          )
                        })
                      )}
                    </>
                  ) : (
                    // All Items View (existing code)
                    <>
                      {filteredItems.map((item) => {
                        const addedQuantity = getItemQuantityInCart(item.id)
                        const selectedUOM = selectedUOMs[item.id] || item.uoms[0]

                        return (
                          <div key={item.id} className="border rounded-lg p-3">
                            <div className="flex items-start justify-between mb-2">
                              <div className="flex-1">
                                <div className="font-medium">{item.name}</div>
                                <div className="text-sm text-muted-foreground">
                                  {item.code} • {item.category}
                                </div>
                                <div className="text-sm text-muted-foreground">
                                  ₹{item.unitPrice.toFixed(2)} per {item.uoms[0]}
                                </div>
                              </div>
                              <div className="text-right">
                                {getStockBadge(item.currentStock, item.reorderLevel)}
                                <div className="text-xs text-muted-foreground mt-1">
                                  Stock: {item.currentStock} {item.uoms[0]}
                                </div>
                              </div>
                            </div>

                            {addedQuantity > 0 && (
                              <div className="mb-2 p-2 bg-green-50 border border-green-200 rounded text-sm text-green-700">
                                Added: {addedQuantity} total quantity
                              </div>
                            )}

                            <div className="flex items-center justify-between">
                              <Select value={selectedUOM} onValueChange={(uom) => handleUOMChange(item.id, uom)}>
                                <SelectTrigger className="w-24 h-8">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {item.uoms.map((uom) => (
                                    <SelectItem key={uom} value={uom}>
                                      {uom}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>

                              <Button
                                size="sm"
                                onClick={() => handleAddItem(item)}
                                disabled={item.currentStock === 0 || !formData.requestedByOrgUnit}
                              >
                                <Plus className="h-4 w-4 mr-1" />
                                Add
                              </Button>
                            </div>
                          </div>
                        )
                      })}

                      {filteredItems.length === 0 && (
                        <div className="text-center py-8">
                          <Search className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                          <p className="text-muted-foreground">No items found matching your search.</p>
                        </div>
                      )}
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4 p-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Purchase Requests</h2>
          <p className="text-muted-foreground">Create and manage purchase requests for your organization</p>
        </div>
        <Button onClick={() => setCurrentView("create")}>
          <Plus className="mr-2 h-4 w-4" />
          Create Purchase Request
        </Button>
      </div>

      <div className="flex items-center space-x-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search purchase requests..."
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
            <SelectItem value="rejected">Rejected</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Purchase Requests</CardTitle>
          <CardDescription>Manage all purchase requests and their approval status</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>PR Number</TableHead>
                <TableHead>Request Date</TableHead>
                <TableHead>Requested By</TableHead>
                <TableHead>Delivery Warehouse</TableHead>
                <TableHead>Required By</TableHead>
                <TableHead>Priority</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredPRs.map((pr) => (
                <TableRow key={pr.id}>
                  <TableCell className="font-medium">{pr.prNumber}</TableCell>
                  <TableCell>{pr.requestDate}</TableCell>
                  <TableCell>{pr.requestedByOrgUnit}</TableCell>
                  <TableCell>{pr.deliveryWarehouse}</TableCell>
                  <TableCell>{pr.requiredByDate || "-"}</TableCell>
                  <TableCell>{getPriorityBadge(pr.priority)}</TableCell>
                  <TableCell>{getStatusBadge(pr.status)}</TableCell>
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
