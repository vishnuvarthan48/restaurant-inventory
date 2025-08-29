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
import { Warehouse, Plus, Edit, Trash2, MapPin } from "lucide-react"

const warehouses = [
  {
    id: 1,
    name: "Main Warehouse",
    type: "Both",
    orgUnitId: 1,
    orgUnitName: "Head Office",
    status: "Active",
    location: "Central District",
    capacity: "5000 sq ft",
    createdDate: "2024-01-15",
  },
  {
    id: 2,
    name: "Kitchen Storage",
    type: "Raw",
    orgUnitId: 2,
    orgUnitName: "Central Kitchen",
    status: "Active",
    location: "Kitchen Complex",
    capacity: "2000 sq ft",
    createdDate: "2024-01-16",
  },
  {
    id: 3,
    name: "Downtown Store",
    type: "Finished",
    orgUnitId: 3,
    orgUnitName: "Downtown Restaurant",
    status: "Active",
    location: "Downtown Mall",
    capacity: "500 sq ft",
    createdDate: "2024-01-20",
  },
]

const warehouseTypes = ["Raw", "Finished", "Both"]
const organizationUnits = [
  { id: 1, name: "Head Office" },
  { id: 2, name: "Central Kitchen" },
  { id: 3, name: "Downtown Restaurant" },
  { id: 4, name: "Mall Restaurant" },
]

export default function WarehousesPage() {
  const [currentView, setCurrentView] = useState<"list" | "create">("list")
  const [editingWarehouse, setEditingWarehouse] = useState<any>(null)
  const [formData, setFormData] = useState({
    name: "",
    type: "",
    orgUnitId: "",
    location: "",
    capacity: "",
  })

  const handleEdit = (warehouse: any) => {
    setEditingWarehouse(warehouse)
    setFormData({
      name: warehouse.name,
      type: warehouse.type,
      orgUnitId: warehouse.orgUnitId?.toString() || "",
      location: warehouse.location,
      capacity: warehouse.capacity,
    })
    setCurrentView("create")
  }

  const handleAdd = () => {
    setEditingWarehouse(null)
    setFormData({
      name: "",
      type: "",
      orgUnitId: "",
      location: "",
      capacity: "",
    })
    setCurrentView("create")
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log("Form submitted:", formData)
    setCurrentView("list")
  }

  const handleCancel = () => {
    setCurrentView("list")
    setEditingWarehouse(null)
  }

  const getTypeColor = (type: string) => {
    switch (type) {
      case "Raw":
        return "bg-blue-100 text-blue-800"
      case "Finished":
        return "bg-green-100 text-green-800"
      case "Both":
        return "bg-purple-100 text-purple-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  if (currentView === "create") {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center gap-4">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-6" />
          <div className="flex-1">
            <h1 className="text-3xl font-bold tracking-tight">
              {editingWarehouse ? "Edit Warehouse" : "Create Warehouse"}
            </h1>
            <p className="text-muted-foreground">
              {editingWarehouse ? "Update warehouse details" : "Add a new warehouse to your organization"}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleCancel}>
              Cancel
            </Button>
            <Button form="warehouse-form" type="submit">
              {editingWarehouse ? "Update Warehouse" : "Create Warehouse"}
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Warehouse Details</CardTitle>
            <CardDescription>Configure the warehouse information and link to organization unit</CardDescription>
          </CardHeader>
          <CardContent>
            <form id="warehouse-form" onSubmit={handleSubmit} className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="name">Warehouse Name</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter warehouse name"
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="type">Warehouse Type</Label>
                  <Select value={formData.type} onValueChange={(value) => setFormData({ ...formData, type: value })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select warehouse type" />
                    </SelectTrigger>
                    <SelectContent>
                      {warehouseTypes.map((type) => (
                        <SelectItem key={type} value={type}>
                          {type}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="orgUnit">Organization Unit</Label>
                  <Select
                    value={formData.orgUnitId}
                    onValueChange={(value) => setFormData({ ...formData, orgUnitId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select organization unit" />
                    </SelectTrigger>
                    <SelectContent>
                      {organizationUnits.map((unit) => (
                        <SelectItem key={unit.id} value={unit.id.toString()}>
                          {unit.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="Enter location"
                  />
                </div>
                <div className="grid gap-2 md:col-span-2">
                  <Label htmlFor="capacity">Capacity</Label>
                  <Input
                    id="capacity"
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                    placeholder="e.g., 5000 sq ft"
                  />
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
          <h1 className="text-3xl font-bold tracking-tight">Warehouse Management</h1>
          <p className="text-muted-foreground">Manage storage locations linked to organization units</p>
        </div>
        <Button onClick={handleAdd}>
          <Plus className="h-4 w-4 mr-2" />
          Add Warehouse
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Warehouses</CardTitle>
            <Warehouse className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{warehouses.length}</div>
            <p className="text-xs text-muted-foreground">Active storage locations</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Raw Material Stores</CardTitle>
            <Warehouse className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {warehouses.filter((w) => w.type === "Raw" || w.type === "Both").length}
            </div>
            <p className="text-xs text-muted-foreground">For raw materials</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Finished Goods Stores</CardTitle>
            <Warehouse className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {warehouses.filter((w) => w.type === "Finished" || w.type === "Both").length}
            </div>
            <p className="text-xs text-muted-foreground">For finished products</p>
          </CardContent>
        </Card>
      </div>

      {/* Warehouses Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Warehouses</CardTitle>
              <CardDescription>All storage locations with their linked organization units</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Organization Unit</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Capacity</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {warehouses.map((warehouse) => (
                <TableRow key={warehouse.id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <Warehouse className="h-4 w-4" />
                      {warehouse.name}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={getTypeColor(warehouse.type)}>
                      {warehouse.type}
                    </Badge>
                  </TableCell>
                  <TableCell>{warehouse.orgUnitName}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {warehouse.location}
                    </div>
                  </TableCell>
                  <TableCell>{warehouse.capacity}</TableCell>
                  <TableCell>
                    <Badge variant="secondary" className="bg-green-100 text-green-800">
                      {warehouse.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{new Date(warehouse.createdDate).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" onClick={() => handleEdit(warehouse)}>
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
