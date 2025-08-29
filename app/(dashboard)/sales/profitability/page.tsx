"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { CalendarIcon, Download, Filter, TrendingUp, TrendingDown } from "lucide-react"
import { format } from "date-fns"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

// Mock data
const mockRestaurants = [
  { id: "all", name: "All Restaurants" },
  { id: "1", name: "Downtown Restaurant" },
  { id: "2", name: "Mall Food Court" },
  { id: "3", name: "Airport Branch" },
]

const mockCombos = [
  { id: "all", name: "All Combos" },
  { id: "1", name: "Idly Combo" },
  { id: "2", name: "Dosa Combo" },
  { id: "3", name: "Vada Combo" },
]

const mockProfitabilityData = [
  {
    id: "1",
    restaurant: "Downtown Restaurant",
    combo: "Idly Combo",
    qtySold: 45,
    saleValue: 2025.0,
    actualCost: 1462.5,
    profit: 562.5,
    margin: 27.8,
    date: "2024-01-15",
  },
  {
    id: "2",
    restaurant: "Mall Food Court",
    combo: "Dosa Combo",
    qtySold: 32,
    saleValue: 2080.0,
    actualCost: 1344.0,
    profit: 736.0,
    margin: 35.4,
    date: "2024-01-15",
  },
  {
    id: "3",
    restaurant: "Airport Branch",
    combo: "Vada Combo",
    qtySold: 28,
    saleValue: 1400.0,
    actualCost: 1120.0,
    profit: 280.0,
    margin: 20.0,
    date: "2024-01-15",
  },
  {
    id: "4",
    restaurant: "Downtown Restaurant",
    combo: "Dosa Combo",
    qtySold: 38,
    saleValue: 2470.0,
    actualCost: 1596.0,
    profit: 874.0,
    margin: 35.4,
    date: "2024-01-14",
  },
]

export default function ProfitabilityDashboard() {
  const [selectedRestaurant, setSelectedRestaurant] = useState("all")
  const [selectedCombo, setSelectedCombo] = useState("all")
  const [dateFrom, setDateFrom] = useState<Date>()
  const [dateTo, setDateTo] = useState<Date>()

  // Filter data based on selections
  const filteredData = mockProfitabilityData.filter((item) => {
    const restaurantMatch =
      selectedRestaurant === "all" || item.restaurant === mockRestaurants.find((r) => r.id === selectedRestaurant)?.name
    const comboMatch = selectedCombo === "all" || item.combo === mockCombos.find((c) => c.id === selectedCombo)?.name
    // Add date filtering logic here if needed
    return restaurantMatch && comboMatch
  })

  // Calculate KPIs
  const calculateKPIs = () => {
    return filteredData.reduce(
      (kpis, item) => ({
        totalSales: kpis.totalSales + item.saleValue,
        totalCost: kpis.totalCost + item.actualCost,
        totalProfit: kpis.totalProfit + item.profit,
        totalQty: kpis.totalQty + item.qtySold,
      }),
      { totalSales: 0, totalCost: 0, totalProfit: 0, totalQty: 0 },
    )
  }

  const kpis = calculateKPIs()
  const overallMargin = kpis.totalSales > 0 ? (kpis.totalProfit / kpis.totalSales) * 100 : 0

  const exportToCSV = () => {
    const headers = ["Restaurant", "Combo", "Qty Sold", "Sale Value", "Actual Cost", "Profit", "Margin %", "Date"]
    const csvContent = [
      headers.join(","),
      ...filteredData.map((item) =>
        [
          item.restaurant,
          item.combo,
          item.qtySold,
          item.saleValue.toFixed(2),
          item.actualCost.toFixed(2),
          item.profit.toFixed(2),
          item.margin.toFixed(1),
          item.date,
        ].join(","),
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = "profitability-report.csv"
    a.click()
    window.URL.revokeObjectURL(url)
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Profitability Dashboard</h2>
          <p className="text-muted-foreground">Analyze combo sales profitability across restaurants</p>
        </div>
        <Button onClick={exportToCSV}>
          <Download className="mr-2 h-4 w-4" />
          Export CSV
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Restaurant</Label>
              <Select value={selectedRestaurant} onValueChange={setSelectedRestaurant}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {mockRestaurants.map((restaurant) => (
                    <SelectItem key={restaurant.id} value={restaurant.id}>
                      {restaurant.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Combo</Label>
              <Select value={selectedCombo} onValueChange={setSelectedCombo}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {mockCombos.map((combo) => (
                    <SelectItem key={combo.id} value={combo.id}>
                      {combo.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Date From</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn("w-full justify-start text-left font-normal", !dateFrom && "text-muted-foreground")}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateFrom ? format(dateFrom, "PPP") : <span>Pick date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar mode="single" selected={dateFrom} onSelect={setDateFrom} initialFocus />
                </PopoverContent>
              </Popover>
            </div>
            <div className="space-y-2">
              <Label>Date To</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn("w-full justify-start text-left font-normal", !dateTo && "text-muted-foreground")}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {dateTo ? format(dateTo, "PPP") : <span>Pick date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar mode="single" selected={dateTo} onSelect={setDateTo} initialFocus />
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* KPIs */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sales Value</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{kpis.totalSales.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">{kpis.totalQty} items sold</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Cost</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{kpis.totalCost.toFixed(2)}</div>
            <p className="text-xs text-muted-foreground">Actual production cost</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Profit</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${kpis.totalProfit > 0 ? "text-green-600" : "text-red-600"}`}>
              ₹{kpis.totalProfit.toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">Sales - Actual Cost</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Margin</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${overallMargin > 0 ? "text-green-600" : "text-red-600"}`}>
              {overallMargin.toFixed(1)}%
            </div>
            <p className="text-xs text-muted-foreground">Profit margin percentage</p>
          </CardContent>
        </Card>
      </div>

      {/* Profitability Table */}
      <Card>
        <CardHeader>
          <CardTitle>Profitability Analysis</CardTitle>
          <CardDescription>Detailed breakdown of combo sales profitability</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Restaurant</TableHead>
                <TableHead>Combo</TableHead>
                <TableHead>Qty Sold</TableHead>
                <TableHead>Sale Value</TableHead>
                <TableHead>Actual Cost</TableHead>
                <TableHead>Profit</TableHead>
                <TableHead>Margin %</TableHead>
                <TableHead>Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredData.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.restaurant}</TableCell>
                  <TableCell>{item.combo}</TableCell>
                  <TableCell>{item.qtySold}</TableCell>
                  <TableCell>₹{item.saleValue.toFixed(2)}</TableCell>
                  <TableCell>₹{item.actualCost.toFixed(2)}</TableCell>
                  <TableCell className={item.profit > 0 ? "text-green-600" : "text-red-600"}>
                    ₹{item.profit.toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={item.margin > 25 ? "default" : item.margin > 15 ? "secondary" : "destructive"}>
                      {item.margin.toFixed(1)}%
                    </Badge>
                  </TableCell>
                  <TableCell>{item.date}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
