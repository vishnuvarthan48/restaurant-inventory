"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Switch } from "@/components/ui/switch"
import { Textarea } from "@/components/ui/textarea"
import { Plus, Edit, Copy, Trash2, Calendar, Package, ChefHat, Search } from "lucide-react"
import { toast } from "sonner"

// Mock data for profiles
const mockProfiles = [
  {
    id: "1",
    profileName: "Weekend Boost",
    profileType: "PURCHASE",
    orgUnitName: "Downtown Restaurant",
    orgUnitId: "org1",
    isActive: true,
    itemCount: 15,
    createdBy: "John Doe",
    createdAt: "2024-01-15",
    effectiveFrom: "",
    effectiveTo: "",
    isTemplate: false,
    copyFromProfile: "",
  },
  {
    id: "2",
    profileName: "Weekend Breakfast",
    profileType: "PRODUCTION",
    orgUnitName: "Central Kitchen",
    orgUnitId: "org2",
    isActive: true,
    itemCount: 8,
    createdBy: "Jane Smith",
    createdAt: "2024-01-10",
    effectiveFrom: "",
    effectiveTo: "",
    isTemplate: false,
    copyFromProfile: "",
  },
  {
    id: "3",
    profileName: "Festival Special",
    profileType: "PURCHASE",
    orgUnitName: "Mall Restaurant",
    orgUnitId: "org3",
    isActive: false,
    itemCount: 25,
    createdBy: "Mike Johnson",
    createdAt: "2024-01-05",
    effectiveFrom: "",
    effectiveTo: "",
    isTemplate: false,
    copyFromProfile: "",
  },
]

// Mock data for organization units
const mockOrgUnits = [
  { id: "org1", name: "Downtown Restaurant" },
  { id: "org2", name: "Central Kitchen" },
  { id: "org3", name: "Mall Restaurant" },
]

// Mock data for items
const mockItems = [
  { id: "item1", name: "Tomatoes", sku: "TOM001", baseUom: "KG" },
  { id: "item2", name: "Onions", sku: "ONI001", baseUom: "KG" },
  { id: "item3", name: "Cooking Oil", sku: "OIL001", baseUom: "LTR" },
  { id: "item4", name: "Rice", sku: "RIC001", baseUom: "KG" },
]

// Mock data for finished items
const mockFinishedItems = [
  { id: "fin1", name: "Idly", sku: "IDL001", baseUom: "NOS" },
  { id: "fin2", name: "Sambar", sku: "SAM001", baseUom: "LTR" },
  { id: "fin3", name: "Chutney", sku: "CHU001", baseUom: "KG" },
]

// Mock profile items with day-wise quantities
const mockProfileItems = {
  "1": [
    {
      id: "pi1",
      itemId: "item1",
      itemName: "Tomatoes",
      uom: "KG",
      qtyMon: 20,
      qtyTue: 20,
      qtyWed: 20,
      qtyThu: 25,
      qtyFri: 25,
      qtySat: 40,
      qtySun: 50,
    },
    {
      id: "pi2",
      itemId: "item2",
      itemName: "Onions",
      uom: "KG",
      qtyMon: 15,
      qtyTue: 15,
      qtyWed: 15,
      qtyThu: 20,
      qtyFri: 25,
      qtySat: 35,
      qtySun: 45,
    },
  ],
  "2": [
    {
      id: "pi3",
      itemId: "fin1",
      itemName: "Idly",
      uom: "NOS",
      qtyMon: 500,
      qtyTue: 500,
      qtyWed: 500,
      qtyThu: 600,
      qtyFri: 600,
      qtySat: 1000,
      qtySun: 1200,
    },
  ],
}

export default function ProfileManagementPage() {
  const [profiles, setProfiles] = useState(mockProfiles)
  const [selectedProfile, setSelectedProfile] = useState(null)
  const [profileItems, setProfileItems] = useState(mockProfileItems)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isBulkAddDialogOpen, setIsBulkAddDialogOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [filterType, setFilterType] = useState("ALL")
  const [currentView, setCurrentView] = useState("list") // list or items

  // Form state for create/edit profile
  const [formData, setFormData] = useState({
    profileName: "",
    profileType: "PURCHASE", // Default value set
    orgUnitId: "org1", // Default value set
    description: "",
    effectiveFrom: "",
    effectiveTo: "",
    isTemplate: false,
    copyFromProfile: "none",
  })

  // Form state for profile items
  const [itemFormData, setItemFormData] = useState({
    itemId: "",
    uom: "",
    qtyMon: 0,
    qtyTue: 0,
    qtyWed: 0,
    qtyThu: 0,
    qtyFri: 0,
    qtySat: 0,
    qtySun: 0,
  })

  const [bulkOperations, setBulkOperations] = useState({
    selectedItems: [],
    copyFromDay: "Mon", // Default value set
    copyToDay: "Tue", // Default value set
    multiplier: 1,
  })

  const filteredProfiles = profiles.filter((profile) => {
    const matchesSearch =
      profile.profileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      profile.orgUnitName.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesType = filterType === "ALL" || profile.profileType === filterType
    return matchesSearch && matchesType
  })

  const handleBulkAddItems = () => {
    const availableItems = selectedProfile.profileType === "PURCHASE" ? mockItems : mockFinishedItems
    const selectedItemsData = availableItems.filter((item) => bulkOperations.selectedItems.includes(item.id))

    const newItems = selectedItemsData.map((item) => ({
      id: Date.now().toString() + Math.random(),
      itemId: item.id,
      itemName: item.name,
      uom: item.baseUom,
      qtyMon: 10, // Default quantities
      qtyTue: 10,
      qtyWed: 10,
      qtyThu: 15,
      qtyFri: 15,
      qtySat: 25,
      qtySun: 30,
    }))

    const updatedItems = [...(profileItems[selectedProfile.id] || []), ...newItems]
    setProfileItems({ ...profileItems, [selectedProfile.id]: updatedItems })

    setProfiles(
      profiles.map((profile) =>
        profile.id === selectedProfile.id ? { ...profile, itemCount: updatedItems.length } : profile,
      ),
    )

    setBulkOperations({ selectedItems: [], copyFromDay: "Mon", copyToDay: "Tue", multiplier: 1 }) // Default values reset
    setIsBulkAddDialogOpen(false)
    toast.success(`${newItems.length} items added to profile`)
  }

  const handleCopyQuantities = () => {
    if (!bulkOperations.copyFromDay || !bulkOperations.copyToDay) {
      toast.error("Please select both source and target days")
      return
    }

    const items = profileItems[selectedProfile.id] || []
    const updatedItems = items.map((item) => ({
      ...item,
      [`qty${bulkOperations.copyToDay}`]: item[`qty${bulkOperations.copyFromDay}`] * bulkOperations.multiplier,
    }))

    setProfileItems({ ...profileItems, [selectedProfile.id]: updatedItems })
    toast.success(`Quantities copied from ${bulkOperations.copyFromDay} to ${bulkOperations.copyToDay}`)
  }

  const handleCreateProfile = () => {
    if (!formData.profileName || !formData.profileType || !formData.orgUnitId) {
      toast.error("Please fill all required fields")
      return
    }

    const newProfile = {
      id: Date.now().toString(),
      ...formData,
      orgUnitName: mockOrgUnits.find((org) => org.id === formData.orgUnitId)?.name || "",
      isActive: true,
      itemCount: 0,
      createdBy: "Current User",
      createdAt: new Date().toISOString().split("T")[0],
    }

    setProfiles([...profiles, newProfile])

    if (formData.copyFromProfile && formData.copyFromProfile !== "none") {
      const templateItems = profileItems[formData.copyFromProfile] || []
      setProfileItems({ ...profileItems, [newProfile.id]: [...templateItems] })
      newProfile.itemCount = templateItems.length
    } else {
      setProfileItems({ ...profileItems, [newProfile.id]: [] })
    }

    setFormData({
      profileName: "",
      profileType: "PURCHASE",
      orgUnitId: "org1",
      description: "",
      effectiveFrom: "",
      effectiveTo: "",
      isTemplate: false,
      copyFromProfile: "none",
    })
    setIsCreateDialogOpen(false)
    toast.success("Profile created successfully")
  }

  const handleToggleActive = (profileId) => {
    setProfiles(
      profiles.map((profile) => (profile.id === profileId ? { ...profile, isActive: !profile.isActive } : profile)),
    )
    toast.success("Profile status updated")
  }

  const handleCloneProfile = (profile) => {
    const clonedProfile = {
      ...profile,
      id: Date.now().toString(),
      profileName: `${profile.profileName} (Copy)`,
      createdAt: new Date().toISOString().split("T")[0],
    }

    setProfiles([...profiles, clonedProfile])
    setProfileItems({
      ...profileItems,
      [clonedProfile.id]: profileItems[profile.id] || [],
    })
    toast.success("Profile cloned successfully")
  }

  const handleViewItems = (profile) => {
    setSelectedProfile(profile)
    setCurrentView("items")
  }

  const handleAddItem = () => {
    if (!itemFormData.itemId || !itemFormData.uom) {
      toast.error("Please select item and UOM")
      return
    }

    const itemName =
      selectedProfile.profileType === "PURCHASE"
        ? mockItems.find((item) => item.id === itemFormData.itemId)?.name
        : mockFinishedItems.find((item) => item.id === itemFormData.itemId)?.name

    const newItem = {
      id: Date.now().toString(),
      ...itemFormData,
      itemName,
    }

    const updatedItems = [...(profileItems[selectedProfile.id] || []), newItem]
    setProfileItems({ ...profileItems, [selectedProfile.id]: updatedItems })

    // Update item count in profile
    setProfiles(
      profiles.map((profile) =>
        profile.id === selectedProfile.id ? { ...profile, itemCount: updatedItems.length } : profile,
      ),
    )

    setItemFormData({
      itemId: "",
      uom: "",
      qtyMon: 0,
      qtyTue: 0,
      qtyWed: 0,
      qtyThu: 0,
      qtyFri: 0,
      qtySat: 0,
      qtySun: 0,
    })
    toast.success("Item added to profile")
  }

  if (currentView === "items" && selectedProfile) {
    const items = profileItems[selectedProfile.id] || []
    const availableItems = selectedProfile.profileType === "PURCHASE" ? mockItems : mockFinishedItems

    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between">
          <div>
            <Button variant="ghost" onClick={() => setCurrentView("list")} className="mb-2">
              ← Back to Profiles
            </Button>
            <h2 className="text-3xl font-bold tracking-tight">{selectedProfile.profileName} - Items</h2>
            <p className="text-muted-foreground">
              Manage day-wise quantities for {selectedProfile.profileType.toLowerCase()} profile
            </p>
          </div>
          <div className="flex gap-2">
            <Dialog open={isBulkAddDialogOpen} onOpenChange={setIsBulkAddDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <Plus className="h-4 w-4 mr-2" />
                  Bulk Add Items
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Bulk Add Items</DialogTitle>
                  <DialogDescription>Select multiple items to add to the profile</DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid grid-cols-2 gap-4 max-h-60 overflow-y-auto">
                    {availableItems.map((item) => (
                      <div key={item.id} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id={item.id}
                          checked={bulkOperations.selectedItems.includes(item.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setBulkOperations({
                                ...bulkOperations,
                                selectedItems: [...bulkOperations.selectedItems, item.id],
                              })
                            } else {
                              setBulkOperations({
                                ...bulkOperations,
                                selectedItems: bulkOperations.selectedItems.filter((id) => id !== item.id),
                              })
                            }
                          }}
                        />
                        <label htmlFor={item.id} className="text-sm">
                          {item.name} ({item.sku})
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsBulkAddDialogOpen(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleBulkAddItems}>Add {bulkOperations.selectedItems.length} Items</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Button variant="outline" onClick={handleCopyQuantities}>
              Copy Quantities
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Bulk Operations</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-4 gap-4">
              <div>
                <Label>Copy From Day</Label>
                <Select
                  value={bulkOperations.copyFromDay}
                  onValueChange={(value) => setBulkOperations({ ...bulkOperations, copyFromDay: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select day" />
                  </SelectTrigger>
                  <SelectContent>
                    {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                      <SelectItem key={day} value={day}>
                        {day}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Copy To Day</Label>
                <Select
                  value={bulkOperations.copyToDay}
                  onValueChange={(value) => setBulkOperations({ ...bulkOperations, copyToDay: value })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select day" />
                  </SelectTrigger>
                  <SelectContent>
                    {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                      <SelectItem key={day} value={day}>
                        {day}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Multiplier</Label>
                <Input
                  type="number"
                  step="0.1"
                  value={bulkOperations.multiplier}
                  onChange={(e) =>
                    setBulkOperations({ ...bulkOperations, multiplier: Number.parseFloat(e.target.value) || 1 })
                  }
                />
              </div>
              <div>
                <Button onClick={handleCopyQuantities} className="mt-6">
                  Apply Copy
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4">
          {/* Add Item Form */}
          <Card>
            <CardHeader>
              <CardTitle>Add Item to Profile</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <Label>Item</Label>
                  <Select
                    value={itemFormData.itemId}
                    onValueChange={(value) => setItemFormData({ ...itemFormData, itemId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select item" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableItems.map((item) => (
                        <SelectItem key={item.id} value={item.id}>
                          {item.name} ({item.sku})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>UOM</Label>
                  <Select
                    value={itemFormData.uom}
                    onValueChange={(value) => setItemFormData({ ...itemFormData, uom: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select UOM" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="KG">KG</SelectItem>
                      <SelectItem value="LTR">LTR</SelectItem>
                      <SelectItem value="NOS">NOS</SelectItem>
                      <SelectItem value="PKT">PKT</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="md:col-span-2">
                  <Button onClick={handleAddItem} className="mt-6">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Item
                  </Button>
                </div>
              </div>

              {/* Day-wise Quantity Inputs */}
              <div className="grid grid-cols-7 gap-2 mt-4">
                {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, index) => (
                  <div key={day}>
                    <Label className="text-xs">{day}</Label>
                    <Input
                      type="number"
                      placeholder="0"
                      value={itemFormData[`qty${day}`] || 0}
                      onChange={(e) =>
                        setItemFormData({
                          ...itemFormData,
                          [`qty${day}`]: Number.parseFloat(e.target.value) || 0,
                        })
                      }
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Items Table */}
          <Card>
            <CardHeader>
              <CardTitle>Profile Items ({items.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item</TableHead>
                    <TableHead>UOM</TableHead>
                    <TableHead>Mon</TableHead>
                    <TableHead>Tue</TableHead>
                    <TableHead>Wed</TableHead>
                    <TableHead>Thu</TableHead>
                    <TableHead>Fri</TableHead>
                    <TableHead>Sat</TableHead>
                    <TableHead>Sun</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {items.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.itemName}</TableCell>
                      <TableCell>{item.uom}</TableCell>
                      <TableCell>{item.qtyMon}</TableCell>
                      <TableCell>{item.qtyTue}</TableCell>
                      <TableCell>{item.qtyWed}</TableCell>
                      <TableCell>{item.qtyThu}</TableCell>
                      <TableCell>{item.qtyFri}</TableCell>
                      <TableCell>{item.qtySat}</TableCell>
                      <TableCell>{item.qtySun}</TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Profile Management</h2>
          <p className="text-muted-foreground">
            Manage day-wise quantity profiles for purchase and production requests
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="h-4 w-4 mr-2" />
              Create Profile
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Profile</DialogTitle>
              <DialogDescription>Create a new profile with day-wise quantity patterns</DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="profileName">Profile Name</Label>
                  <Input
                    id="profileName"
                    value={formData.profileName}
                    onChange={(e) => setFormData({ ...formData, profileName: e.target.value })}
                    placeholder="e.g., Weekend Boost"
                  />
                </div>
                <div>
                  <Label htmlFor="profileType">Profile Type</Label>
                  <Select
                    value={formData.profileType}
                    onValueChange={(value) => setFormData({ ...formData, profileType: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="PURCHASE">Purchase Request</SelectItem>
                      <SelectItem value="PRODUCTION">Production Request</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="orgUnitId">Organization Unit</Label>
                  <Select
                    value={formData.orgUnitId}
                    onValueChange={(value) => setFormData({ ...formData, orgUnitId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select organization unit" />
                    </SelectTrigger>
                    <SelectContent>
                      {mockOrgUnits.map((org) => (
                        <SelectItem key={org.id} value={org.id}>
                          {org.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="copyFromProfile">Copy From Profile (Optional)</Label>
                  <Select
                    value={formData.copyFromProfile}
                    onValueChange={(value) => setFormData({ ...formData, copyFromProfile: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select template profile" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">None</SelectItem>
                      {profiles
                        .filter((p) => p.profileType === formData.profileType && p.orgUnitId === formData.orgUnitId)
                        .map((profile) => (
                          <SelectItem key={profile.id} value={profile.id}>
                            {profile.profileName}
                          </SelectItem>
                        ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="effectiveFrom">Effective From</Label>
                  <Input
                    id="effectiveFrom"
                    type="date"
                    value={formData.effectiveFrom}
                    onChange={(e) => setFormData({ ...formData, effectiveFrom: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="effectiveTo">Effective To</Label>
                  <Input
                    id="effectiveTo"
                    type="date"
                    value={formData.effectiveTo}
                    onChange={(e) => setFormData({ ...formData, effectiveTo: e.target.value })}
                  />
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isTemplate"
                  checked={formData.isTemplate}
                  onChange={(e) => setFormData({ ...formData, isTemplate: e.target.checked })}
                />
                <Label htmlFor="isTemplate">Mark as Template (can be used to create other profiles)</Label>
              </div>

              <div>
                <Label htmlFor="description">Description (Optional)</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Profile description..."
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateProfile}>Create Profile</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search profiles..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
          />
        </div>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="ALL">All Types</SelectItem>
            <SelectItem value="PURCHASE">Purchase</SelectItem>
            <SelectItem value="PRODUCTION">Production</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Profiles Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredProfiles.map((profile) => (
          <Card key={profile.id} className="relative">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {profile.profileType === "PURCHASE" ? (
                    <Package className="h-5 w-5 text-blue-500" />
                  ) : (
                    <ChefHat className="h-5 w-5 text-green-500" />
                  )}
                  <CardTitle className="text-lg">{profile.profileName}</CardTitle>
                </div>
                <Switch checked={profile.isActive} onCheckedChange={() => handleToggleActive(profile.id)} />
              </div>
              <CardDescription>
                {profile.orgUnitName} • {profile.profileType}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Items:</span>
                  <Badge variant="secondary">{profile.itemCount}</Badge>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Status:</span>
                  <Badge variant={profile.isActive ? "default" : "secondary"}>
                    {profile.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
                <div className="flex justify-between text-sm text-muted-foreground">
                  <span>Created:</span>
                  <span>{profile.createdAt}</span>
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <Button variant="outline" size="sm" onClick={() => handleViewItems(profile)} className="flex-1">
                  <Calendar className="h-4 w-4 mr-1" />
                  Items
                </Button>
                <Button variant="outline" size="sm" onClick={() => handleCloneProfile(profile)}>
                  <Copy className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="sm">
                  <Edit className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {filteredProfiles.length === 0 && (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <Calendar className="h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No profiles found</h3>
            <p className="text-muted-foreground text-center mb-4">
              Create your first profile to get started with day-wise quantity management
            </p>
            <Button onClick={() => setIsCreateDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Profile
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
