"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Building2, Package, TrendingUp, AlertTriangle, Plus, Edit, Eye, ChefHat, Warehouse } from "lucide-react"

const tenantData = {
  name: "Golden Fork Restaurant Chain",
  status: "Active",
  createdDate: "2024-01-15",
  totalUnits: 12,
  totalWarehouses: 8,
  totalItems: 450,
  pendingIndents: 5,
}

const organizationTree = [
  {
    id: 1,
    name: "Head Office",
    type: "HO",
    children: [
      {
        id: 2,
        name: "Central Kitchen",
        type: "Kitchen",
        children: [
          { id: 3, name: "Downtown Restaurant", type: "Restaurant" },
          { id: 4, name: "Mall Restaurant", type: "Restaurant" },
        ],
      },
      {
        id: 5,
        name: "Central Store",
        type: "Store",
        children: [],
      },
    ],
  },
]

const productionData = [
  { kitchen: "Central Kitchen", value: 125000, items: 45 },
  { kitchen: "Downtown Kitchen", value: 85000, items: 32 },
  { kitchen: "Mall Kitchen", value: 95000, items: 38 },
]

const grnData = [
  { store: "Central Store", value: 450000, orders: 28 },
  { store: "Downtown Store", value: 180000, orders: 15 },
  { store: "Mall Store", value: 220000, orders: 18 },
]

const priceSpikeItems = [
  { item: "Tomatoes", currentPrice: 45, previousPrice: 32, spike: 40.6, category: "Vegetables" },
  { item: "Onions", currentPrice: 38, previousPrice: 28, spike: 35.7, category: "Vegetables" },
  { item: "Chicken Breast", currentPrice: 280, previousPrice: 220, spike: 27.3, category: "Meat" },
  { item: "Cooking Oil", currentPrice: 165, previousPrice: 130, spike: 26.9, category: "Pantry" },
]

export default function DashboardPage() {
  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center gap-4">
        <SidebarTrigger />
        <Separator orientation="vertical" className="h-6" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Tenant Dashboard</h1>
          <p className="text-muted-foreground">Overview of your restaurant inventory management system</p>
        </div>
      </div>

      {/* Tenant Info Card */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="h-5 w-5" />
                {tenantData.name}
              </CardTitle>
              <CardDescription>Created on {new Date(tenantData.createdDate).toLocaleDateString()}</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="bg-green-100 text-green-800">
                {tenantData.status}
              </Badge>
              <Button size="sm" variant="outline">
                <Edit className="h-4 w-4 mr-2" />
                Edit Tenant
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Organization Units</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{tenantData.totalUnits}</div>
            <p className="text-xs text-muted-foreground">Active units across chain</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Warehouses</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{tenantData.totalWarehouses}</div>
            <p className="text-xs text-muted-foreground">Storage locations</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Items</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{tenantData.totalItems}</div>
            <p className="text-xs text-muted-foreground">In inventory system</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Indents</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{tenantData.pendingIndents}</div>
            <p className="text-xs text-muted-foreground">Require attention</p>
          </CardContent>
        </Card>
      </div>

      {/* New Metrics Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <h2 className="text-2xl font-bold tracking-tight">Key Performance Metrics</h2>
          <Badge variant="secondary">Live Data</Badge>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {/* Production Value Kitchen-wise */}
          <Card className="border-2 border-blue-200">
            <CardHeader className="bg-blue-50">
              <CardTitle className="flex items-center gap-2 text-blue-800">
                <ChefHat className="h-5 w-5" />
                Production Value (Kitchen-wise)
              </CardTitle>
              <CardDescription>Total production value by kitchen</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-4">
                {productionData.map((kitchen) => (
                  <div key={kitchen.kitchen} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium">{kitchen.kitchen}</p>
                      <p className="text-sm text-muted-foreground">{kitchen.items} items produced</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg">₹{kitchen.value.toLocaleString()}</p>
                    </div>
                  </div>
                ))}
                <Separator />
                <div className="flex items-center justify-between font-bold text-lg bg-blue-100 p-3 rounded-lg">
                  <span>Total Production</span>
                  <span className="text-blue-800">
                    ₹{productionData.reduce((sum, k) => sum + k.value, 0).toLocaleString()}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* GRN Value Store-wise */}
          <Card className="border-2 border-green-200">
            <CardHeader className="bg-green-50">
              <CardTitle className="flex items-center gap-2 text-green-800">
                <Warehouse className="h-5 w-5" />
                GRN Value (Store-wise)
              </CardTitle>
              <CardDescription>Total GRN value by store</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-4">
                {grnData.map((store) => (
                  <div key={store.store} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium">{store.store}</p>
                      <p className="text-sm text-muted-foreground">{store.orders} GRN orders</p>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-lg">₹{store.value.toLocaleString()}</p>
                    </div>
                  </div>
                ))}
                <Separator />
                <div className="flex items-center justify-between font-bold text-lg bg-green-100 p-3 rounded-lg">
                  <span>Total GRN Value</span>
                  <span className="text-green-800">
                    ₹{grnData.reduce((sum, s) => sum + s.value, 0).toLocaleString()}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Price Spike Items */}
          <Card className="border-2 border-red-200">
            <CardHeader className="bg-red-50">
              <CardTitle className="flex items-center gap-2 text-red-800">
                <TrendingUp className="h-5 w-5" />
                Price Spike Items
              </CardTitle>
              <CardDescription>Items with &gt;25% price increase</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <div className="space-y-4">
                {priceSpikeItems.map((item) => (
                  <div key={item.item} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div>
                      <p className="font-medium">{item.item}</p>
                      <p className="text-sm text-muted-foreground">{item.category}</p>
                    </div>
                    <div className="text-right">
                      <Badge variant="destructive" className="mb-2">
                        +{item.spike.toFixed(1)}%
                      </Badge>
                      <p className="text-sm font-medium">
                        ₹{item.previousPrice} → ₹{item.currentPrice}
                      </p>
                    </div>
                  </div>
                ))}
                <div className="pt-2">
                  <Button size="sm" variant="outline" className="w-full bg-transparent">
                    <AlertTriangle className="h-4 w-4 mr-2" />
                    View All Price Changes
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Organization Tree */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Organizational Tree</CardTitle>
            <Button size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Unit
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {organizationTree.map((unit) => (
              <div key={unit.id} className="space-y-2">
                <div className="flex items-center gap-2 p-2 border rounded-lg">
                  <Building2 className="h-4 w-4" />
                  <span className="font-medium">{unit.name}</span>
                  <Badge variant="outline">{unit.type}</Badge>
                  <div className="ml-auto flex gap-1">
                    <Button size="sm" variant="ghost">
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button size="sm" variant="ghost">
                      <Edit className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
                {unit.children.map((child) => (
                  <div key={child.id} className="ml-6 space-y-2">
                    <div className="flex items-center gap-2 p-2 border rounded-lg">
                      <Building2 className="h-4 w-4" />
                      <span className="font-medium">{child.name}</span>
                      <Badge variant="outline">{child.type}</Badge>
                      <div className="ml-auto flex gap-1">
                        <Button size="sm" variant="ghost">
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="ghost">
                          <Edit className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    {child.children &&
                      child.children.map((grandChild) => (
                        <div key={grandChild.id} className="ml-6">
                          <div className="flex items-center gap-2 p-2 border rounded-lg">
                            <Building2 className="h-4 w-4" />
                            <span className="font-medium">{grandChild.name}</span>
                            <Badge variant="outline">{grandChild.type}</Badge>
                            <div className="ml-auto flex gap-1">
                              <Button size="sm" variant="ghost">
                                <Eye className="h-4 w-4" />
                              </Button>
                              <Button size="sm" variant="ghost">
                                <Edit className="h-4 w-4" />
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
    </div>
  )
}
