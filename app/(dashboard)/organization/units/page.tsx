"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Building2, Plus, Edit, Trash2, TreePine } from "lucide-react"

const organizationUnits = [
  {
    id: 1,
    name: "Head Office",
    type: "HO",
    parentId: null,
    parentName: null,
    warehouseId: 1,
    warehouseName: "Main Warehouse",
    status: "Active",
    createdDate: "2024-01-15",
  },
  {
    id: 2,
    name: "Central Kitchen",
    type: "Kitchen",
    parentId: 1,
    parentName: "Head Office",
    warehouseId: 2,
    warehouseName: "Kitchen Storage",
    status: "Active",
    createdDate: "2024-01-16",
  },
  {
    id: 3,
    name: "Downtown Restaurant",
    type: "Restaurant",
    parentId: 2,
    parentName: "Central Kitchen",
    warehouseId: 3,
    warehouseName: "Downtown Store",
    status: "Active",
    createdDate: "2024-01-20",
  },
]

const unitTypes = ["HO", "Kitchen", "Restaurant", "Store"]
const warehouses = [
  { id: 1, name: "Main Warehouse" },
  { id: 2, name: "Kitchen Storage" },
  { id: 3, name: "Downtown Store" },
  { id: 4, name: "Mall Store" },
]

export default function OrganizationUnitsPage() {
  const [currentView, setCurrentView] = useState<"list" | "create">("list")
  const [editingUnit, setEditingUnit] = useState<any>(null)
  const [formData, setFormData] = useState({
    name: "",
    type: "",
    parentId: "no-parent",
    warehouseId: "no-warehouse",
  })

  const handleEdit = (unit: any) => {
    setEditingUnit(unit)
    setFormData({
      name: unit.name,
      type: unit.type,
      parentId: unit.parentId?.toString() || "no-parent",
      warehouseId: unit.warehouseId?.toString() || "no-warehouse",
    })
    setCurrentView("create")
  }

  const handleAdd = () => {
    setEditingUnit(null)
    setFormData({
      name: "",
      type: "",
      parentId: "no-parent",
      warehouseId: "no-warehouse",
    })
    setCurrentView("create")
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const submitData = {
      ...formData,
      parentId: formData.parentId === "no-parent" ? null : Number.parseInt(formData.parentId),
      warehouseId: formData.warehouseId === "no-warehouse" ? null : Number.parseInt(formData.warehouseId),
    }
    console.log("Form submitted:", submitData)
    setCurrentView("list")
  }

  const handleCancel = () => {
    setCurrentView("list")
    setEditingUnit(null)
  }

  if (currentView === "create") {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center gap-4">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-6" />
          <div className="flex-1">
            <h1 className="text-3xl font-bold tracking-tight">
              {editingUnit ? "Edit Organization Unit" : "Create Organization Unit"}
            </h1>
            <p className="text-muted-foreground">
              {editingUnit ? "Update organization unit details" : "Add a new unit to your organizational hierarchy"}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
            <Button form="unit-form" type="submit">
              {editingUnit ? "Update Unit" : "Create Unit"}
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Unit Details</CardTitle>
            <CardDescription>Configure the organization unit information and hierarchy</CardDescription>
          </CardHeader>
          <CardContent>
            <form id="unit-form" onSubmit={handleSubmit} className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="name">Unit Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter unit name"
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="type">Unit Type</Label>
                  <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select unit type" />
                    </SelectTrigger>
                    <SelectContent>
                      {unitTypes.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="parent">Parent Unit</Label>
                  <Select
                    value={formData.parentId}
                    onValueChange={(value) => setFormData({ ...formData, parentId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select parent unit (optional)" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="no-parent">None (Root Level)</SelectItem>
                      {organizationUnits.map((unit) => (
                        <SelectItem key={unit.id} value={unit.id.toString()}>
                          {unit.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="warehouse">Linked Warehouse</Label>
                  <Select
                    value={formData.warehouseId}
                    onValueChange={(value) => setFormData({ ...formData, warehouseId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select warehouse" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="no-warehouse">None (No Warehouse)</SelectItem>
                      {warehouses.map((warehouse) => (
                        <SelectItem key={warehouse.id} value={warehouse.id.toString()}>
                          {warehouse.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center gap-4">
        <SidebarTrigger />
        <Separator orientation="vertical" className="h-6" />
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight">Organization Units</h1>
          <p className="text-muted-foreground">Manage your organizational structure and hierarchy</p>
        </div>
        <Button onClick={handleAdd}>
          <Plus className="h-4 w-4 mr-2" />
          Add Unit
        </Button>
      </div>

      {/* Tree View Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <TreePine className="h-5 w-5" />
                Organization Tree
              </CardTitle>
              <CardDescription>Hierarchical view of your organization structure</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {organizationUnits
              .filter((unit) => unit.parentId === null)
              .map((unit) => (
                <div key={unit.id} className="space-y-2">
                  <div className="flex items-center gap-2 p-3 border rounded-lg bg-slate-50">
                    <Building2 className="h-4 w-4" />
                    <span className="font-medium">{unit.name}</span>
                    <Badge variant="outline">{unit.type}</Badge>
                    <span className="text-sm text-muted-foreground">→ {unit.warehouseName}</span>
                    <div className="ml-auto flex gap-1">
                      <Button size="sm" variant="ghost" onClick={() => handleEdit(unit)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  {organizationUnits
                    .filter((child) => child.parentId === unit.id)
                    .map((child) => (
                      <div key={child.id} className="ml-6 space-y-2">
                        <div className="flex items-center gap-2 p-3 border rounded-lg">
                          <Building2 className="h-4 w-4" />
                          <span className="font-medium">{child.name}</span>
                          <Badge variant="outline">{child.type}</Badge>
                          <span className="text-sm text-muted-foreground">→ {child.warehouseName}</span>
                          <div className="ml-auto flex gap-1">
                            <Button size="sm" variant="ghost" onClick={() => handleEdit(child)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="ghost">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        {organizationUnits
                          .filter((grandChild) => grandChild.parentId === child.id)
                          .map((grandChild) => (
                            <div key={grandChild.id} className="ml-6">
                              <div className="flex items-center gap-2 p-3 border rounded-lg">
                                <Building2 className="h-4 w-4" />
                                <span className="font-medium">{grandChild.name}</span>
                                <Badge variant="outline">{grandChild.type}</Badge>
                                <span className="text-sm text-muted-foreground">→ {grandChild.warehouseName}</span>
                                <div className="ml-auto flex gap-1">
                                  <Button size="sm" variant="ghost" onClick={() => handleEdit(grandChild)}>
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                  <Button size="sm" variant="ghost">
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              </div>
                            </div>
                          ))}
                      </div>
                    ))}
                </div>
              ))}
          </div>
        </CardContent>
      </Card>

      {/* Table View */}
      <Card>
        <CardHeader>
          <CardTitle>All Organization Units</CardTitle>
          <CardDescription>Complete list of all organization units with details</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Parent Unit</TableHead>
                <TableHead>Warehouse</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {organizationUnits.map((unit) => (
                <TableRow key={unit.id}>
                  <TableCell className="font-medium">{unit.name}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{unit.type}</Badge>
                  </TableCell>
                  <TableCell>{unit.parentName || "-"}</TableCell>
                  <TableCell>{unit.warehouseName}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="bg-green-100 text-green-800">
                      {unit.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{new Date(unit.createdDate).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" onClick={() => handleEdit(unit)}>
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
    </div>
  )
}
