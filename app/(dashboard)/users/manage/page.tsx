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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { UserCheck, Plus, Edit, Trash2, Search, Filter, Shield, Users, Eye, EyeOff, ArrowLeft } from "lucide-react"

// Sample data
const users = [
  {
    id: 1,
    username: "admin",
    email: "admin@restaurant.com",
    firstName: "System",
    lastName: "Administrator",
    roleId: 1,
    roleName: "Admin",
    orgUnitId: 1,
    orgUnitName: "Head Office",
    active: true,
    lastLogin: "2024-01-25T10:30:00",
    createdDate: "2024-01-15",
    permissions: ["all"],
  },
  {
    id: 2,
    username: "inv_manager",
    email: "inventory@restaurant.com",
    firstName: "John",
    lastName: "Smith",
    roleId: 2,
    roleName: "Inventory Manager",
    orgUnitId: 1,
    orgUnitName: "Head Office",
    active: true,
    lastLogin: "2024-01-25T09:15:00",
    createdDate: "2024-01-16",
    permissions: ["inventory_read", "inventory_write", "reports_read"],
  },
  {
    id: 3,
    username: "chef_kumar",
    email: "chef@restaurant.com",
    firstName: "Raj",
    lastName: "Kumar",
    roleId: 3,
    roleName: "Production Head",
    orgUnitId: 2,
    orgUnitName: "Central Kitchen",
    active: true,
    lastLogin: "2024-01-24T16:45:00",
    createdDate: "2024-01-17",
    permissions: ["recipes_read", "recipes_write", "production_read"],
  },
  {
    id: 4,
    username: "store_keeper",
    email: "store@restaurant.com",
    firstName: "Sarah",
    lastName: "Wilson",
    roleId: 4,
    roleName: "Store Keeper",
    orgUnitId: 3,
    orgUnitName: "Downtown Restaurant",
    active: true,
    lastLogin: "2024-01-25T08:00:00",
    createdDate: "2024-01-18",
    permissions: ["transfers_read", "transfers_write", "stock_read"],
  },
  {
    id: 5,
    username: "temp_user",
    email: "temp@restaurant.com",
    firstName: "Temp",
    lastName: "User",
    roleId: 4,
    roleName: "Store Keeper",
    orgUnitId: 4,
    orgUnitName: "Mall Restaurant",
    active: false,
    lastLogin: null,
    createdDate: "2024-01-20",
    permissions: ["transfers_read", "stock_read"],
  },
]

const roles = [
  {
    id: 1,
    name: "Admin",
    description: "Full system access with all permissions",
    permissions: ["all"],
    userCount: 1,
    active: true,
  },
  {
    id: 2,
    name: "Inventory Manager",
    description: "Manage inventory, items, and generate reports",
    permissions: [
      "inventory_read",
      "inventory_write",
      "items_read",
      "items_write",
      "reports_read",
      "categories_read",
      "categories_write",
    ],
    userCount: 1,
    active: true,
  },
  {
    id: 3,
    name: "Production Head",
    description: "Manage recipes, production, and kitchen operations",
    permissions: ["recipes_read", "recipes_write", "production_read", "production_write", "indents_read"],
    userCount: 1,
    active: true,
  },
  {
    id: 4,
    name: "Store Keeper",
    description: "Handle transfers, stock management, and receiving",
    permissions: ["transfers_read", "transfers_write", "stock_read", "receiving_read", "receiving_write"],
    userCount: 2,
    active: true,
  },
]

const organizationUnits = [
  { id: 1, name: "Head Office" },
  { id: 2, name: "Central Kitchen" },
  { id: 3, name: "Downtown Restaurant" },
  { id: 4, name: "Mall Restaurant" },
]

const allPermissions = [
  { id: "inventory_read", name: "View Inventory", category: "Inventory" },
  { id: "inventory_write", name: "Manage Inventory", category: "Inventory" },
  { id: "items_read", name: "View Items", category: "Master Data" },
  { id: "items_write", name: "Manage Items", category: "Master Data" },
  { id: "categories_read", name: "View Categories", category: "Master Data" },
  { id: "categories_write", name: "Manage Categories", category: "Master Data" },
  { id: "recipes_read", name: "View Recipes", category: "Production" },
  { id: "recipes_write", name: "Manage Recipes", category: "Production" },
  { id: "production_read", name: "View Production", category: "Production" },
  { id: "production_write", name: "Manage Production", category: "Production" },
  { id: "transfers_read", name: "View Transfers", category: "Transfers" },
  { id: "transfers_write", name: "Manage Transfers", category: "Transfers" },
  { id: "stock_read", name: "View Stock", category: "Stock" },
  { id: "receiving_read", name: "View Receiving", category: "Receiving" },
  { id: "receiving_write", name: "Manage Receiving", category: "Receiving" },
  { id: "indents_read", name: "View Indents", category: "Indents" },
  { id: "indents_write", name: "Manage Indents", category: "Indents" },
  { id: "reports_read", name: "View Reports", category: "Reports" },
  { id: "users_read", name: "View Users", category: "Administration" },
  { id: "users_write", name: "Manage Users", category: "Administration" },
]

export default function ManageUsersPage() {
  const [currentView, setCurrentView] = useState<"list" | "create-user" | "create-role">("list")
  const [editingUser, setEditingUser] = useState<any>(null)
  const [editingRole, setEditingRole] = useState<any>(null)
  const [activeTab, setActiveTab] = useState("users")
  const [searchTerm, setSearchTerm] = useState("")
  const [roleFilter, setRoleFilter] = useState("all")
  const [statusFilter, setStatusFilter] = useState("all")
  const [showPassword, setShowPassword] = useState(false)

  // User form state
  const [userFormData, setUserFormData] = useState({
    username: "",
    email: "",
    firstName: "",
    lastName: "",
    password: "",
    confirmPassword: "",
    roleId: "none",
    orgUnitId: "none",
    active: true,
  })

  // Role form state
  const [roleFormData, setRoleFormData] = useState({
    name: "",
    description: "",
    permissions: [] as string[],
    active: true,
  })

  const handleEditUser = (user: any) => {
    setEditingUser(user)
    setUserFormData({
      username: user.username,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      password: "",
      confirmPassword: "",
      roleId: user.roleId.toString(),
      orgUnitId: user.orgUnitId.toString(),
      active: user.active,
    })
    setCurrentView("create-user")
  }

  const handleAddUser = () => {
    setEditingUser(null)
    setUserFormData({
      username: "",
      email: "",
      firstName: "",
      lastName: "",
      password: "",
      confirmPassword: "",
      roleId: "none",
      orgUnitId: "none",
      active: true,
    })
    setCurrentView("create-user")
  }

  const handleEditRole = (role: any) => {
    setEditingRole(role)
    setRoleFormData({
      name: role.name,
      description: role.description,
      permissions: role.permissions,
      active: role.active,
    })
    setCurrentView("create-role")
  }

  const handleAddRole = () => {
    setEditingRole(null)
    setRoleFormData({
      name: "",
      description: "",
      permissions: [],
      active: true,
    })
    setCurrentView("create-role")
  }

  const handleUserSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (userFormData.password !== userFormData.confirmPassword) {
      alert("Passwords do not match")
      return
    }
    const submitData = {
      ...userFormData,
      roleId: userFormData.roleId === "none" ? "" : userFormData.roleId,
      orgUnitId: userFormData.orgUnitId === "none" ? "" : userFormData.orgUnitId,
    }
    console.log("User submitted:", submitData)
    setCurrentView("list")
  }

  const handleRoleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    console.log("Role submitted:", roleFormData)
    setCurrentView("list")
  }

  const handleCancel = () => {
    setCurrentView("list")
    setEditingUser(null)
    setEditingRole(null)
  }

  const handlePermissionToggle = (permissionId: string) => {
    const updatedPermissions = roleFormData.permissions.includes(permissionId)
      ? roleFormData.permissions.filter((p) => p !== permissionId)
      : [...roleFormData.permissions, permissionId]

    setRoleFormData({ ...roleFormData, permissions: updatedPermissions })
  }

  const filteredUsers = users.filter((user) => {
    const matchesSearch =
      user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      `${user.firstName} ${user.lastName}`.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesRole = roleFilter === "all" || user.roleId.toString() === roleFilter
    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "active" && user.active) ||
      (statusFilter === "inactive" && !user.active)

    return matchesSearch && matchesRole && matchesStatus
  })

  const getRoleColor = (roleName: string) => {
    switch (roleName) {
      case "Admin":
        return "bg-red-100 text-red-800"
      case "Inventory Manager":
        return "bg-blue-100 text-blue-800"
      case "Production Head":
        return "bg-green-100 text-green-800"
      case "Store Keeper":
        return "bg-yellow-100 text-yellow-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const groupedPermissions = allPermissions.reduce(
    (acc, permission) => {
      if (!acc[permission.category]) {
        acc[permission.category] = []
      }
      acc[permission.category].push(permission)
      return acc
    },
    {} as Record<string, typeof allPermissions>,
  )

  if (currentView === "create-user") {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center gap-4">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-6" />
          <div className="flex-1">
            <h1 className="text-3xl font-bold tracking-tight">{editingUser ? "Edit User" : "Create User"}</h1>
            <p className="text-muted-foreground">
              {editingUser
                ? "Update user account details and permissions"
                : "Create a new user account with role and organization assignment"}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleCancel}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <Button form="user-form" type="submit">
              {editingUser ? "Update User" : "Create User"}
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>User Details</CardTitle>
            <CardDescription>Configure user account information and access permissions</CardDescription>
          </CardHeader>
          <CardContent>
            <form id="user-form" onSubmit={handleUserSubmit} className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="firstName">First Name</Label>
                  <Input
                    id="firstName"
                    value={userFormData.firstName}
                    onChange={(e) => setUserFormData({ ...userFormData, firstName: e.target.value })}
                    placeholder="Enter first name"
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="lastName">Last Name</Label>
                  <Input
                    id="lastName"
                    value={userFormData.lastName}
                    onChange={(e) => setUserFormData({ ...userFormData, lastName: e.target.value })}
                    placeholder="Enter last name"
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    value={userFormData.username}
                    onChange={(e) => setUserFormData({ ...userFormData, username: e.target.value })}
                    placeholder="Enter username"
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={userFormData.email}
                    onChange={(e) => setUserFormData({ ...userFormData, email: e.target.value })}
                    placeholder="Enter email address"
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      value={userFormData.password}
                      onChange={(e) => setUserFormData({ ...userFormData, password: e.target.value })}
                      placeholder={editingUser ? "Leave blank to keep current" : "Enter password"}
                      required={!editingUser}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </Button>
                  </div>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <Input
                    id="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    value={userFormData.confirmPassword}
                    onChange={(e) => setUserFormData({ ...userFormData, confirmPassword: e.target.value })}
                    placeholder={editingUser ? "Leave blank to keep current" : "Confirm password"}
                    required={!editingUser}
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="role">Role</Label>
                  <Select
                    value={userFormData.roleId}
                    onValueChange={(value) => setUserFormData({ ...userFormData, roleId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select user role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Select Role</SelectItem>
                      {roles.map((role) => (
                        <SelectItem key={role.id} value={role.id.toString()}>
                          {role.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="orgUnit">Organization Unit</Label>
                  <Select
                    value={userFormData.orgUnitId}
                    onValueChange={(value) => setUserFormData({ ...userFormData, orgUnitId: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select organization unit" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="none">Select Organization</SelectItem>
                      {organizationUnits.map((unit) => (
                        <SelectItem key={unit.id} value={unit.id.toString()}>
                          {unit.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="active"
                  checked={userFormData.active}
                  onCheckedChange={(checked) => setUserFormData({ ...userFormData, active: checked })}
                />
                <Label htmlFor="active">Active User</Label>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    )
  }

  if (currentView === "create-role") {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center gap-4">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-6" />
          <div className="flex-1">
            <h1 className="text-3xl font-bold tracking-tight">{editingRole ? "Edit Role" : "Create Role"}</h1>
            <p className="text-muted-foreground">
              {editingRole ? "Update role details and permissions" : "Create a new role with specific permissions"}
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleCancel}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <Button form="role-form" type="submit">
              {editingRole ? "Update Role" : "Create Role"}
            </Button>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Role Details</CardTitle>
            <CardDescription>Configure role information and assign permissions</CardDescription>
          </CardHeader>
          <CardContent>
            <form id="role-form" onSubmit={handleRoleSubmit} className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="roleName">Role Name</Label>
                  <Input
                    id="roleName"
                    value={roleFormData.name}
                    onChange={(e) => setRoleFormData({ ...roleFormData, name: e.target.value })}
                    placeholder="Enter role name"
                    required
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="roleDescription">Description</Label>
                  <Input
                    id="roleDescription"
                    value={roleFormData.description}
                    onChange={(e) => setRoleFormData({ ...roleFormData, description: e.target.value })}
                    placeholder="Enter role description"
                    required
                  />
                </div>
              </div>

              <div className="grid gap-2">
                <Label>Permissions</Label>
                <div className="border rounded-lg p-4 max-h-96 overflow-y-auto">
                  {Object.entries(groupedPermissions).map(([category, permissions]) => (
                    <div key={category} className="mb-4">
                      <h4 className="font-medium text-sm mb-2 text-muted-foreground">{category}</h4>
                      <div className="grid gap-2 ml-4">
                        {permissions.map((permission) => (
                          <div key={permission.id} className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              id={permission.id}
                              checked={roleFormData.permissions.includes(permission.id)}
                              onChange={() => handlePermissionToggle(permission.id)}
                              className="rounded"
                            />
                            <Label htmlFor={permission.id} className="text-sm">
                              {permission.name}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="roleActive"
                  checked={roleFormData.active}
                  onCheckedChange={(checked) => setRoleFormData({ ...roleFormData, active: checked })}
                />
                <Label htmlFor="roleActive">Active Role</Label>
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
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Users & Roles</h1>
          <p className="text-muted-foreground">Manage user accounts and role-based access control</p>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="roles">Roles & Permissions</TabsTrigger>
          <TabsTrigger value="stats">Statistics</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="space-y-4">
          {/* Stats Cards */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Users</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{users.length}</div>
                <p className="text-xs text-muted-foreground">System users</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                <UserCheck className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">{users.filter((u) => u.active).length}</div>
                <p className="text-xs text-muted-foreground">Currently active</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Roles</CardTitle>
                <Shield className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{roles.length}</div>
                <p className="text-xs text-muted-foreground">User roles</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Recent Logins</CardTitle>
                <UserCheck className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {
                    users.filter(
                      (u) => u.lastLogin && new Date(u.lastLogin) > new Date(Date.now() - 24 * 60 * 60 * 1000),
                    ).length
                  }
                </div>
                <p className="text-xs text-muted-foreground">Last 24 hours</p>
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
                    placeholder="Search by username, email, or name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="max-w-sm"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-muted-foreground" />
                  <Select value={roleFilter} onValueChange={setRoleFilter}>
                    <SelectTrigger className="w-[140px]">
                      <SelectValue placeholder="Role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Roles</SelectItem>
                      {roles.map((role) => (
                        <SelectItem key={role.id} value={role.id.toString()}>
                          {role.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="w-[140px]">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Users Table */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>System Users</CardTitle>
                  <CardDescription>Manage user accounts and access permissions</CardDescription>
                </div>
                <Button onClick={handleAddUser}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add User
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>User</TableHead>
                    <TableHead>Username</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Organization</TableHead>
                    <TableHead>Last Login</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredUsers.map((user) => (
                    <TableRow key={user.id}>
                      <TableCell>
                        <div>
                          <div className="font-medium">
                            {user.firstName} {user.lastName}
                          </div>
                          <div className="text-sm text-muted-foreground">{user.email}</div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{user.username}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={getRoleColor(user.roleName)}>
                          {user.roleName}
                        </Badge>
                      </TableCell>
                      <TableCell>{user.orgUnitName}</TableCell>
                      <TableCell>
                        {user.lastLogin ? (
                          <div className="text-sm">
                            {new Date(user.lastLogin).toLocaleDateString()}
                            <div className="text-xs text-muted-foreground">
                              {new Date(user.lastLogin).toLocaleTimeString()}
                            </div>
                          </div>
                        ) : (
                          <span className="text-muted-foreground">Never</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {user.active ? (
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
                          <Button size="sm" variant="ghost" onClick={() => handleEditUser(user)}>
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

        <TabsContent value="roles" className="space-y-4">
          {/* Roles Table */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>User Roles</CardTitle>
                  <CardDescription>Manage roles and their permissions</CardDescription>
                </div>
                <Button onClick={handleAddRole}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Role
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Role Name</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>Users</TableHead>
                    <TableHead>Permissions</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {roles.map((role) => (
                    <TableRow key={role.id}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <Shield className="h-4 w-4" />
                          {role.name}
                        </div>
                      </TableCell>
                      <TableCell>{role.description}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{role.userCount} users</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {role.permissions.includes("all") ? "All" : `${role.permissions.length} permissions`}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {role.active ? (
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
                          <Button size="sm" variant="ghost" onClick={() => handleEditRole(role)}>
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

        <TabsContent value="stats" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>User Statistics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span>Total Users:</span>
                  <span className="font-bold">{users.length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Active Users:</span>
                  <span className="font-bold text-green-600">{users.filter((u) => u.active).length}</span>
                </div>
                <div className="flex justify-between">
                  <span>Inactive Users:</span>
                  <span className="font-bold text-red-600">{users.filter((u) => !u.active).length}</span>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Users by Role</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {roles.map((role) => (
                    <div key={role.id} className="flex justify-between">
                      <span>{role.name}:</span>
                      <Badge variant="secondary" className={getRoleColor(role.name)}>
                        {role.userCount}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}
