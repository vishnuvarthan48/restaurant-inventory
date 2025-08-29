"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { CalendarIcon, Plus, Search, ShoppingCart, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { format } from "date-fns"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

// Mock data
const mockRestaurants = [
  { id: "1", name: "Downtown Restaurant", code: "DTR-001" },
  { id: "2", name: "Mall Food Court", code: "MFC-001" },
  { id: "3", name: "Airport Branch", code: "APT-001" },
]

const mockCombos = [
  {
    id: "1",
    name: "Idly Combo",
    code: "IDLY-001",
    sellingPrice: 45.0,
    actualCost: 32.5,
    components: [
      { itemName: "Idly", qty: 3, uom: "Pcs", unitCost: 8.0 },
      { itemName: "Sambar", qty: 100, uom: "ml", unitCost: 0.15 },
      { itemName: "Coconut Chutney", qty: 50, uom: "g", unitCost: 0.12 },
      { itemName: "Green Chutney", qty: 50, uom: "g", unitCost: 0.1 },
    ],
  },
  {
    id: "2",
    name: "Dosa Combo",
    code: "DOSA-001",
    sellingPrice: 65.0,
    actualCost: 42.0,
    components: [
      { itemName: "Plain Dosa", qty: 1, uom: "Pcs", unitCost: 25.0 },
      { itemName: "Sambar", qty: 150, uom: "ml", unitCost: 0.15 },
      { itemName: "Coconut Chutney", qty: 75, uom: "g", unitCost: 0.12 },
      { itemName: "Tomato Chutney", qty: 50, uom: "g", unitCost: 0.08 },
    ],
  },
]

interface SalesLineItem {
  id: string
  comboId: string
  comboName: string
  comboCode: string
  qtySold: number
  sellingPrice: number
  actualCost: number
  totalSaleValue: number
  totalActualCost: number
  profit: number
  margin: number
}

export default function SalesEntryPage() {
  const [selectedRestaurant, setSelectedRestaurant] = useState("")
  const [saleDate, setSaleDate] = useState<Date>(new Date())
  const [salesItems, setSalesItems] = useState<SalesLineItem[]>([])
  const [searchTerm, setSearchTerm] = useState("")

  const filteredCombos = mockCombos.filter(
    (combo) =>
      combo.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      combo.code.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const addComboToSale = (combo: any, qty = 1) => {
    if (!selectedRestaurant) {
      toast.error("Please select a restaurant first")
      return
    }

    const existingItem = salesItems.find((item) => item.comboId === combo.id)

    if (existingItem) {
      // Update existing item
      const updatedItems = salesItems.map((item) => {
        if (item.comboId === combo.id) {
          const newQty = item.qtySold + qty
          const totalSaleValue = newQty * combo.sellingPrice
          const totalActualCost = newQty * combo.actualCost
          const profit = totalSaleValue - totalActualCost
          const margin = (profit / totalSaleValue) * 100

          return {
            ...item,
            qtySold: newQty,
            totalSaleValue,
            totalActualCost,
            profit,
            margin,
          }
        }
        return item
      })
      setSalesItems(updatedItems)
    } else {
      // Add new item
      const totalSaleValue = qty * combo.sellingPrice
      const totalActualCost = qty * combo.actualCost
      const profit = totalSaleValue - totalActualCost
      const margin = (profit / totalSaleValue) * 100

      const newItem: SalesLineItem = {
        id: Date.now().toString(),
        comboId: combo.id,
        comboName: combo.name,
        comboCode: combo.code,
        qtySold: qty,
        sellingPrice: combo.sellingPrice,
        actualCost: combo.actualCost,
        totalSaleValue,
        totalActualCost,
        profit,
        margin,
      }

      setSalesItems([...salesItems, newItem])
    }

    toast.success(`${combo.name} added to sale`)
  }

  const updateItemQuantity = (itemId: string, newQty: number) => {
    if (newQty <= 0) {
      removeItem(itemId)
      return
    }

    const updatedItems = salesItems.map((item) => {
      if (item.id === itemId) {
        const totalSaleValue = newQty * item.sellingPrice
        const totalActualCost = newQty * item.actualCost
        const profit = totalSaleValue - totalActualCost
        const margin = (profit / totalSaleValue) * 100

        return {
          ...item,
          qtySold: newQty,
          totalSaleValue,
          totalActualCost,
          profit,
          margin,
        }
      }
      return item
    })
    setSalesItems(updatedItems)
  }

  const removeItem = (itemId: string) => {
    setSalesItems(salesItems.filter((item) => item.id !== itemId))
    toast.success("Item removed from sale")
  }

  const calculateTotals = () => {
    return salesItems.reduce(
      (totals, item) => ({
        totalSaleValue: totals.totalSaleValue + item.totalSaleValue,
        totalActualCost: totals.totalActualCost + item.totalActualCost,
        totalProfit: totals.totalProfit + item.profit,
      }),
      { totalSaleValue: 0, totalActualCost: 0, totalProfit: 0 },
    )
  }

  const handleSubmitSale = () => {
    if (!selectedRestaurant || salesItems.length === 0) {
      toast.error("Please select restaurant and add items to sale")
      return
    }

    // Here you would submit to backend
    toast.success("Sales entry submitted successfully")

    // Reset form
    setSalesItems([])
    setSelectedRestaurant("")
    setSaleDate(new Date())
  }

  const totals = calculateTotals()
  const overallMargin = totals.totalSaleValue > 0 ? (totals.totalProfit / totals.totalSaleValue) * 100 : 0

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Sales Entry</h2>
          <p className="text-muted-foreground">Record combo sales and track profitability</p>
        </div>
        <Button onClick={handleSubmitSale} disabled={salesItems.length === 0}>
          <ShoppingCart className="mr-2 h-4 w-4" />
          Submit Sale
        </Button>
      </div>

      {/* Sale Header */}
      <Card>
        <CardHeader>
          <CardTitle>Sale Information</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="restaurant">Restaurant *</Label>
              <Select value={selectedRestaurant} onValueChange={setSelectedRestaurant}>
                <SelectTrigger>
                  <SelectValue placeholder="Select restaurant" />
                </SelectTrigger>
                <SelectContent>
                  {mockRestaurants.map((restaurant) => (
                    <SelectItem key={restaurant.id} value={restaurant.id}>
                      {restaurant.name} ({restaurant.code})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Sale Date *</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn("w-full justify-start text-left font-normal", !saleDate && "text-muted-foreground")}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {saleDate ? format(saleDate, "PPP") : <span>Pick a date</span>}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0">
                  <Calendar
                    mode="single"
                    selected={saleDate}
                    onSelect={(date) => date && setSaleDate(date)}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-6">
        {/* Left Panel - Sales Items */}
        <Card>
          <CardHeader>
            <CardTitle>Sales Items</CardTitle>
            <CardDescription>Items added to current sale</CardDescription>
          </CardHeader>
          <CardContent>
            {salesItems.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">No items added to sale yet</div>
            ) : (
              <div className="space-y-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Combo</TableHead>
                      <TableHead>Qty</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead>Action</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {salesItems.map((item) => (
                      <TableRow key={item.id}>
                        <TableCell>
                          <div>
                            <p className="font-medium">{item.comboName}</p>
                            <p className="text-sm text-muted-foreground">{item.comboCode}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={item.qtySold}
                            onChange={(e) => updateItemQuantity(item.id, Number.parseInt(e.target.value) || 0)}
                            className="w-20"
                            min="1"
                          />
                        </TableCell>
                        <TableCell>₹{item.sellingPrice.toFixed(2)}</TableCell>
                        <TableCell>₹{item.totalSaleValue.toFixed(2)}</TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm" onClick={() => removeItem(item.id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

                {/* Totals */}
                <div className="border-t pt-4 space-y-2">
                  <div className="flex justify-between">
                    <span>Total Sale Value:</span>
                    <span className="font-medium">₹{totals.totalSaleValue.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Actual Cost:</span>
                    <span className="font-medium">₹{totals.totalActualCost.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Profit:</span>
                    <span className={`font-medium ${totals.totalProfit > 0 ? "text-green-600" : "text-red-600"}`}>
                      ₹{totals.totalProfit.toFixed(2)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Overall Margin:</span>
                    <span className={`font-medium ${overallMargin > 0 ? "text-green-600" : "text-red-600"}`}>
                      {overallMargin.toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Right Panel - Available Combos */}
        <Card>
          <CardHeader>
            <CardTitle>Available Combos</CardTitle>
            <CardDescription>Select combos to add to sale</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search combos..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>

              <div className="space-y-3 max-h-96 overflow-y-auto">
                {filteredCombos.map((combo) => (
                  <div key={combo.id} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">{combo.name}</h4>
                        <p className="text-sm text-muted-foreground">{combo.code}</p>
                        <div className="flex items-center gap-4 mt-2">
                          <span className="text-sm">Price: ₹{combo.sellingPrice.toFixed(2)}</span>
                          <span className="text-sm">Cost: ₹{combo.actualCost.toFixed(2)}</span>
                          <Badge variant="secondary">{combo.components.length} items</Badge>
                        </div>
                      </div>
                      <Button size="sm" onClick={() => addComboToSale(combo)} disabled={!selectedRestaurant}>
                        <Plus className="mr-2 h-4 w-4" />
                        Add
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
