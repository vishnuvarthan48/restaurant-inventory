"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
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
import { Plus, Search, Trash2, Eye } from "lucide-react"
import { toast } from "sonner"

// Mock data for combos
const mockCombos = [
  {
    id: "1",
    name: "Idly Combo",
    code: "IDLY-001",
    sellingPrice: 45.0,
    isActive: true,
    components: [
      { itemName: "Idly", qty: 3, uom: "Pcs" },
      { itemName: "Sambar", qty: 100, uom: "ml" },
      { itemName: "Coconut Chutney", qty: 50, uom: "g" },
      { itemName: "Green Chutney", qty: 50, uom: "g" },
    ],
    actualCost: 32.5,
    profit: 12.5,
    margin: 27.8,
  },
  {
    id: "2",
    name: "Dosa Combo",
    code: "DOSA-001",
    sellingPrice: 65.0,
    isActive: true,
    components: [
      { itemName: "Plain Dosa", qty: 1, uom: "Pcs" },
      { itemName: "Sambar", qty: 150, uom: "ml" },
      { itemName: "Coconut Chutney", qty: 75, uom: "g" },
      { itemName: "Tomato Chutney", qty: 50, uom: "g" },
    ],
    actualCost: 42.0,
    profit: 23.0,
    margin: 35.4,
  },
]

// Mock finished items
const mockFinishedItems = [
  { id: "1", name: "Idly", sku: "FG-001", uom: "Pcs" },
  { id: "2", name: "Plain Dosa", sku: "FG-002", uom: "Pcs" },
  { id: "3", name: "Sambar", sku: "FG-003", uom: "ml" },
  { id: "4", name: "Coconut Chutney", sku: "FG-004", uom: "g" },
  { id: "5", name: "Green Chutney", sku: "FG-005", uom: "g" },
  { id: "6", name: "Tomato Chutney", sku: "FG-006", uom: "g" },
]

interface ComboComponent {
  itemId: string
  itemName: string
  qty: number
  uom: string
}

interface ComboFormData {
  name: string
  code: string
  sellingPrice: number
  description: string
  components: ComboComponent[]
}

export default function ComboMasterPage() {
  const [combos, setCombos] = useState(mockCombos)
  const [searchTerm, setSearchTerm] = useState("")
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [editingCombo, setEditingCombo] = useState<any>(null)
  const [viewingCombo, setViewingCombo] = useState<any>(null)

  const [formData, setFormData] = useState<ComboFormData>({
    name: "",
    code: "",
    sellingPrice: 0,
    description: "",
    components: [],
  })

  const filteredCombos = combos.filter(
    (combo) =>
      combo.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      combo.code.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleCreateCombo = () => {
    if (!formData.name || !formData.code || formData.sellingPrice <= 0 || formData.components.length === 0) {
      toast.error("Please fill all required fields and add at least one component")
      return
    }

    const newCombo = {
      id: Date.now().toString(),
      name: formData.name,
      code: formData.code,
      sellingPrice: formData.sellingPrice,
      isActive: true,
      components: formData.components,
      actualCost: formData.components.reduce((sum, comp) => sum + comp.qty * 5, 0), // Mock cost calculation
      profit: formData.sellingPrice - formData.components.reduce((sum, comp) => sum + comp.qty * 5, 0),
      margin:
        ((formData.sellingPrice - formData.components.reduce((sum, comp) => sum + comp.qty * 5, 0)) /
          formData.sellingPrice) *
        100,
    }

    setCombos([...combos, newCombo])
    resetForm()
    setIsCreateDialogOpen(false)
    toast.success("Combo created successfully")
  }

  const resetForm = () => {
    setFormData({
      name: "",
      code: "",
      sellingPrice: 0,
      description: "",
      components: [],
    })
    setEditingCombo(null)
  }

  const addComponent = () => {
    setFormData({
      ...formData,
      components: [...formData.components, { itemId: "", itemName: "", qty: 0, uom: "" }],
    })
  }

  const updateComponent = (index: number, field: string, value: any) => {
    const updatedComponents = [...formData.components]
    if (field === "itemId") {
      const selectedItem = mockFinishedItems.find((item) => item.id === value)
      if (selectedItem) {
        updatedComponents[index] = {
          ...updatedComponents[index],
          itemId: value,
          itemName: selectedItem.name,
          uom: selectedItem.uom,
        }
      }
    } else {
      updatedComponents[index] = { ...updatedComponents[index], [field]: value }
    }
    setFormData({ ...formData, components: updatedComponents })
  }

  const removeComponent = (index: number) => {
    const updatedComponents = formData.components.filter((_, i) => i !== index)
    setFormData({ ...formData, components: updatedComponents })
  }

  const toggleComboStatus = (id: string) => {
    setCombos(combos.map((combo) => (combo.id === id ? { ...combo, isActive: !combo.isActive } : combo)))
    toast.success("Combo status updated")
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between space-y-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Combo Master</h2>
          <p className="text-muted-foreground">Create and manage combo products with multiple components</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => resetForm()}>
              <Plus className="mr-2 h-4 w-4" />
              Create Combo
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Combo</DialogTitle>
              <DialogDescription>
                Define a combo product with multiple components and set selling price
              </DialogDescription>
            </DialogHeader>

            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="name">Combo Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Enter combo name"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="code">Combo Code *</Label>
                  <Input
                    id="code"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    placeholder="Enter combo code"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="sellingPrice">Selling Price (₹) *</Label>
                  <Input
                    id="sellingPrice"
                    type="number"
                    value={formData.sellingPrice}
                    onChange={(e) => setFormData({ ...formData, sellingPrice: Number.parseFloat(e.target.value) || 0 })}
                    placeholder="0.00"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="description">Description</Label>
                  <Input
                    id="description"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Optional description"
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Components *</Label>
                  <Button type="button" variant="outline" size="sm" onClick={addComponent}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Component
                  </Button>
                </div>

                {formData.components.length > 0 && (
                  <div className="border rounded-lg">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Item</TableHead>
                          <TableHead>Quantity</TableHead>
                          <TableHead>UOM</TableHead>
                          <TableHead className="w-[50px]">Action</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {formData.components.map((component, index) => (
                          <TableRow key={index}>
                            <TableCell>
                              <Select
                                value={component.itemId}
                                onValueChange={(value) => updateComponent(index, "itemId", value)}
                              >
                                <SelectTrigger>
                                  <SelectValue placeholder="Select item" />
                                </SelectTrigger>
                                <SelectContent>
                                  {mockFinishedItems.map((item) => (
                                    <SelectItem key={item.id} value={item.id}>
                                      {item.name} ({item.sku})
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </TableCell>
                            <TableCell>
                              <Input
                                type="number"
                                value={component.qty}
                                onChange={(e) => updateComponent(index, "qty", Number.parseFloat(e.target.value) || 0)}
                                placeholder="0"
                              />
                            </TableCell>
                            <TableCell>
                              <Input value={component.uom} disabled />
                            </TableCell>
                            <TableCell>
                              <Button type="button" variant="ghost" size="sm" onClick={() => removeComponent(index)}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </div>
            </div>

            <DialogFooter>
              <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleCreateCombo}>Create Combo</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      <div className="flex items-center space-x-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search combos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-8"
          />
        </div>
      </div>

      <div className="rounded-md border">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Combo Name</TableHead>
              <TableHead>Code</TableHead>
              <TableHead>Selling Price</TableHead>
              <TableHead>Components</TableHead>
              <TableHead>Actual Cost</TableHead>
              <TableHead>Profit</TableHead>
              <TableHead>Margin %</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredCombos.map((combo) => (
              <TableRow key={combo.id}>
                <TableCell className="font-medium">{combo.name}</TableCell>
                <TableCell>{combo.code}</TableCell>
                <TableCell>₹{combo.sellingPrice.toFixed(2)}</TableCell>
                <TableCell>
                  <Badge variant="secondary">{combo.components.length} items</Badge>
                </TableCell>
                <TableCell>₹{combo.actualCost.toFixed(2)}</TableCell>
                <TableCell className={combo.profit > 0 ? "text-green-600" : "text-red-600"}>
                  ₹{combo.profit.toFixed(2)}
                </TableCell>
                <TableCell className={combo.margin > 0 ? "text-green-600" : "text-red-600"}>
                  {combo.margin.toFixed(1)}%
                </TableCell>
                <TableCell>
                  <Badge variant={combo.isActive ? "default" : "secondary"}>
                    {combo.isActive ? "Active" : "Inactive"}
                  </Badge>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    <Button variant="ghost" size="sm" onClick={() => setViewingCombo(combo)}>
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => toggleComboStatus(combo.id)}>
                      {combo.isActive ? "Deactivate" : "Activate"}
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      {/* View Combo Dialog */}
      <Dialog open={!!viewingCombo} onOpenChange={() => setViewingCombo(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Combo Details: {viewingCombo?.name}</DialogTitle>
          </DialogHeader>
          {viewingCombo && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Code</Label>
                  <p className="text-sm text-muted-foreground">{viewingCombo.code}</p>
                </div>
                <div>
                  <Label>Selling Price</Label>
                  <p className="text-sm text-muted-foreground">₹{viewingCombo.sellingPrice.toFixed(2)}</p>
                </div>
              </div>

              <div>
                <Label>Components</Label>
                <div className="mt-2 border rounded-lg">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Item</TableHead>
                        <TableHead>Quantity</TableHead>
                        <TableHead>UOM</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {viewingCombo.components.map((component: any, index: number) => (
                        <TableRow key={index}>
                          <TableCell>{component.itemName}</TableCell>
                          <TableCell>{component.qty}</TableCell>
                          <TableCell>{component.uom}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>Actual Cost</Label>
                  <p className="text-sm text-muted-foreground">₹{viewingCombo.actualCost.toFixed(2)}</p>
                </div>
                <div>
                  <Label>Profit</Label>
                  <p className={`text-sm ${viewingCombo.profit > 0 ? "text-green-600" : "text-red-600"}`}>
                    ₹{viewingCombo.profit.toFixed(2)}
                  </p>
                </div>
                <div>
                  <Label>Margin</Label>
                  <p className={`text-sm ${viewingCombo.margin > 0 ? "text-green-600" : "text-red-600"}`}>
                    {viewingCombo.margin.toFixed(1)}%
                  </p>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
