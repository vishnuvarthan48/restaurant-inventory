"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Plus, Search, Edit, Trash2, Star, StarOff } from 'lucide-react'
import { toast } from "sonner"

interface PurchaseFavorite {
  id: string
  orgUnitId: string
  orgUnitName: string
  itemId: string
  itemName: string
  itemCode: string
  uomId: string
  uomName: string
  defaultQty: number
  remarks?: string
  isActive: boolean
  createdBy: string
  createdAt: string
}

const mockOrgUnits = [
  { id: "1", name: "Main Kitchen", code: "MK001" },
  { id: "2", name: "Pastry Section", code: "PS002" },
  { id: "3", name: "Bar & Beverages", code: "BB003" },
  { id: "4", name: "Banquet Hall", code: "BH004" },
  { id: "5", name: "Room Service", code: "RS005" }
]

const mockItems = [
  { 
    id: "1", 
    name: "Tomatoes", 
    code: "VEG001", 
    category: "Vegetables",
    uoms: [
      { id: "1", name: "kg" },
      { id: "2", name: "g" },
      { id: "3", name: "piece" }
    ]
  },
  { 
    id: "2", 
    name: "Chicken Breast", 
    code: "MEAT001", 
    category: "Meat",
    uoms: [
      { id: "1", name: "kg" },
      { id: "2", name: "g" },
      { id: "3", name: "piece" }
    ]
  },
  { 
    id: "3", 
    name: "Milk", 
    code: "DAIRY001", 
    category: "Dairy",
    uoms: [
      { id: "4", name: "liter" },
      { id: "5", name: "ml" },
      { id: "6", name: "bottle" }
    ]
  },
  { 
    id: "4", 
    name: "Basmati Rice", 
    code: "GRAIN001", 
    category: "Grains",
    uoms: [
      { id: "1", name: "kg" },
      { id: "2", name: "g" },
      { id: "7", name: "bag" }
    ]
  },
  { 
    id: "5", 
    name: "Olive Oil", 
    code: "OIL001", 
    category: "Oils",
    uoms: [
      { id: "4", name: "liter" },
      { id: "5", name: "ml" },
      { id: "6", name: "bottle" }
    ]
  }
]

const mockFavorites: PurchaseFavorite[] = [
  {
    id: "1",
    orgUnitId: "1",
    orgUnitName: "Main Kitchen",
    itemId: "1",
    itemName: "Tomatoes",
    itemCode: "VEG001",
    uomId: "1",
    uomName: "kg",
    defaultQty: 10,
    remarks: "Daily requirement",
    isActive: true,
    createdBy: "Admin",
    createdAt: "2024-01-15"
  },
  {
    id: "2",
    orgUnitId: "1",
    orgUnitName: "Main Kitchen",
    itemId: "2",
    itemName: "Chicken Breast",
    itemCode: "MEAT001",
    uomId: "1",
    uomName: "kg",
    defaultQty: 5,
    remarks: "Premium quality",
    isActive: true,
    createdBy: "Admin",
    createdAt: "2024-01-15"
  },
  {
    id: "3",
    orgUnitId: "2",
    orgUnitName: "Pastry Section",
    itemId: "3",
    itemName: "Milk",
    itemCode: "DAIRY001",
    uomId: "4",
    uomName: "liter",
    defaultQty: 20,
    remarks: "For baking",
    isActive: true,
    createdBy: "Admin",
    createdAt: "2024-01-16"
  },
  {
    id: "4",
    orgUnitId: "1",
    orgUnitName: "Main Kitchen",
    itemId: "4",
    itemName: "Basmati Rice",
    itemCode: "GRAIN001",
    uomId: "1",
    uomName: "kg",
    defaultQty: 25,
    remarks: "Weekly stock",
    isActive: false,
    createdBy: "Admin",
    createdAt: "2024-01-17"
  }
]

export default function PurchaseFavoritesPage() {
  const [favorites, setFavorites] = useState<PurchaseFavorite[]>(mockFavorites)
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editingFavorite, setEditingFavorite] = useState<PurchaseFavorite | null>(null)
  const [searchTerm, setSearchTerm] = useState("")
  const [orgUnitFilter, setOrgUnitFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")

  // Form states
  const [formData, setFormData] = useState({
    orgUnitId: "",
    itemId: "",
    uomId: "",
    defaultQty: 0,
    remarks: ""
  })

  const handleAddFavorite = () => {
    if (!formData.orgUnitId || !formData.itemId || !formData.uomId || formData.defaultQty <= 0) {
      toast.error("Please fill all required fields")
      return
    }

    // Check for duplicates
    const duplicate = favorites.find(fav => 
      fav.orgUnitId === formData.orgUnitId && 
      fav.itemId === formData.itemId && 
      fav.isActive
    )

    if (duplicate) {
      toast.error("This item is already in favorites for the selected organization unit")
      return
    }

    const selectedOrgUnit = mockOrgUnits.find(unit => unit.id === formData.orgUnitId)
    const selectedItem = mockItems.find(item => item.id === formData.itemId)
    const selectedUom = selectedItem?.uoms.find(uom => uom.id === formData.uomId)

    const newFavorite: PurchaseFavorite = {
      id: Date.now().toString(),
      orgUnitId: formData.orgUnitId,
      orgUnitName: selectedOrgUnit?.name || "",
      itemId: formData.itemId,
      itemName: selectedItem?.name || "",
      itemCode: selectedItem?.code || "",
      uomId: formData.uomId,
      uomName: selectedUom?.name || "",
      defaultQty: formData.defaultQty,
      remarks: formData.remarks,
      isActive: true,
      createdBy: "Current User",
      createdAt: new Date().toISOString().split('T')[0]
    }

    setFavorites([...favorites, newFavorite])
    setIsAddDialogOpen(false)
    setFormData({
      orgUnitId: "",
      itemId: "",
      uomId: "",
      defaultQty: 0,
      remarks: ""
    })

    toast.success("Purchase favorite added successfully")
  }

  const handleEditFavorite = () => {
    if (!editingFavorite || !formData.orgUnitId || !formData.itemId || !formData.uomId || formData.defaultQty <= 0) {
      toast.error("Please fill all required fields")
      return
    }

    const selectedOrgUnit = mockOrgUnits.find(unit => unit.id === formData.orgUnitId)
    const selectedItem = mockItems.find(item => item.id === formData.itemId)
    const selectedUom = selectedItem?.uoms.find(uom => uom.id === formData.uomId)

    const updatedFavorites = favorites.map(fav => 
      fav.id === editingFavorite.id 
        ? {
            ...fav,
            orgUnitId: formData.orgUnitId,
            orgUnitName: selectedOrgUnit?.name || "",
            itemId: formData.itemId,
            itemName: selectedItem?.name || "",
            itemCode: selectedItem?.code || "",
            uomId: formData.uomId,
            uomName: selectedUom?.name || "",
            defaultQty: formData.defaultQty,
            remarks: formData.remarks
          }
        : fav
    )

    setFavorites(updatedFavorites)
    setIsEditDialogOpen(false)
    setEditingFavorite(null)
    setFormData({
      orgUnitId: "",
      itemId: "",
      uomId: "",
      defaultQty: 0,
      remarks: ""
    })

    toast.success("Purchase favorite updated successfully")
  }

  const handleToggleStatus = (favoriteId: string) => {
    const updatedFavorites = favorites.map(fav => 
      fav.id === favoriteId 
        ? { ...fav, isActive: !fav.isActive }
        : fav
    )
    setFavorites(updatedFavorites)

    toast.success("Favorite status updated successfully")
  }

  const handleDeleteFavorite = (favoriteId: string) => {
    setFavorites(favorites.filter(fav => fav.id !== favoriteId))
    toast.success("Purchase favorite deleted successfully")
  }

  const openEditDialog = (favorite: PurchaseFavorite) => {
    setEditingFavorite(favorite)
    setFormData({
      orgUnitId: favorite.orgUnitId,
      itemId: favorite.itemId,
      uomId: favorite.uomId,
      defaultQty: favorite.defaultQty,
      remarks: favorite.remarks || ""
    })
    setIsEditDialogOpen(true)
  }

  const filteredFavorites = favorites.filter(favorite => {
    const matchesSearch = favorite.itemName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         favorite.itemCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         favorite.orgUnitName.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesOrgUnit = orgUnitFilter === "all" || favorite.orgUnitId === orgUnitFilter
    const matchesStatus = statusFilter === "all" || 
                         (statusFilter === "active" && favorite.isActive) ||
                         (statusFilter === "inactive" && !favorite.isActive)
    return matchesSearch && matchesOrgUnit && matchesStatus
  })

  return (
    <div className="flex-1 space-y-4 p-4 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Purchase Favorites</h2>
          <p className="text-muted-foreground">
            Manage frequently ordered items for quick purchase request creation
          </p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Favorite
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add Purchase Favorite</DialogTitle>
              <DialogDescription>
                Add a frequently ordered item to favorites for quick access
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Organization Unit *</Label>
                <Select value={formData.orgUnitId} onValueChange={(value) => setFormData({...formData, orgUnitId: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select organization unit" />
                  </SelectTrigger>
                  <SelectContent>
                    {mockOrgUnits.map((unit) => (
                      <SelectItem key={unit.id} value={unit.id}>
                        {unit.name} ({unit.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Item *</Label>
                <Select value={formData.itemId} onValueChange={(value) => setFormData({...formData, itemId: value, uomId: ""})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select item" />
                  </SelectTrigger>
                  <SelectContent>
                    {mockItems.map((item) => (
                      <SelectItem key={item.id} value={item.id}>
                        {item.name} ({item.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Unit of Measure *</Label>
                <Select value={formData.uomId} onValueChange={(value) => setFormData({...formData, uomId: value})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select UOM" />
                  </SelectTrigger>
                  <SelectContent>
                    {formData.itemId && mockItems.find(item => item.id === formData.itemId)?.uoms.map((uom) => (
                      <SelectItem key={uom.id} value={uom.id}>
                        {uom.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Default Quantity *</Label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="Enter default quantity"
                  value={formData.defaultQty}
                  onChange={(e) => setFormData({...formData, defaultQty: parseFloat(e.target.value) || 0})}
                />
              </div>

              <div className="space-y-2">
                <Label>Remarks</Label>
                <Textarea
                  placeholder="Enter any remarks"
                  value={formData.remarks}
                  onChange={(e) => setFormData({...formData, remarks: e.target.value})}
                />
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleAddFavorite}>
                Add Favorite
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center space-x-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search favorites..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
          />
        </div>
        <Select value={orgUnitFilter} onValueChange={setOrgUnitFilter}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Filter by org unit" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Org Units</SelectItem>
            {mockOrgUnits.map((unit) => (
              <SelectItem key={unit.id} value={unit.id}>
                {unit.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="inactive">Inactive</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Purchase Favorites ({filteredFavorites.length})</CardTitle>
          <CardDescription>
            Manage your frequently ordered items for quick purchase request creation
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Organization Unit</TableHead>
                <TableHead>Item</TableHead>
                <TableHead>UOM</TableHead>
                <TableHead>Default Qty</TableHead>
                <TableHead>Remarks</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredFavorites.map((favorite) => (
                <TableRow key={favorite.id}>
                  <TableCell>{favorite.orgUnitName}</TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">{favorite.itemName}</div>
                      <div className="text-sm text-muted-foreground">{favorite.itemCode}</div>
                    </div>
                  </TableCell>
                  <TableCell>{favorite.uomName}</TableCell>
                  <TableCell>{favorite.defaultQty}</TableCell>
                  <TableCell>{favorite.remarks || '-'}</TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Badge variant={favorite.isActive ? "default" : "secondary"}>
                        {favorite.isActive ? "Active" : "Inactive"}
                      </Badge>
                      <Switch
                        checked={favorite.isActive}
                        onCheckedChange={() => handleToggleStatus(favorite.id)}
                      />
                    </div>
                  </TableCell>
                  <TableCell>{favorite.createdAt}</TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => openEditDialog(favorite)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteFavorite(favorite.id)}
                      >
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

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Purchase Favorite</DialogTitle>
            <DialogDescription>
              Update the purchase favorite details
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Organization Unit *</Label>
              <Select value={formData.orgUnitId} onValueChange={(value) => setFormData({...formData, orgUnitId: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select organization unit" />
                </SelectTrigger>
                <SelectContent>
                  {mockOrgUnits.map((unit) => (
                    <SelectItem key={unit.id} value={unit.id}>
                      {unit.name} ({unit.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Item *</Label>
              <Select value={formData.itemId} onValueChange={(value) => setFormData({...formData, itemId: value, uomId: ""})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select item" />
                </SelectTrigger>
                <SelectContent>
                  {mockItems.map((item) => (
                    <SelectItem key={item.id} value={item.id}>
                      {item.name} ({item.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Unit of Measure *</Label>
              <Select value={formData.uomId} onValueChange={(value) => setFormData({...formData, uomId: value})}>
                <SelectTrigger>
                  <SelectValue placeholder="Select UOM" />
                </SelectTrigger>
                <SelectContent>
                  {formData.itemId && mockItems.find(item => item.id === formData.itemId)?.uoms.map((uom) => (
                    <SelectItem key={uom.id} value={uom.id}>
                      {uom.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Default Quantity *</Label>
              <Input
                type="number"
                min="0"
                step="0.01"
                placeholder="Enter default quantity"
                value={formData.defaultQty}
                onChange={(e) => setFormData({...formData, defaultQty: parseFloat(e.target.value) || 0})}
              />
            </div>

            <div className="space-y-2">
              <Label>Remarks</Label>
              <Textarea
                placeholder="Enter any remarks"
                value={formData.remarks}
                onChange={(e) => setFormData({...formData, remarks: e.target.value})}
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleEditFavorite}>
              Update Favorite
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
