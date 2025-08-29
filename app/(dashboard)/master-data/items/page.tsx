"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Package,
  Plus,
  Edit,
  Trash2,
  Search,
  Filter,
  Barcode,
  Scale,
  Tags,
  Percent,
  CircleDollarSign,
  Info,
} from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"

// Sample data
const items = [
  {
    id: 1,
    name: "Basmati Rice",
    sku: "BR001",
    barcode: "1234567890123",
    categoryId: 2,
    categoryName: "Vegetables",
    baseUOM: "KG",
    itemType: "Raw Material",
    active: true,
    batchTracking: true,
    expiryTracking: true,
    description: "Premium quality basmati rice",
    minStock: 10,
    maxStock: 100,
    reorderLevel: 20,
    createdDate: "2024-01-15",
  },
  {
    id: 2,
    name: "Chicken Breast",
    sku: "CB001",
    barcode: "1234567890124",
    categoryId: 1,
    categoryName: "Raw Materials",
    baseUOM: "KG",
    itemType: "Raw Material",
    active: true,
    batchTracking: true,
    expiryTracking: true,
    description: "Fresh chicken breast",
    minStock: 5,
    maxStock: 50,
    reorderLevel: 10,
    createdDate: "2024-01-16",
  },
  {
    id: 3,
    name: "Chicken Biryani",
    sku: "CBR001",
    barcode: "1234567890125",
    categoryId: 5,
    categoryName: "Main Course",
    baseUOM: "PCS",
    itemType: "Finished Product",
    active: true,
    batchTracking: false,
    expiryTracking: true,
    description: "Signature chicken biryani",
    minStock: 0,
    maxStock: 20,
    reorderLevel: 5,
    createdDate: "2024-01-17",
  },
]

const categories = [
  { id: 1, name: "Raw Materials", code: "RAW" },
  { id: 2, name: "Vegetables", code: "VEG" },
  { id: 3, name: "Leafy Vegetables", code: "LEAFY" },
  { id: 4, name: "Finished Products", code: "FIN" },
  { id: 5, name: "Main Course", code: "MAIN" },
]

const uoms = [
  { id: 1, code: "KG", name: "Kilogram" },
  { id: 2, code: "GM", name: "Gram" },
  { id: 3, code: "LTR", name: "Liter" },
  { id: 4, code: "ML", name: "Milliliter" },
  { id: 5, code: "PCS", name: "Pieces" },
]

const itemTypes = ["Raw Material", "Finished Product", "Semi-Finished", "Packaging"]

const taxHeaders = [
  {
    id: 1,
    tenantId: "UUID1",
    headerName: "GST - Domestic Supply",
    countryId: 91,
    isCompound: 0,
    isImportApplicable: 0,
    status: 1,
  },
  {
    id: 2,
    tenantId: "UUID1",
    headerName: "GST - Import Supply",
    countryId: 91,
    isCompound: 0,
    isImportApplicable: 1,
    status: 1,
  },
]

type TaxRow = {
  id: number
  tenantId: string
  parentId: number | null
  name: string
  code: string
  rate: number
  headerId: number
  description?: string
}

const taxMaster: TaxRow[] = [
  // Domestic GST group 18%
  {
    id: 201,
    tenantId: "UUID1",
    parentId: null,
    name: "GST 18%",
    code: "GST_18",
    rate: 18.0,
    headerId: 1,
    description: "Parent: Combined GST",
  },
  {
    id: 202,
    tenantId: "UUID1",
    parentId: 201,
    name: "CGST 9%",
    code: "CGST_9",
    rate: 9.0,
    headerId: 1,
    description: "Child: Central GST component",
  },
  {
    id: 203,
    tenantId: "UUID1",
    parentId: 201,
    name: "SGST 9%",
    code: "SGST_9",
    rate: 9.0,
    headerId: 1,
    description: "Child: State GST component",
  },

  // Import GST group (IGST)
  {
    id: 301,
    tenantId: "UUID1",
    parentId: null,
    name: "IGST 18%",
    code: "IGST_18",
    rate: 18.0,
    headerId: 2,
    description: "Import GST",
  },
]

function getParentTaxesByHeader(headerId: number) {
  return taxMaster.filter((t) => t.headerId === headerId && t.parentId === null)
}
function getChildTaxes(parentId: number) {
  return taxMaster.filter((t) => t.parentId === parentId)
}
function getTaxById(id: number) {
  return taxMaster.find((t) => t.id === id)
}

// UOM Conversions sample data
const uomConversions = [
  { id: 1, itemId: 1, fromUOM: "KG", toUOM: "GM", factor: 1000 },
  { id: 2, itemId: 2, fromUOM: "KG", toUOM: "GM", factor: 1000 },
  { id: 3, itemId: 1, fromUOM: "KG", toUOM: "BAG", factor: 0.1 }, // 1 KG = 0.1 BAG (10kg bag)
]

export default function ItemsPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<any>(null)
  const [activeTab, setActiveTab] = useState("list")
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  const [typeFilter, setTypeFilter] = useState("all")
  const [currentDialogTab, setCurrentDialogTab] = useState("general")

  // Form state
  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    barcode: "",
    categoryId: "none",
    baseUOM: "",
    itemType: "",
    active: true,
    batchTracking: false,
    expiryTracking: false,
    description: "",
    minStock: "",
    maxStock: "",
    reorderLevel: "",
    taxHeaderId: "none",
    taxGroupId: "none",
    selectedTaxIds: [] as number[],
  })

  const [taxPreviewBase, setTaxPreviewBase] = useState("1000")

  // UOM Conversions state
  const [conversions, setConversions] = useState<any[]>([])
  const [newConversion, setNewConversion] = useState({
    fromUOM: "",
    toUOM: "",
    factor: "",
  })

  const handleEdit = (item: any) => {
    setEditingItem(item)
    setFormData({
      name: item.name,
      sku: item.sku,
      barcode: item.barcode,
      categoryId: item.categoryId.toString(),
      baseUOM: item.baseUOM,
      itemType: item.itemType,
      active: item.active,
      batchTracking: item.batchTracking,
      expiryTracking: item.expiryTracking,
      description: item.description,
      minStock: item.minStock.toString(),
      maxStock: item.maxStock.toString(),
      reorderLevel: item.reorderLevel.toString(),
      taxHeaderId: "none",
      taxGroupId: "none",
      selectedTaxIds: [] as number[],
    })
    setConversions(uomConversions.filter((c) => c.itemId === item.id))
    setCurrentDialogTab("general")
    setIsDialogOpen(true)
  }

  const handleAdd = () => {
    setEditingItem(null)
    setFormData({
      name: "",
      sku: "",
      barcode: "",
      categoryId: "none",
      baseUOM: "",
      itemType: "",
      active: true,
      batchTracking: false,
      expiryTracking: false,
      description: "",
      minStock: "",
      maxStock: "",
      reorderLevel: "",
      taxHeaderId: "none",
      taxGroupId: "none",
      selectedTaxIds: [] as number[],
    })
    setConversions([])
    setCurrentDialogTab("general")
    setIsDialogOpen(true)
  }

  const handleAddConversion = () => {
    if (newConversion.fromUOM && newConversion.toUOM && newConversion.factor) {
      const conversion = {
        id: Date.now(),
        fromUOM: newConversion.fromUOM,
        toUOM: newConversion.toUOM,
        factor: Number.parseFloat(newConversion.factor),
      }
      setConversions([...conversions, conversion])
      setNewConversion({
        fromUOM: "",
        toUOM: "",
        factor: "",
      })
    }
  }

  const handleRemoveConversion = (id: number) => {
    setConversions(conversions.filter((c) => c.id !== id))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const submitData = {
      ...formData,
      categoryId: formData.categoryId === "none" ? "" : formData.categoryId,
      conversions: conversions,
      taxHeaderId: formData.taxHeaderId,
      taxGroupId: formData.taxGroupId,
      selectedTaxIds: formData.selectedTaxIds,
    }
    console.log("Item submitted:", submitData)
    setIsDialogOpen(false)
  }

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.sku.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = categoryFilter === "all" || item.categoryId.toString() === categoryFilter
    const matchesType = typeFilter === "all" || item.itemType === typeFilter

    return matchesSearch && matchesCategory && matchesType
  })

  const getTypeColor = (type: string) => {
    switch (type) {
      case "Raw Material":
        return "bg-blue-100 text-blue-800"
      case "Finished Product":
        return "bg-green-100 text-green-800"
      case "Semi-Finished":
        return "bg-yellow-100 text-yellow-800"
      case "Packaging":
        return "bg-purple-100 text-purple-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const handleTaxHeaderChange = (value: string) => {
    // Reset group and selected taxes on header change
    setFormData((prev) => ({ ...prev, taxHeaderId: value, taxGroupId: "none", selectedTaxIds: [] }))
  }

  const handleTaxGroupChange = (value: string) => {
    if (value === "none") {
      setFormData((prev) => ({ ...prev, taxGroupId: "none", selectedTaxIds: [] }))
      return
    }
    const parentId = Number(value)
    const children = getChildTaxes(parentId)
    // Default behavior: if children exist (CGST/SGST), preselect all children. If none, select the parent itself.
    const defaultSelection = children.length > 0 ? children.map((c) => c.id) : [parentId]
    setFormData((prev) => ({ ...prev, taxGroupId: value, selectedTaxIds: defaultSelection }))
  }

  const toggleTaxSelection = (id: number) => {
    setFormData((prev) => {
      const arr = Array.isArray(prev.selectedTaxIds) ? [...prev.selectedTaxIds] : []
      const idx = arr.indexOf(id)
      if (idx > -1) arr.splice(idx, 1)
      else arr.push(id)
      return { ...prev, selectedTaxIds: arr }
    })
  }

  const selectedTotalRate = (() => {
    const ids = Array.isArray(formData.selectedTaxIds) ? formData.selectedTaxIds : []
    return ids.reduce((sum, id) => sum + (getTaxById(id)?.rate ?? 0), 0)
  })()

  const taxPreview = (() => {
    const base = Number.parseFloat(taxPreviewBase || "0")
    const ids = Array.isArray(formData.selectedTaxIds) ? formData.selectedTaxIds : []
    const lines = ids.map((id) => {
      const t = getTaxById(id)!
      const amount = (base * t.rate) / 100
      return { id: t.id, name: t.name, rate: t.rate, amount }
    })
    const totalTax = lines.reduce((s, l) => s + l.amount, 0)
    const gross = base + totalTax
    return { base, lines, totalTax, gross }
  })()

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center gap-4">
        <SidebarTrigger />
        <Separator orientation="vertical" className="h-6" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Item Master</h1>
          <p className="text-muted-foreground">Manage inventory items with categories, UOM, and batch tracking</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="list">All Items</TabsTrigger>
          <TabsTrigger value="raw">Raw Materials</TabsTrigger>
          <TabsTrigger value="finished">Finished Products</TabsTrigger>
          <TabsTrigger value="stats">Statistics</TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="space-y-4">
          {/* Stats Cards */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Items</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{items.length}</div>
                <p className="text-xs text-muted-foreground">Inventory items</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Raw Materials</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{items.filter((i) => i.itemType === "Raw Material").length}</div>
                <p className="text-xs text-muted-foreground">Raw materials</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Finished Products</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {items.filter((i) => i.itemType === "Finished Product").length}
                </div>
                <p className="text-xs text-muted-foreground">Ready products</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Batch Tracked</CardTitle>
                <Barcode className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{items.filter((i) => i.batchTracking).length}</div>
                <p className="text-xs text-muted-foreground">With batch tracking</p>
              </CardContent>
            </Card>
          </div>

          {/* Filters */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 flex-1">
                  <Search className="h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by name or SKU..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="max-w-sm"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                    <SelectTrigger className="w-[140px]">
                      <SelectValue placeholder="Category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.id.toString()}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="w-[140px]">
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      {itemTypes.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Items Table */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>All Items</CardTitle>
                  <CardDescription>Complete inventory item master with details</CardDescription>
                </div>
                <Button onClick={handleAdd}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Item
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item Name</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Base UOM</TableHead>
                    <TableHead>Tracking</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <Package className="h-4 w-4" />
                          {item.name}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{item.sku}</Badge>
                      </TableCell>
                      <TableCell>{item.categoryName}</TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={getTypeColor(item.itemType)}>
                          {item.itemType}
                        </Badge>
                      </TableCell>
                      <TableCell>{item.baseUOM}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {item.batchTracking && (
                            <Badge variant="outline" className="text-xs">
                              Batch
                            </Badge>
                          )}
                          {item.expiryTracking && (
                            <Badge variant="outline" className="text-xs">
                              Expiry
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {item.active ? (
                          <Badge variant="secondary" className="bg-green-100 text-green-800">
                            Active
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="bg-red-100 text-red-800">
                            Inactive
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button size="sm" variant="ghost" onClick={() => handleEdit(item)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="ghost">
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
        </TabsContent>

        <TabsContent value="raw" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Raw Materials</CardTitle>
              <CardDescription>Items used in production and cooking</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item Name</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Base UOM</TableHead>
                    <TableHead>Stock Levels</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items
                    .filter((i) => i.itemType === "Raw Material")
                    .map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.name}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{item.sku}</Badge>
                        </TableCell>
                        <TableCell>{item.categoryName}</TableCell>
                        <TableCell>{item.baseUOM}</TableCell>
                        <TableCell>
                          <div className="text-xs">
                            <div>Min: {item.minStock}</div>
                            <div>Max: {item.maxStock}</div>
                            <div>Reorder: {item.reorderLevel}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Button size="sm" variant="ghost" onClick={() => handleEdit(item)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="finished" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Finished Products</CardTitle>
              <CardDescription>Ready-to-serve items and dishes</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item Name</TableHead>
                    <TableHead>SKU</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Base UOM</TableHead>
                    <TableHead>Tracking</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items
                    .filter((i) => i.itemType === "Finished Product")
                    .map((item) => (
                      <TableRow key={item.id}>
                        <TableCell className="font-medium">{item.name}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{item.sku}</Badge>
                        </TableCell>
                        <TableCell>{item.categoryName}</TableCell>
                        <TableCell>{item.baseUOM}</TableCell>
                        <TableCell>
                          <div className="flex gap-1">
                            {item.batchTracking && (
                              <Badge variant="outline" className="text-xs">
                                Batch
                              </Badge>
                            )}
                            {item.expiryTracking && (
                              <Badge variant="outline" className="text-xs">
                                Expiry
                              </Badge>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Button size="sm" variant="ghost" onClick={() => handleEdit(item)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="stats" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Item Statistics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span>Total Items:</span>
                  <span className="font-bold">{items.length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Active Items:</span>
                  <span className="font-bold text-green-600">{items.filter((i) => i.active).length}</span>
                </div>
                <div className="flex justify-between">
                  <span>With Batch Tracking:</span>
                  <span className="font-bold">{items.filter((i) => i.batchTracking).length}</span>
                </div>
                <div className="flex justify-between">
                  <span>With Expiry Tracking:</span>
                  <span className="font-bold">{items.filter((i) => i.expiryTracking).length}</span>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Items by Type</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {itemTypes.map((type) => (
                    <div key={type} className="flex justify-between">
                      <span>{type}:</span>
                      <Badge variant="secondary" className={getTypeColor(type)}>
                        {items.filter((i) => i.itemType === type).length}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Add/Edit Item Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingItem ? "Edit Item" : "Add New Item"}</DialogTitle>
            <DialogDescription>
              {editingItem
                ? "Update the item details, UOM conversions, and tracking settings."
                : "Create a new inventory item with all necessary details."}
            </DialogDescription>
          </DialogHeader>

          <Tabs value={currentDialogTab} onValueChange={setCurrentDialogTab} className="space-y-4">
            <TabsList>
              <TabsTrigger value="general">General Info</TabsTrigger>
              <TabsTrigger value="uom">UOM Conversions</TabsTrigger>
              <TabsTrigger value="tracking">Batch & Tracking</TabsTrigger>
              <TabsTrigger value="tax">Tax</TabsTrigger>
            </TabsList>

            <TabsContent value="general" className="space-y-4">
              <form onSubmit={handleSubmit}>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="grid gap-2">
                      <Label htmlFor="name">Item Name</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Enter item name"
                        required
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="sku">SKU</Label>
                      <Input
                        id="sku"
                        value={formData.sku}
                        onChange={(e) => setFormData({ ...formData, sku: e.target.value.toUpperCase() })}
                        placeholder="Enter SKU"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="grid gap-2">
                      <Label htmlFor="barcode">Barcode</Label>
                      <Input
                        id="barcode"
                        value={formData.barcode}
                        onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                        placeholder="Enter barcode"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="category">Category</Label>
                      <Select
                        value={formData.categoryId}
                        onValueChange={(value) => setFormData({ ...formData, categoryId: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">Select Category</SelectItem>
                          {categories.map((category) => (
                            <SelectItem key={category.id} value={category.id.toString()}>
                              {category.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    <div className="grid gap-2">
                      <Label htmlFor="baseUOM">Base UOM</Label>
                      <Select
                        value={formData.baseUOM}
                        onValueChange={(value) => setFormData({ ...formData, baseUOM: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select base UOM" />
                        </SelectTrigger>
                        <SelectContent>
                          {uoms.map((uom) => (
                            <SelectItem key={uom.id} value={uom.code}>
                              {uom.name} ({uom.code})
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="itemType">Item Type</Label>
                      <Select
                        value={formData.itemType}
                        onValueChange={(value) => setFormData({ ...formData, itemType: value })}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select item type" />
                        </SelectTrigger>
                        <SelectContent>
                          {itemTypes.map((type) => (
                            <SelectItem key={type} value={type}>
                              {type}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                      placeholder="Enter item description"
                      className="min-h-[80px]"
                    />
                  </div>

                  <div className="grid gap-4 md:grid-cols-3">
                    <div className="grid gap-2">
                      <Label htmlFor="minStock">Min Stock</Label>
                      <Input
                        id="minStock"
                        type="number"
                        value={formData.minStock}
                        onChange={(e) => setFormData({ ...formData, minStock: e.target.value })}
                        placeholder="0"
                        min="0"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="maxStock">Max Stock</Label>
                      <Input
                        id="maxStock"
                        type="number"
                        value={formData.maxStock}
                        onChange={(e) => setFormData({ ...formData, maxStock: e.target.value })}
                        placeholder="0"
                        min="0"
                      />
                    </div>
                    <div className="grid gap-2">
                      <Label htmlFor="reorderLevel">Reorder Level</Label>
                      <Input
                        id="reorderLevel"
                        type="number"
                        value={formData.reorderLevel}
                        onChange={(e) => setFormData({ ...formData, reorderLevel: e.target.value })}
                        placeholder="0"
                        min="0"
                      />
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch
                      id="active"
                      checked={formData.active}
                      onCheckedChange={(checked) => setFormData({ ...formData, active: checked })}
                    />
                    <Label htmlFor="active">Active</Label>
                  </div>
                </div>
              </form>
            </TabsContent>

            <TabsContent value="uom" className="space-y-4">
              <div className="border rounded-lg p-4 bg-gray-50">
                <h4 className="font-medium mb-3">Add UOM Conversion</h4>
                <div className="grid gap-4 md:grid-cols-4">
                  <div className="grid gap-2">
                    <Label>From UOM</Label>
                    <Select
                      value={newConversion.fromUOM}
                      onValueChange={(value) => setNewConversion({ ...newConversion, fromUOM: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="From" />
                      </SelectTrigger>
                      <SelectContent>
                        {uoms.map((uom) => (
                          <SelectItem key={uom.id} value={uom.code}>
                            {uom.code}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label>To UOM</Label>
                    <Select
                      value={newConversion.toUOM}
                      onValueChange={(value) => setNewConversion({ ...newConversion, toUOM: value })}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="To" />
                      </SelectTrigger>
                      <SelectContent>
                        {uoms.map((uom) => (
                          <SelectItem key={uom.id} value={uom.code}>
                            {uom.code}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-2">
                    <Label>Conversion Factor</Label>
                    <Input
                      type="number"
                      value={newConversion.factor}
                      onChange={(e) => setNewConversion({ ...newConversion, factor: e.target.value })}
                      placeholder="1.0"
                      step="0.001"
                    />
                  </div>
                  <div className="flex items-end">
                    <Button onClick={handleAddConversion} size="sm">
                      <Plus className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium mb-3">UOM Conversions ({conversions.length})</h4>
                {conversions.length > 0 ? (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>From UOM</TableHead>
                        <TableHead>To UOM</TableHead>
                        <TableHead>Factor</TableHead>
                        <TableHead>Example</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {conversions.map((conversion) => (
                        <TableRow key={conversion.id}>
                          <TableCell>{conversion.fromUOM}</TableCell>
                          <TableCell>{conversion.toUOM}</TableCell>
                          <TableCell>{conversion.factor}</TableCell>
                          <TableCell className="text-sm text-muted-foreground">
                            1 {conversion.fromUOM} = {conversion.factor} {conversion.toUOM}
                          </TableCell>
                          <TableCell>
                            <Button size="sm" variant="ghost" onClick={() => handleRemoveConversion(conversion.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Scale className="h-8 w-8 mx-auto mb-2" />
                    <p>No UOM conversions added yet</p>
                  </div>
                )}
              </div>
            </TabsContent>

            <TabsContent value="tracking" className="space-y-4">
              <div className="space-y-6">
                <div className="space-y-4">
                  <h4 className="font-medium">Tracking Settings</h4>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <div className="font-medium">Batch Tracking</div>
                        <div className="text-sm text-muted-foreground">
                          Track items by batch numbers for quality control
                        </div>
                      </div>
                      <Switch
                        checked={formData.batchTracking}
                        onCheckedChange={(checked) => setFormData({ ...formData, batchTracking: checked })}
                      />
                    </div>
                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <div className="font-medium">Expiry Tracking</div>
                        <div className="text-sm text-muted-foreground">Track expiry dates for perishable items</div>
                      </div>
                      <Switch
                        checked={formData.expiryTracking}
                        onCheckedChange={(checked) => setFormData({ ...formData, expiryTracking: checked })}
                      />
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-blue-50 rounded-lg">
                  <h5 className="font-medium text-blue-900 mb-2">Tracking Information</h5>
                  <div className="text-sm text-blue-800 space-y-1">
                    <p>• Batch tracking helps in quality control and recall management</p>
                    <p>• Expiry tracking prevents serving expired items</p>
                    <p>• Both settings can be enabled for maximum traceability</p>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="tax" className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                {/* Left: Tax selection */}
                <Card className="border">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Percent className="h-4 w-4" />
                      Tax Configuration
                    </CardTitle>
                    <CardDescription>Select a tax header and group, then choose components.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-2">
                      <Label>Tax Header</Label>
                      <Select value={formData.taxHeaderId} onValueChange={handleTaxHeaderChange}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select tax header" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">Select Header</SelectItem>
                          {taxHeaders.map((h) => (
                            <SelectItem key={h.id} value={h.id.toString()}>
                              {h.headerName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <p className="text-xs text-muted-foreground">
                        Choose the applicable tax context (e.g., Domestic vs Import).
                      </p>
                    </div>

                    <div className="grid gap-2">
                      <Label>Tax Group</Label>
                      <Select
                        value={formData.taxGroupId}
                        onValueChange={handleTaxGroupChange}
                        disabled={formData.taxHeaderId === "none"}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select tax group (parent)" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">Select Group</SelectItem>
                          {formData.taxHeaderId !== "none" &&
                            getParentTaxesByHeader(Number(formData.taxHeaderId)).map((p) => (
                              <SelectItem key={p.id} value={p.id.toString()}>
                                {p.name} ({p.rate}%)
                              </SelectItem>
                            ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Child components */}
                    <div className="space-y-2">
                      <Label>Components</Label>
                      {formData.taxGroupId !== "none" ? (
                        (() => {
                          const parentId = Number(formData.taxGroupId)
                          const children = getChildTaxes(parentId)
                          const hasChildren = children.length > 0
                          const rows = hasChildren ? children : [getTaxById(parentId)!]
                          return (
                            <div className="border rounded-md">
                              <Table>
                                <TableHeader>
                                  <TableRow>
                                    <TableHead className="w-10"></TableHead>
                                    <TableHead>Tax</TableHead>
                                    <TableHead>Code</TableHead>
                                    <TableHead className="text-right">Rate (%)</TableHead>
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {rows.map((t) => (
                                    <TableRow key={t.id}>
                                      <TableCell className="w-10">
                                        <Checkbox
                                          checked={
                                            Array.isArray(formData.selectedTaxIds) &&
                                            formData.selectedTaxIds.includes(t.id)
                                          }
                                          onCheckedChange={() => toggleTaxSelection(t.id)}
                                          aria-label={"Select " + t.name}
                                        />
                                      </TableCell>
                                      <TableCell>
                                        <div className="flex items-center gap-2">
                                          <Tags className="h-4 w-4 text-muted-foreground" />
                                          <div>
                                            <div className="font-medium">{t.name}</div>
                                            {t.description && (
                                              <div className="text-xs text-muted-foreground">{t.description}</div>
                                            )}
                                          </div>
                                        </div>
                                      </TableCell>
                                      <TableCell className="text-sm text-muted-foreground">{t.code}</TableCell>
                                      <TableCell className="text-right">{t.rate.toFixed(2)}</TableCell>
                                    </TableRow>
                                  ))}
                                </TableBody>
                              </Table>
                              {!hasChildren && (
                                <div className="px-4 py-2 text-xs text-muted-foreground">
                                  This group has no components. Selecting the parent will apply the full rate.
                                </div>
                              )}
                            </div>
                          )
                        })()
                      ) : (
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Info className="h-4 w-4" />
                          Select a tax group to see its components.
                        </div>
                      )}
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="text-sm text-muted-foreground">Total selected rate</div>
                      <div className="text-base font-semibold">{selectedTotalRate.toFixed(2)}%</div>
                    </div>
                  </CardContent>
                </Card>

                {/* Right: Preview */}
                <Card className="border">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CircleDollarSign className="h-4 w-4" />
                      Tax Preview
                    </CardTitle>
                    <CardDescription>Enter a base price to preview tax breakdown.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid gap-2">
                      <Label htmlFor="taxPreviewBase">Sample Base Price</Label>
                      <Input
                        id="taxPreviewBase"
                        type="number"
                        value={taxPreviewBase}
                        onChange={(e) => setTaxPreviewBase(e.target.value)}
                        min="0"
                        step="0.01"
                        placeholder="0.00"
                      />
                    </div>

                    {formData.selectedTaxIds.length > 0 ? (
                      <div className="space-y-3">
                        <div className="flex items-center justify-between text-sm">
                          <span>Base</span>
                          <span className="font-medium">{taxPreview.base.toFixed(2)}</span>
                        </div>

                        <div className="border rounded-md">
                          <Table>
                            <TableHeader>
                              <TableRow>
                                <TableHead>Tax</TableHead>
                                <TableHead className="text-right">Rate</TableHead>
                                <TableHead className="text-right">Amount</TableHead>
                              </TableRow>
                            </TableHeader>
                            <TableBody>
                              {taxPreview.lines.map((line) => (
                                <TableRow key={line.id}>
                                  <TableCell>{line.name}</TableCell>
                                  <TableCell className="text-right">{line.rate.toFixed(2)}%</TableCell>
                                  <TableCell className="text-right">{line.amount.toFixed(2)}</TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </div>

                        <div className="flex items-center justify-between text-sm">
                          <span>Tax Total</span>
                          <span className="font-medium">{taxPreview.totalTax.toFixed(2)}</span>
                        </div>
                        <div className="flex items-center justify-between text-sm">
                          <span>Gross</span>
                          <span className="font-semibold">{taxPreview.gross.toFixed(2)}</span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Info className="h-4 w-4" />
                        Select at least one tax to see the preview.
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              <div className="rounded-md p-3 bg-amber-50 text-amber-900 text-sm">
                Tip: These mappings will be saved with the item so they can be auto-applied in purchasing and MRV.
              </div>
            </TabsContent>
          </Tabs>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>{editingItem ? "Update Item" : "Create Item"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
