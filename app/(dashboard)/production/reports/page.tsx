"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'
import { Download, Calendar, ChefHat, Warehouse, Building2, Package } from 'lucide-react'

// Sample data for reports
const dailyProductionData = [
  { date: "2024-01-15", centralized: 120, decentralized: 85, total: 205 },
  { date: "2024-01-16", centralized: 135, decentralized: 92, total: 227 },
  { date: "2024-01-17", centralized: 110, decentralized: 78, total: 188 },
  { date: "2024-01-18", centralized: 145, decentralized: 105, total: 250 },
  { date: "2024-01-19", centralized: 128, decentralized: 88, total: 216 },
  { date: "2024-01-20", centralized: 152, decentralized: 112, total: 264 }
]

const workflowDistribution = [
  { name: "Centralized", value: 65, color: "#3b82f6" },
  { name: "Decentralized", value: 35, color: "#10b981" }
]

const unitProductionData = [
  {
    unitName: "Central Kitchen",
    type: "Kitchen",
    totalProduction: 890,
    centralizedProduction: 890,
    decentralizedProduction: 0,
    warehouseStored: 890,
    directConsumed: 0
  },
  {
    unitName: "Downtown Restaurant",
    type: "Restaurant",
    totalProduction: 245,
    centralizedProduction: 0,
    decentralizedProduction: 245,
    warehouseStored: 0,
    directConsumed: 245
  },
  {
    unitName: "Mall Restaurant",
    type: "Restaurant",
    totalProduction: 180,
    centralizedProduction: 0,
    decentralizedProduction: 180,
    warehouseStored: 0,
    directConsumed: 180
  }
]

const itemProductionSummary = [
  {
    itemName: "Chicken Biryani",
    category: "Main Course",
    totalProduced: 450,
    centralizedQty: 300,
    decentralizedQty: 150,
    warehouseStock: 300,
    directConsumed: 150
  },
  {
    itemName: "Mutton Curry",
    category: "Main Course",
    totalProduced: 280,
    centralizedQty: 200,
    decentralizedQty: 80,
    warehouseStock: 200,
    directConsumed: 80
  },
  {
    itemName: "Fresh Lime Soda",
    category: "Beverages",
    totalProduced: 320,
    centralizedQty: 0,
    decentralizedQty: 320,
    warehouseStock: 0,
    directConsumed: 320
  },
  {
    itemName: "Chocolate Cake Slice",
    category: "Desserts",
    totalProduced: 265,
    centralizedQty: 190,
    decentralizedQty: 75,
    warehouseStock: 190,
    directConsumed: 75
  }
]

export default function ProductionReportsPage() {
  const [activeTab, setActiveTab] = useState("overview")
  const [dateRange, setDateRange] = useState("week")
  const [selectedUnit, setSelectedUnit] = useState("all")

  const handleExportReport = (reportType: string) => {
    console.log(`Exporting ${reportType} report...`)
    // Implementation for report export
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center gap-4">
        <SidebarTrigger />
        <Separator orientation="vertical" className="h-6" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Production Reports</h1>
          <p className="text-muted-foreground">
            Analytics and insights for centralized vs decentralized production
          </p>
        </div>
      </div>

      {/* Report Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <Select value={dateRange} onValueChange={setDateRange}>
                <SelectTrigger className="w-[120px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                  <SelectItem value="month">This Month</SelectItem>
                  <SelectItem value="quarter">This Quarter</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-muted-foreground" />
              <Select value={selectedUnit} onValueChange={setSelectedUnit}>
                <SelectTrigger className="w-[160px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Units</SelectItem>
                  <SelectItem value="2">Central Kitchen</SelectItem>
                  <SelectItem value="3">Downtown Restaurant</SelectItem>
                  <SelectItem value="4">Mall Restaurant</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button variant="outline" onClick={() => handleExportReport("summary")}>
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="daily">Daily Production</TabsTrigger>
          <TabsTrigger value="units">Unit Analysis</TabsTrigger>
          <TabsTrigger value="items">Item Analysis</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          {/* Key Metrics */}
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Production</CardTitle>
                <Package className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">1,315</div>
                <p className="text-xs text-muted-foreground">Items this week</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Centralized</CardTitle>
                <Warehouse className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">890</div>
                <p className="text-xs text-muted-foreground">67.7% of total</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Decentralized</CardTitle>
                <ChefHat className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">425</div>
                <p className="text-xs text-muted-foreground">32.3% of total</p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Units</CardTitle>
                <Building2 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">3</div>
                <p className="text-xs text-muted-foreground">Production units</p>
              </CardContent>
            </Card>
          </div>

          {/* Charts */}
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Daily Production Trend</CardTitle>
                <CardDescription>Centralized vs Decentralized production over time</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={dailyProductionData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="centralized" fill="#3b82f6" name="Centralized" />
                    <Bar dataKey="decentralized" fill="#10b981" name="Decentralized" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Workflow Distribution</CardTitle>
                <CardDescription>Percentage split between production workflows</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={workflowDistribution}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}%`}
                    >
                      {workflowDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="daily" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Daily Kitchen Production</CardTitle>
                  <CardDescription>
                    Daily production output by workflow type
                  </CardDescription>
                </div>
                <Button variant="outline" onClick={() => handleExportReport("daily")}>
                  <Download className="h-4 w-4 mr-2" />
                  Export Daily Report
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Centralized Production</TableHead>
                    <TableHead>Decentralized Production</TableHead>
                    <TableHead>Total Production</TableHead>
                    <TableHead>Centralized %</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dailyProductionData.map((day) => (
                    <TableRow key={day.date}>
                      <TableCell className="font-medium">
                        {new Date(day.date).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Warehouse className="h-4 w-4 text-blue-600" />
                          <Badge variant="outline" className="bg-blue-50 text-blue-700">
                            {day.centralized}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <ChefHat className="h-4 w-4 text-green-600" />
                          <Badge variant="outline" className="bg-green-50 text-green-700">
                            {day.decentralized}
                          </Badge>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{day.total}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-16 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-600 h-2 rounded-full" 
                              style={{ width: `${(day.centralized / day.total) * 100}%` }}
                            ></div>
                          </div>
                          <span className="text-sm">
                            {Math.round((day.centralized / day.total) * 100)}%
                          </span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="units" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Unit Production Analysis</CardTitle>
                  <CardDescription>
                    Production breakdown by organization unit
                  </CardDescription>
                </div>
                <Button variant="outline" onClick={() => handleExportReport("units")}>
                  <Download className="h-4 w-4 mr-2" />
                  Export Unit Report
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Organization Unit</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Total Production</TableHead>
                    <TableHead>Warehouse Stored</TableHead>
                    <TableHead>Direct Consumed</TableHead>
                    <TableHead>Workflow Split</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {unitProductionData.map((unit) => (
                    <TableRow key={unit.unitName}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <Building2 className="h-4 w-4" />
                          {unit.unitName}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{unit.type}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{unit.totalProduction}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Warehouse className="h-4 w-4 text-blue-600" />
                          <span>{unit.warehouseStored}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <ChefHat className="h-4 w-4 text-green-600" />
                          <span>{unit.directConsumed}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {unit.centralizedProduction > 0 && (
                            <Badge variant="secondary" className="bg-blue-100 text-blue-800 text-xs">
                              C: {unit.centralizedProduction}
                            </Badge>
                          )}
                          {unit.decentralizedProduction > 0 && (
                            <Badge variant="secondary" className="bg-green-100 text-green-800 text-xs">
                              D: {unit.decentralizedProduction}
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="items" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Item Production Summary</CardTitle>
                  <CardDescription>
                    Production analysis by finished item
                  </CardDescription>
                </div>
                <Button variant="outline" onClick={() => handleExportReport("items")}>
                  <Download className="h-4 w-4 mr-2" />
                  Export Item Report
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Item Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Total Produced</TableHead>
                    <TableHead>Centralized Qty</TableHead>
                    <TableHead>Decentralized Qty</TableHead>
                    <TableHead>Storage vs Direct</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {itemProductionSummary.map((item) => (
                    <TableRow key={item.itemName}>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          <Package className="h-4 w-4" />
                          {item.itemName}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{item.category}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">{item.totalProduced}</Badge>
                      </TableCell>
                      <TableCell>
                        {item.centralizedQty > 0 ? (
                          <div className="flex items-center gap-2">
                            <Warehouse className="h-4 w-4 text-blue-600" />
                            <span>{item.centralizedQty}</span>
                          </div>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        {item.decentralizedQty > 0 ? (
                          <div className="flex items-center gap-2">
                            <ChefHat className="h-4 w-4 text-green-600" />
                            <span>{item.decentralizedQty}</span>
                          </div>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <div className="w-20 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-600 h-2 rounded-full" 
                              style={{ width: `${(item.warehouseStock / item.totalProduced) * 100}%` }}
                            ></div>
                          </div>
                          <span className="text-xs">
                            {Math.round((item.warehouseStock / item.totalProduced) * 100)}% stored
                          </span>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
