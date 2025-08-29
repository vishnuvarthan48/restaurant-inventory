"use client"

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { ChefHat, Plus, Edit, Trash2, Search, Filter, Clock, Package } from 'lucide-react'

// Sample data for finished items
const finishedItems = [
  {
    id: 1,
    name: "Chicken Biryani",
    sku: "CBR001",
    categoryId: 5,
    categoryName: "Main Course",
    baseUOM: "PCS",
    shelfLife: 4, // hours
    active: true,
    description: "Signature chicken biryani with basmati rice",
    preparationTime: 45, // minutes
    servingSize: 1,
    allergens: ["Dairy", "Nuts"],
    createdDate: "2024-01-15"
  },
  {
    id: 2,
    name: "Mutton Curry",
    sku: "MC001",
    categoryId: 5,
    categoryName: "Main Course", 
    baseUOM: "PCS",
    shelfLife: 6,
    active: true,
    description: "Traditional mutton curry with spices",
    preparationTime: 60,
    servingSize: 1,
    allergens: ["Dairy"],
    createdDate: "2024-01-16"
  },
  {
    id: 3,
    name: "Chocolate Cake Slice",
    sku: "CCS001",
    categoryId: 6,
    categoryName: "Desserts",
    baseUOM: "PCS",
    shelfLife: 24,
    active: true,
    description: "Rich chocolate cake slice",
    preparationTime: 15,
    servingSize: 1,
    allergens: ["Dairy", "Eggs", "Gluten"],
    createdDate: "2024-01-17"
  },
  {
    id: 4,
    name: "Fresh Lime Soda",
    sku: "FLS001",
    categoryId: 7,
    categoryName: "Beverages",
    baseUOM: "PCS",
    shelfLife: 2,
    active: true,
    description: "Refreshing lime soda",
    preparationTime: 5,
    servingSize: 1,
    allergens: [],
    createdDate: "2024-01-18"
  }
]

const categories = [
  { id: 5, name: "Main Course", code: "MAIN" },
  { id: 6, name: "Desserts", code: "DESS" },
  { id: 7, name: "Beverages", code: "BEV" },
  { id: 8, name: "Appetizers", code: "APP" },
  { id: 9, name: "Sides", code: "SIDE" }
]

const uoms = [
  { id: 5, code: "PCS", name: "Pieces" },
  { id: 3, code: "LTR", name: "Liter" },
  { id: 4, code: "ML", name: "Milliliter" },
  { id: 10, code: "BOWL", name: "Bowl" },
  { id: 11, code: "PLATE", name: "Plate" }
]

const commonAllergens = [
  "Dairy", "Eggs", "Gluten", "Nuts", "Peanuts", "Soy", "Shellfish", "Fish"
]

export default function FinishedItemsPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<any>(null)
  const [activeTab, setActiveTab] = useState("list")
  const [searchTerm, setSearchTerm] = useState("")
  const [categoryFilter, setCategoryFilter] = useState("all")
  
  // Form state
  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    categoryId: "",
    baseUOM: "",
    shelfLife: "",
    active: true,
    description: "",
    preparationTime: "",
    servingSize: "1",
    allergens: [] as string[]
  })

  const handleEdit = (item: any) => {
    setEditingItem(item)
    setFormData({
      name: item.name,
      sku: item.sku,
      categoryId: item.categoryId.toString(),
      baseUOM: item.baseUOM,
      shelfLife: item.shelfLife.toString(),
      active: item.active,
      description: item.description,
      preparationTime: item.preparationTime.toString(),
      servingSize: item.servingSize.toString(),
      allergens: item.allergens || []
    })
    setIsDialogOpen(true)
  }

  const handleAdd = () => {
    setEditingItem(null)
    setFormData({
      name: "",
      sku: "",
      categoryId: "",
      baseUOM: "",
      shelfLife: "",
      active: true,
      description: "",
      preparationTime: "",
      servingSize: "1",
      allergens: []
    })
    setIsDialogOpen(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log("Finished item submitted:", formData)
    setIsDialogOpen(false)
  }

  const handleAllergenToggle = (allergen: string) => {
    setFormData(prev => ({
      ...prev,
      allergens: prev.allergens.includes(allergen)
        ? prev.allergens.filter(a => a !== allergen)
        : [...prev.allergens, allergen]
    }))
  }

  const filteredItems = finishedItems.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.sku.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = categoryFilter === "all" || item.categoryId.toString() === categoryFilter
    
    return matchesSearch && matchesCategory
  })

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center gap-4">
        <SidebarTrigger />
        <Separator orientation="vertical" className="h-6" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Finished Items</h1>
          <p className="text-muted-foreground">
            Manage finished products, dishes, and menu items
          </p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="list">All Items</TabsTrigger>
          <TabsTrigger value="menu">Menu Items</TabsTrigger>
          <TabsTrigger value="stats">Statistics</TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="space-y-4">
          {/* Stats Cards */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Items</CardTitle>
                <ChefHat className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{finishedItems.length}</div>
                <p className="text-xs text-muted-foreground">Finished products</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Items</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {finishedItems.filter(i => i.active).length}
                </div>
                <p className="text-xs text-muted-foreground">Currently available</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Avg Prep Time</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {Math.round(finishedItems.reduce((acc, i) => acc + i.preparationTime, 0) / finishedItems.length)}
                </div>
                <p className="text-xs text-muted-foreground">Minutes</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Categories</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{categories.length}</div>
                <p className="text-xs text-muted-foreground">Item categories</p>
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
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Items Table */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Finished Items</CardTitle>
                  <CardDescription>
                    All finished products and menu items
                  </CardDescription>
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
                    <TableHead>UOM</TableHead>
                    <TableHead>Shelf Life</TableHead>
                    <TableHead>Prep Time</TableHead>
                    <TableHead>Allergens</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <ChefHat className="h-4 w-4" />
                          {item.name}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{item.sku}</Badge>
                      </TableCell>
                      <TableCell>{item.categoryName}</TableCell>
                      <TableCell>{item.baseUOM}</TableCell>
                      <TableCell>{item.shelfLife}h</TableCell>
                      <TableCell>{item.preparationTime}m</TableCell>
                      <TableCell>
                        <div className="flex gap-1 flex-wrap">
                          {item.allergens.slice(0, 2).map(allergen => (
                            <Badge key={allergen} variant="outline" className="text-xs">
                              {allergen}
                            </Badge>
                          ))}
                          {item.allergens.length > 2 && (
                            <Badge variant="outline" className="text-xs">
                              +{item.allergens.length - 2}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {item.active ? (
                          <Badge variant="secondary" className="bg-green-100 text-green-800">Active</Badge>
                        ) : (
                          <Badge variant="secondary" className="bg-red-100 text-red-800">Inactive</Badge>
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

        <TabsContent value="menu" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {finishedItems.filter(i => i.active).map((item) => (
              <Card key={item.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{item.name}</CardTitle>
                    <Badge variant="outline">{item.categoryName}</Badge>
                  </div>
                  <CardDescription>{item.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Prep Time:</span>
                      <span className="font-medium">{item.preparationTime} min</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Shelf Life:</span>
                      <span className="font-medium">{item.shelfLife} hours</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Serving Size:</span>
                      <span className="font-medium">{item.servingSize} {item.baseUOM}</span>
                    </div>
                    {item.allergens.length > 0 && (
                      <div>
                        <span className="text-muted-foreground">Allergens:</span>
                        <div className="flex gap-1 flex-wrap mt-1">
                          {item.allergens.map(allergen => (
                            <Badge key={allergen} variant="outline" className="text-xs">
                              {allergen}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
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
                  <span className="font-bold">{finishedItems.length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Active Items:</span>
                  <span className="font-bold text-green-600">
                    {finishedItems.filter(i => i.active).length}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Average Prep Time:</span>
                  <span className="font-bold">
                    {Math.round(finishedItems.reduce((acc, i) => acc + i.preparationTime, 0) / finishedItems.length)} min
                  </span>
                </div>
                <div className="flex justify-between">
                  <span>Items with Allergens:</span>
                  <span className="font-bold">
                    {finishedItems.filter(i => i.allergens.length > 0).length}
                  </span>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Items by Category</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {categories.map(category => (
                    <div key={category.id} className="flex justify-between">
                      <span>{category.name}:</span>
                      <Badge variant="secondary">
                        {finishedItems.filter(i => i.categoryId === category.id).length}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingItem ? "Edit Finished Item" : "Add New Finished Item"}
            </DialogTitle>
            <DialogDescription>
              {editingItem 
                ? "Update the finished item details below."
                : "Create a new finished product or menu item."
              }
            </DialogDescription>
          </DialogHeader>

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
                  <Label htmlFor="category">Category</Label>
                  <Select value={formData.categoryId} onValueChange={(value) => setFormData({ ...formData, categoryId: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((category) => (
                        <SelectItem key={category.id} value={category.id.toString()}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="baseUOM">Base UOM</Label>
                  <Select value={formData.baseUOM} onValueChange={(value) => setFormData({ ...formData, baseUOM: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select UOM" />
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
                  <Label htmlFor="shelfLife">Shelf Life (hours)</Label>
                  <Input
                    id="shelfLife"
                    type="number"
                    value={formData.shelfLife}
                    onChange={(e) => setFormData({ ...formData, shelfLife: e.target.value })}
                    placeholder="0"
                    min="0"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="preparationTime">Prep Time (minutes)</Label>
                  <Input
                    id="preparationTime"
                    type="number"
                    value={formData.preparationTime}
                    onChange={(e) => setFormData({ ...formData, preparationTime: e.target.value })}
                    placeholder="0"
                    min="0"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="servingSize">Serving Size</Label>
                  <Input
                    id="servingSize"
                    type="number"
                    value={formData.servingSize}
                    onChange={(e) => setFormData({ ...formData, servingSize: e.target.value })}
                    placeholder="1"
                    min="1"
                  />
                </div>
              </div>

              <div className="grid gap-2">
                <Label>Allergens</Label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                  {commonAllergens.map(allergen => (
                    <div key={allergen} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={allergen}
                        checked={formData.allergens.includes(allergen)}
                        onChange={() => handleAllergenToggle(allergen)}
                        className="rounded"
                      />
                      <Label htmlFor={allergen} className="text-sm">
                        {allergen}
                      </Label>
                    </div>
                  ))}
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
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">
                {editingItem ? "Update Item" : "Create Item"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
