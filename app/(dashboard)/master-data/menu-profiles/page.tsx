"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Plus, Search, Edit, Trash2, Copy, Calculator } from "lucide-react"
import { toast } from "sonner"

// Mock data
const mockMenuProfiles = [
  {
    id: "MP-001",
    profileName: "Executive Lunch Buffet",
    profileType: "BUFFET",
    orgUnitId: "1",
    orgUnitName: "Central Kitchen",
    isActive: true,
    itemCount: 8,
    createdBy: "Chef Manager",
    createdAt: "2024-01-15",
  },
  {
    id: "MP-002",
    profileName: "Wedding Premium Package",
    profileType: "CATERING",
    orgUnitId: "1",
    orgUnitName: "Central Kitchen",
    isActive: true,
    itemCount: 12,
    createdBy: "Event Planner",
    createdAt: "2024-01-20",
  },
]

const mockFinishedItems = [
  { id: "FI-001", name: "Chicken Biryani", category: "Main Course" },
  { id: "FI-002", name: "Paneer Butter Masala", category: "Main Course" },
  { id: "FI-003", name: "Dal Tadka", category: "Main Course" },
  { id: "FI-004", name: "Gulab Jamun", category: "Dessert" },
]

const mockUOMs = [
  { id: "UOM-001", name: "Plate" },
  { id: "UOM-002", name: "Bowl" },
  { id: "UOM-003", name: "Kg" },
  { id: "UOM-004", name: "Litre" },
]

export default function MenuProfilesPage() {
  const [currentView, setCurrentView] = useState<"list" | "create" | "items">("list")
  const [searchTerm, setSearchTerm] = useState("")
  const [typeFilter, setTypeFilter] = useState("all")
  const [selectedProfile, setSelectedProfile] = useState<any>(null)
  const [showAddItem, setShowAddItem] = useState(false)

  // Profile form data
  const [profileData, setProfileData] = useState({
    profileName: "",
    profileType: "BUFFET",
    orgUnitId: "",
    isActive: true,
  })

  // Profile items
  const [profileItems, setProfileItems] = useState<any[]>([])

  // Add item form
  const [itemData, setItemData] = useState({
    finishedItemId: "",
    servingUomId: "",
    perGuestQtyVeg: "",
    perGuestQtyNonveg: "",
    perGuestQtyChild: "",
    yieldFactor: "0.95",
    bufferPct: "0.10",
    notes: "",
  })

  const filteredProfiles = mockMenuProfiles.filter((profile) => {
    const matchesSearch = profile.profileName.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = typeFilter === "all" || profile.profileType.toLowerCase() === typeFilter.toLowerCase()
    return matchesSearch && matchesType
  })

  const handleAddItem = () => {
    if (!itemData.finishedItemId || !itemData.servingUomId) {
      toast.error("Please select item and serving UOM")
      return
    }

    const finishedItem = mockFinishedItems.find((item) => item.id === itemData.finishedItemId)
    const servingUom = mockUOMs.find((uom) => uom.id === itemData.servingUomId)

    const newItem = {
      id: Date.now().toString(),
      finishedItemId: itemData.finishedItemId,
      itemName: finishedItem?.name || "",
      servingUomId: itemData.servingUomId,
      servingUomName: servingUom?.name || "",
      perGuestQtyVeg: Number.parseFloat(itemData.perGuestQtyVeg) || 0,
      perGuestQtyNonveg: Number.parseFloat(itemData.perGuestQtyNonveg) || 0,
      perGuestQtyChild: Number.parseFloat(itemData.perGuestQtyChild) || 0,
      yieldFactor: Number.parseFloat(itemData.yieldFactor) || 0.95,
      bufferPct: Number.parseFloat(itemData.bufferPct) || 0.1,
      notes: itemData.notes,
    }

    setProfileItems([...profileItems, newItem])
    setItemData({
      finishedItemId: "",
      servingUomId: "",
      perGuestQtyVeg: "",
      perGuestQtyNonveg: "",
      perGuestQtyChild: "",
      yieldFactor: "0.95",
      bufferPct: "0.10",
      notes: "",
    })
    setShowAddItem(false)
    toast.success("Item added to profile")
  }

  const handleRemoveItem = (itemId: string) => {
    setProfileItems(profileItems.filter((item) => item.id !== itemId))
    toast.success("Item removed from profile")
  }

  const handleSaveProfile = () => {
    if (!profileData.profileName || !profileData.orgUnitId || profileItems.length === 0) {
      toast.error("Please fill all required fields and add at least one item")
      return
    }

    toast.success("Menu profile saved successfully")
    setCurrentView("list")
  }

  const handleViewItems = (profile: any) => {
    setSelectedProfile(profile)
    // Mock profile items for demonstration
    setProfileItems([
      {
        id: "1",
        finishedItemId: "FI-001",
        itemName: "Chicken Biryani",
        servingUomId: "UOM-001",
        servingUomName: "Plate",
        perGuestQtyVeg: 0,
        perGuestQtyNonveg: 0.25,
        perGuestQtyChild: 0.15,
        yieldFactor: 0.95,
        bufferPct: 0.1,
        notes: "Spicy level medium",
      },
      {
        id: "2",
        finishedItemId: "FI-002",
        itemName: "Paneer Butter Masala",
        servingUomId: "UOM-001",
        servingUomName: "Plate",
        perGuestQtyVeg: 0.2,
        perGuestQtyNonveg: 0,
        perGuestQtyChild: 0.1,
        yieldFactor: 0.92,
        bufferPct: 0.15,
        notes: "Rich and creamy",
      },
    ])
    setCurrentView("items")
  }

  if (currentView === "create") {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setCurrentView("list")}>
              ← Back to Profiles
            </Button>
            <div>
              <h2 className="text-3xl font-bold tracking-tight">Create Menu Profile</h2>
              <p className="text-muted-foreground">Create reusable menu templates with buffet calculations</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" onClick={() => setCurrentView("list")}>
              Cancel
            </Button>
            <Button onClick={handleSaveProfile}>Save Profile</Button>
          </div>
        </div>

        <div className="grid gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Profile Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="profileName">Profile Name *</Label>
                  <Input
                    id="profileName"
                    value={profileData.profileName}
                    onChange={(e) => setProfileData({ ...profileData, profileName: e.target.value })}
                    placeholder="Enter profile name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="profileType">Profile Type</Label>
                  <Select
                    value={profileData.profileType}
                    onValueChange={(value) => setProfileData({ ...profileData, profileType: value })}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="BUFFET">Buffet</SelectItem>
                      <SelectItem value="CATERING">Catering</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="orgUnitId">Organization Unit *</Label>
                  <Select
                    value={profileData.orgUnitId}
                    onValueChange={(value) => setProfileData({ ...profileData, orgUnitId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select organization unit" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">Central Kitchen</SelectItem>
                      <SelectItem value="2">Downtown Branch</SelectItem>
                      <SelectItem value="3">Mall Branch</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Profile Items
                <Dialog open={showAddItem} onOpenChange={setShowAddItem}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Item
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Add Menu Item</DialogTitle>
                      <DialogDescription>
                        Configure per-guest quantities and yield factors for buffet calculations
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Finished Item *</Label>
                          <Select
                            value={itemData.finishedItemId}
                            onValueChange={(value) => setItemData({ ...itemData, finishedItemId: value })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select item" />
                            </SelectTrigger>
                            <SelectContent>
                              {mockFinishedItems.map((item) => (
                                <SelectItem key={item.id} value={item.id}>
                                  {item.name} ({item.category})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label>Serving UOM *</Label>
                          <Select
                            value={itemData.servingUomId}
                            onValueChange={(value) => setItemData({ ...itemData, servingUomId: value })}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select UOM" />
                            </SelectTrigger>
                            <SelectContent>
                              {mockUOMs.map((uom) => (
                                <SelectItem key={uom.id} value={uom.id}>
                                  {uom.name}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="grid grid-cols-3 gap-4">
                        <div className="space-y-2">
                          <Label>Per Guest Qty (Veg)</Label>
                          <Input
                            type="number"
                            step="0.01"
                            value={itemData.perGuestQtyVeg}
                            onChange={(e) => setItemData({ ...itemData, perGuestQtyVeg: e.target.value })}
                            placeholder="0.00"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Per Guest Qty (Non-Veg)</Label>
                          <Input
                            type="number"
                            step="0.01"
                            value={itemData.perGuestQtyNonveg}
                            onChange={(e) => setItemData({ ...itemData, perGuestQtyNonveg: e.target.value })}
                            placeholder="0.00"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Per Guest Qty (Child)</Label>
                          <Input
                            type="number"
                            step="0.01"
                            value={itemData.perGuestQtyChild}
                            onChange={(e) => setItemData({ ...itemData, perGuestQtyChild: e.target.value })}
                            placeholder="0.00"
                          />
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label>Yield Factor</Label>
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            max="1"
                            value={itemData.yieldFactor}
                            onChange={(e) => setItemData({ ...itemData, yieldFactor: e.target.value })}
                            placeholder="0.95"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label>Buffer %</Label>
                          <Input
                            type="number"
                            step="0.01"
                            min="0"
                            value={itemData.bufferPct}
                            onChange={(e) => setItemData({ ...itemData, bufferPct: e.target.value })}
                            placeholder="0.10"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label>Notes</Label>
                        <Input
                          value={itemData.notes}
                          onChange={(e) => setItemData({ ...itemData, notes: e.target.value })}
                          placeholder="Special instructions or notes"
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" onClick={() => setShowAddItem(false)}>
                          Cancel
                        </Button>
                        <Button onClick={handleAddItem}>Add Item</Button>
                      </div>
                    </div>
                  </DialogContent>
                </Dialog>
              </CardTitle>
              <CardDescription>Add menu items with per-guest quantities and yield calculations</CardDescription>
            </CardHeader>
            <CardContent>
              {profileItems.length > 0 ? (
                <div className="border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Item</TableHead>
                        <TableHead>Serving UOM</TableHead>
                        <TableHead>Per Guest Qty</TableHead>
                        <TableHead>Yield %</TableHead>
                        <TableHead>Buffer %</TableHead>
                        <TableHead>Notes</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {profileItems.map((item) => (
                        <TableRow key={item.id}>
                          <TableCell className="font-medium">{item.itemName}</TableCell>
                          <TableCell>{item.servingUomName}</TableCell>
                          <TableCell>
                            <div className="text-sm">
                              <div>V: {item.perGuestQtyVeg}</div>
                              <div>NV: {item.perGuestQtyNonveg}</div>
                              <div>C: {item.perGuestQtyChild}</div>
                            </div>
                          </TableCell>
                          <TableCell>{(item.yieldFactor * 100).toFixed(1)}%</TableCell>
                          <TableCell>{(item.bufferPct * 100).toFixed(1)}%</TableCell>
                          <TableCell>{item.notes}</TableCell>
                          <TableCell>
                            <Button variant="ghost" size="sm" onClick={() => handleRemoveItem(item.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Calculator className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No items added yet</p>
                  <p className="text-sm">Add menu items to create your profile</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  if (currentView === "items") {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setCurrentView("list")}>
              ← Back to Profiles
            </Button>
            <div>
              <h2 className="text-3xl font-bold tracking-tight">{selectedProfile?.profileName}</h2>
              <p className="text-muted-foreground">
                {selectedProfile?.profileType} profile • {selectedProfile?.orgUnitName}
              </p>
            </div>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Profile Items</CardTitle>
            <CardDescription>Menu items with buffet quantity calculations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="border rounded-lg">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item</TableHead>
                    <TableHead>Serving UOM</TableHead>
                    <TableHead>Per Guest Qty</TableHead>
                    <TableHead>Yield Factor</TableHead>
                    <TableHead>Buffer %</TableHead>
                    <TableHead>Notes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {profileItems.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.itemName}</TableCell>
                      <TableCell>{item.servingUomName}</TableCell>
                      <TableCell>
                        <div className="text-sm space-y-1">
                          <div className="flex justify-between">
                            <span>Veg:</span>
                            <span className="font-medium">{item.perGuestQtyVeg}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Non-Veg:</span>
                            <span className="font-medium">{item.perGuestQtyNonveg}</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Child:</span>
                            <span className="font-medium">{item.perGuestQtyChild}</span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{(item.yieldFactor * 100).toFixed(1)}%</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{(item.bufferPct * 100).toFixed(1)}%</Badge>
                      </TableCell>
                      <TableCell>{item.notes || "-"}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Menu Profiles</h2>
          <p className="text-muted-foreground">Manage reusable menu templates for catering and buffet events</p>
        </div>
        <Button onClick={() => setCurrentView("create")}>
          <Plus className="mr-2 h-4 w-4" />
          Create Profile
        </Button>
      </div>

      <div className="flex items-center space-x-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search profiles..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
          />
        </div>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Filter by type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="buffet">Buffet</SelectItem>
            <SelectItem value="catering">Catering</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Profile Name</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Organization</TableHead>
              <TableHead>Items</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredProfiles.map((profile) => (
              <TableRow key={profile.id}>
                <TableCell className="font-medium">{profile.profileName}</TableCell>
                <TableCell>
                  <Badge variant="outline">{profile.profileType}</Badge>
                </TableCell>
                <TableCell>{profile.orgUnitName}</TableCell>
                <TableCell>
                  <Badge variant="secondary">{profile.itemCount} items</Badge>
                </TableCell>
                <TableCell>
                  <Badge variant={profile.isActive ? "default" : "secondary"}>
                    {profile.isActive ? "Active" : "Inactive"}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div>
                    <div className="text-sm">{profile.createdAt}</div>
                    <div className="text-xs text-muted-foreground">{profile.createdBy}</div>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <Button variant="ghost" size="sm" onClick={() => handleViewItems(profile)}>
                      <Calculator className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  )
}
