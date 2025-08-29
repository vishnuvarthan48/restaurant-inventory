"use client"

import type React from "react"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { useToast } from "@/hooks/use-toast"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Scale, Plus, Edit, Trash2 } from "lucide-react"

const initialUOMs = [
  {
    id: 1,
    name: "Kilogram",
    code: "KG",
    isBase: true,
    createdDate: "2024-01-15",
  },
  {
    id: 2,
    name: "Gram",
    code: "GM",
    isBase: false,
    createdDate: "2024-01-15",
  },
  {
    id: 3,
    name: "Liter",
    code: "LTR",
    isBase: true,
    createdDate: "2024-01-15",
  },
  {
    id: 4,
    name: "Milliliter",
    code: "ML",
    isBase: false,
    createdDate: "2024-01-15",
  },
  {
    id: 5,
    name: "Piece",
    code: "PCS",
    isBase: true,
    createdDate: "2024-01-15",
  },
  {
    id: 6,
    name: "Bag 10kg",
    code: "BAG10",
    isBase: false,
    createdDate: "2024-01-16",
  },
]

export default function UOMPage() {
  const [uoms, setUoms] = useState(initialUOMs)
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingUOM, setEditingUOM] = useState<any>(null)
  const [deleteUOM, setDeleteUOM] = useState<any>(null)
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    isBase: false,
  })
  const { toast } = useToast()

  const handleEdit = (uom: any) => {
    setEditingUOM(uom)
    setFormData({
      name: uom.name,
      code: uom.code,
      isBase: uom.isBase,
    })
    setIsDialogOpen(true)
  }

  const handleAdd = () => {
    setEditingUOM(null)
    setFormData({
      name: "",
      code: "",
      isBase: false,
    })
    setIsDialogOpen(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    // Validate form data
    if (!formData.name.trim() || !formData.code.trim()) {
      toast({
        title: "Validation Error",
        description: "Please fill in all required fields.",
        variant: "destructive",
      })
      return
    }

    // Check for duplicate code (excluding current item when editing)
    const duplicateCode = uoms.find(
      (uom) => uom.code.toLowerCase() === formData.code.toLowerCase() && (!editingUOM || uom.id !== editingUOM.id),
    )

    if (duplicateCode) {
      toast({
        title: "Duplicate Code",
        description: "A UOM with this code already exists.",
        variant: "destructive",
      })
      return
    }

    if (editingUOM) {
      // Update existing UOM
      setUoms((prev) => prev.map((uom) => (uom.id === editingUOM.id ? { ...uom, ...formData } : uom)))
      toast({
        title: "UOM Updated",
        description: `${formData.name} has been updated successfully.`,
      })
    } else {
      // Add new UOM
      const newUOM = {
        id: Math.max(...uoms.map((u) => u.id)) + 1,
        ...formData,
        createdDate: new Date().toISOString().split("T")[0],
      }
      setUoms((prev) => [...prev, newUOM])
      toast({
        title: "UOM Created",
        description: `${formData.name} has been created successfully.`,
      })
    }

    setIsDialogOpen(false)
    setEditingUOM(null)
    setFormData({ name: "", code: "", isBase: false })
  }

  const handleDelete = (uom: any) => {
    setDeleteUOM(uom)
  }

  const confirmDelete = () => {
    if (deleteUOM) {
      setUoms((prev) => prev.filter((uom) => uom.id !== deleteUOM.id))
      toast({
        title: "UOM Deleted",
        description: `${deleteUOM.name} has been deleted successfully.`,
      })
      setDeleteUOM(null)
    }
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center gap-4">
        <SidebarTrigger />
        <Separator orientation="vertical" className="h-6" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight">UOM Management</h1>
          <p className="text-muted-foreground">Manage units of measurement for inventory items</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total UOMs</CardTitle>
            <Scale className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{uoms.length}</div>
            <p className="text-xs text-muted-foreground">Units of measurement</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Base UOMs</CardTitle>
            <Scale className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{uoms.filter((u) => u.isBase).length}</div>
            <p className="text-xs text-muted-foreground">Primary measurement units</p>
          </CardContent>
        </Card>
      </div>

      {/* UOM Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Units of Measurement</CardTitle>
              <CardDescription>Manage all measurement units used in inventory and conversions</CardDescription>
            </div>
            <Button onClick={handleAdd}>
              <Plus className="h-4 w-4 mr-2" />
              Add UOM
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Code</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {uoms.map((uom) => (
                <TableRow key={uom.id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <Scale className="h-4 w-4" />
                      {uom.name}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{uom.code}</Badge>
                  </TableCell>
                  <TableCell>
                    {uom.isBase ? (
                      <Badge variant="secondary" className="bg-blue-100 text-blue-800">
                        Base UOM
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="bg-gray-100 text-gray-800">
                        Derived UOM
                      </Badge>
                    )}
                  </TableCell>
                  <TableCell>{new Date(uom.createdDate).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" onClick={() => handleEdit(uom)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => handleDelete(uom)}>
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

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>{editingUOM ? "Edit UOM" : "Add UOM"}</DialogTitle>
            <DialogDescription>
              {editingUOM
                ? "Update the unit of measurement details below."
                : "Create a new unit of measurement for inventory items."}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="name">UOM Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Kilogram, Liter, Piece"
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="code">UOM Code</Label>
                <Input
                  id="code"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  placeholder="e.g., KG, LTR, PCS"
                  required
                />
              </div>
              <div className="flex items-center space-x-2">
                <Switch
                  id="isBase"
                  checked={formData.isBase}
                  onCheckedChange={(checked) => setFormData({ ...formData, isBase: checked })}
                />
                <Label htmlFor="isBase">Is Base UOM</Label>
                <p className="text-xs text-muted-foreground ml-2">Base UOMs are primary units used for conversions</p>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">{editingUOM ? "Update UOM" : "Create UOM"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteUOM} onOpenChange={() => setDeleteUOM(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete UOM</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete "{deleteUOM?.name}"? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-red-600 hover:bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
