"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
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
import { Tags, Plus, Edit, Trash2, TreePine } from 'lucide-react'

const categories = [
  {
    id: 1,
    name: "Raw Materials",
    code: "RAW",
    level: 1,
    parentId: null,
    parentName: null,
    active: true,
    createdDate: "2024-01-15"
  },
  {
    id: 2,
    name: "Vegetables",
    code: "VEG",
    level: 2,
    parentId: 1,
    parentName: "Raw Materials",
    active: true,
    createdDate: "2024-01-16"
  },
  {
    id: 3,
    name: "Leafy Vegetables",
    code: "LEAFY",
    level: 3,
    parentId: 2,
    parentName: "Vegetables",
    active: true,
    createdDate: "2024-01-17"
  },
  {
    id: 4,
    name: "Finished Products",
    code: "FIN",
    level: 1,
    parentId: null,
    parentName: null,
    active: true,
    createdDate: "2024-01-15"
  },
  {
    id: 5,
    name: "Main Course",
    code: "MAIN",
    level: 2,
    parentId: 4,
    parentName: "Finished Products",
    active: true,
    createdDate: "2024-01-18"
  }
]

export default function CategoriesPage() {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  const [editingCategory, setEditingCategory] = useState<any>(null)
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    parentId: "none",
    active: true
  })

  const handleEdit = (category: any) => {
    setEditingCategory(category)
    setFormData({
      name: category.name,
      code: category.code,
      parentId: category.parentId ? category.parentId.toString() : "none",
      active: category.active
    })
    setIsDialogOpen(true)
  }

  const handleAdd = () => {
    setEditingCategory(null)
    setFormData({
      name: "",
      code: "",
      parentId: "none",
      active: true
    })
    setIsDialogOpen(true)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // Convert "none" back to empty string for backend processing
    const submitData = {
      ...formData,
      parentId: formData.parentId === "none" ? "" : formData.parentId
    }
    console.log("Form submitted:", submitData)
    setIsDialogOpen(false)
  }

  const getLevelColor = (level: number) => {
    switch (level) {
      case 1: return "bg-blue-100 text-blue-800"
      case 2: return "bg-green-100 text-green-800"
      case 3: return "bg-purple-100 text-purple-800"
      default: return "bg-gray-100 text-gray-800"
    }
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center gap-4">
        <SidebarTrigger />
        <Separator orientation="vertical" className="h-6" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Item Categories</h1>
          <p className="text-muted-foreground">
            Manage hierarchical category structure for inventory items
          </p>
        </div>
      </div>

      {/* Category Tree View */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <TreePine className="h-5 w-5" />
                Category Hierarchy
              </CardTitle>
              <CardDescription>
                Hierarchical view of item categories with parent-child relationships
              </CardDescription>
            </div>
            <Button onClick={handleAdd}>
              <Plus className="h-4 w-4 mr-2" />
              Add Category
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {categories
              .filter(cat => cat.parentId === null)
              .map((category) => (
                <div key={category.id} className="space-y-2">
                  <div className="flex items-center gap-2 p-3 border rounded-lg bg-slate-50">
                    <Tags className="h-4 w-4" />
                    <span className="font-medium">{category.name}</span>
                    <Badge variant="outline">{category.code}</Badge>
                    <Badge variant="secondary" className={getLevelColor(category.level)}>
                      Level {category.level}
                    </Badge>
                    {category.active ? (
                      <Badge variant="secondary" className="bg-green-100 text-green-800">Active</Badge>
                    ) : (
                      <Badge variant="secondary" className="bg-red-100 text-red-800">Inactive</Badge>
                    )}
                    <div className="ml-auto flex gap-1">
                      <Button size="sm" variant="ghost" onClick={() => handleEdit(category)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button size="sm" variant="ghost">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  {categories
                    .filter(child => child.parentId === category.id)
                    .map((child) => (
                      <div key={child.id} className="ml-6 space-y-2">
                        <div className="flex items-center gap-2 p-3 border rounded-lg">
                          <Tags className="h-4 w-4" />
                          <span className="font-medium">{child.name}</span>
                          <Badge variant="outline">{child.code}</Badge>
                          <Badge variant="secondary" className={getLevelColor(child.level)}>
                            Level {child.level}
                          </Badge>
                          {child.active ? (
                            <Badge variant="secondary" className="bg-green-100 text-green-800">Active</Badge>
                          ) : (
                            <Badge variant="secondary" className="bg-red-100 text-red-800">Inactive</Badge>
                          )}
                          <div className="ml-auto flex gap-1">
                            <Button size="sm" variant="ghost" onClick={() => handleEdit(child)}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="ghost">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                        {categories
                          .filter(grandChild => grandChild.parentId === child.id)
                          .map((grandChild) => (
                            <div key={grandChild.id} className="ml-6">
                              <div className="flex items-center gap-2 p-3 border rounded-lg">
                                <Tags className="h-4 w-4" />
                                <span className="font-medium">{grandChild.name}</span>
                                <Badge variant="outline">{grandChild.code}</Badge>
                                <Badge variant="secondary" className={getLevelColor(grandChild.level)}>
                                  Level {grandChild.level}
                                </Badge>
                                {grandChild.active ? (
                                  <Badge variant="secondary" className="bg-green-100 text-green-800">Active</Badge>
                                ) : (
                                  <Badge variant="secondary" className="bg-red-100 text-red-800">Inactive</Badge>
                                )}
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

      {/* Categories Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Categories</CardTitle>
          <CardDescription>
            Complete list of all item categories with details
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Code</TableHead>
                <TableHead>Level</TableHead>
                <TableHead>Parent Category</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Created</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {categories.map((category) => (
                <TableRow key={category.id}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      <Tags className="h-4 w-4" />
                      {category.name}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{category.code}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={getLevelColor(category.level)}>
                      Level {category.level}
                    </Badge>
                  </TableCell>
                  <TableCell>{category.parentName || "-"}</TableCell>
                  <TableCell>
                    {category.active ? (
                      <Badge variant="secondary" className="bg-green-100 text-green-800">Active</Badge>
                    ) : (
                      <Badge variant="secondary" className="bg-red-100 text-red-800">Inactive</Badge>
                    )}
                  </TableCell>
                  <TableCell>{new Date(category.createdDate).toLocaleDateString()}</TableCell>
                  <TableCell>
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" onClick={() => handleEdit(category)}>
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

      {/* Add/Edit Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>
              {editingCategory ? "Edit Category" : "Add Category"}
            </DialogTitle>
            <DialogDescription>
              {editingCategory 
                ? "Update the category details below."
                : "Create a new item category in your hierarchy."
              }
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="name">Category Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Enter category name"
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="code">Category Code</Label>
                <Input
                  id="code"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  placeholder="Enter category code"
                  required
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="parent">Parent Category</Label>
                <Select value={formData.parentId} onValueChange={(value) => setFormData({ ...formData, parentId: value })}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select parent category (optional)" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">None (Root Level)</SelectItem>
                    {categories.map((category) => (
                      <SelectItem key={category.id} value={category.id.toString()}>
                        {category.name} ({category.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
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
                {editingCategory ? "Update Category" : "Create Category"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
