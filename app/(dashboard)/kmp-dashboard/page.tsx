"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { ChefHat, Warehouse, TrendingUp, AlertTriangle, Calendar, Users, MapPin } from "lucide-react"

// Mock data for KPM metrics
const productionData = [
  { kitchen: "Central Kitchen", value: 125000, items: 45, efficiency: 92 },
  { kitchen: "Downtown Kitchen", value: 85000, items: 32, efficiency: 88 },
  { kitchen: "Mall Kitchen", value: 95000, items: 38, efficiency: 90 },
  { kitchen: "Airport Kitchen", value: 110000, items: 42, efficiency: 94 },
]

const grnData = [
  { store: "Central Store", value: 450000, receipts: 28, avgValue: 16071 },
  { store: "Downtown Store", value: 180000, receipts: 15, avgValue: 12000 },
  { store: "Mall Store", value: 220000, receipts: 18, avgValue: 12222 },
  { store: "Airport Store", value: 195000, receipts: 16, avgValue: 12188 },
]

const priceSpikeItems = [
  { item: "Tomatoes", currentPrice: 45, previousPrice: 32, spike: 40.6, category: "Vegetables" },
  { item: "Onions", currentPrice: 38, previousPrice: 28, spike: 35.7, category: "Vegetables" },
  { item: "Chicken Breast", currentPrice: 280, previousPrice: 220, spike: 27.3, category: "Meat" },
  { item: "Cooking Oil", currentPrice: 165, previousPrice: 130, spike: 26.9, category: "Pantry" },
  { item: "Basmati Rice", currentPrice: 95, previousPrice: 75, spike: 26.7, category: "Grains" },
  { item: "Paneer", currentPrice: 320, previousPrice: 255, spike: 25.5, category: "Dairy" },
]

const cateringData = {
  nearingOrders: [
    {
      eventName: "Corporate Annual Meet",
      organization: "Downtown Branch",
      date: "2024-01-15",
      guestCount: 250,
      status: "Confirmed",
      daysLeft: 2,
    },
    {
      eventName: "Wedding Reception",
      organization: "Mall Branch",
      date: "2024-01-16",
      guestCount: 400,
      status: "InProduction",
      daysLeft: 3,
    },
    {
      eventName: "Birthday Party",
      organization: "Central Kitchen",
      date: "2024-01-17",
      guestCount: 80,
      status: "Planned",
      daysLeft: 4,
    },
    {
      eventName: "Business Conference",
      organization: "Airport Branch",
      date: "2024-01-18",
      guestCount: 150,
      status: "Confirmed",
      daysLeft: 5,
    },
  ],
  organizationStats: [
    { organization: "Downtown Branch", orders: 12, totalGuests: 1850, revenue: 185000 },
    { organization: "Mall Branch", orders: 8, totalGuests: 1200, revenue: 145000 },
    { organization: "Central Kitchen", orders: 15, totalGuests: 2100, revenue: 220000 },
    { organization: "Airport Branch", orders: 6, totalGuests: 900, revenue: 98000 },
  ],
}

const wasteData = [
  { restaurant: "Downtown Branch", wasteValue: 12500, wastePercentage: 2.8, items: 15, topWasteItem: "Idly" },
  { restaurant: "Mall Branch", wasteValue: 8900, wastePercentage: 3.2, items: 12, topWasteItem: "Dosa Batter" },
  { restaurant: "Central Kitchen", wasteValue: 15200, wastePercentage: 2.1, items: 18, topWasteItem: "Sambar" },
  { restaurant: "Airport Branch", wasteValue: 10800, wastePercentage: 2.9, items: 14, topWasteItem: "Rice" },
]

export default function KMPDashboard() {
  const totalProduction = productionData.reduce((sum, item) => sum + item.value, 0)
  const totalGRN = grnData.reduce((sum, item) => sum + item.value, 0)
  const avgEfficiency = productionData.reduce((sum, item) => sum + item.efficiency, 0) / productionData.length

  const totalCateringRevenue = cateringData.organizationStats.reduce((sum, org) => sum + org.revenue, 0)
  const totalCateringOrders = cateringData.organizationStats.reduce((sum, org) => sum + org.orders, 0)
  const totalCateringGuests = cateringData.organizationStats.reduce((sum, org) => sum + org.totalGuests, 0)

  const totalWasteValue = wasteData.reduce((sum, item) => sum + item.wasteValue, 0)
  const avgWastePercentage = wasteData.reduce((sum, item) => sum + item.wastePercentage, 0) / wasteData.length

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center gap-4">
        <SidebarTrigger />
        <Separator orientation="vertical" className="h-6" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Key Performance Metrics Dashboard</h1>
          <p className="text-muted-foreground">
            Real-time insights into production, procurement, pricing, and catering
          </p>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-5">
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-blue-700">Total Production Value</CardTitle>
            <ChefHat className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-900">₹{totalProduction.toLocaleString()}</div>
            <p className="text-xs text-blue-600">Avg Efficiency: {avgEfficiency.toFixed(1)}%</p>
          </CardContent>
        </Card>

        <Card className="border-green-200 bg-green-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-green-700">Total GRN Value</CardTitle>
            <Warehouse className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-900">₹{totalGRN.toLocaleString()}</div>
            <p className="text-xs text-green-600">Across {grnData.length} stores</p>
          </CardContent>
        </Card>

        <Card className="border-red-200 bg-red-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-red-700">Price Spike Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-900">{priceSpikeItems.length}</div>
            <p className="text-xs text-red-600">Items with &gt;25% increase</p>
          </CardContent>
        </Card>

        <Card className="border-purple-200 bg-purple-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-purple-700">Catering Revenue</CardTitle>
            <Calendar className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-900">₹{totalCateringRevenue.toLocaleString()}</div>
            <p className="text-xs text-purple-600">
              {totalCateringOrders} orders, {totalCateringGuests.toLocaleString()} guests
            </p>
          </CardContent>
        </Card>

        <Card className="border-orange-200 bg-orange-50">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-orange-700">Total Waste Value</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-900">₹{totalWasteValue.toLocaleString()}</div>
            <p className="text-xs text-orange-600">Avg: {avgWastePercentage.toFixed(1)}% of production</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Nearing Catering Orders */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-purple-600" />
              Upcoming Catering Events
            </CardTitle>
            <CardDescription>Events scheduled within the next 7 days</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {cateringData.nearingOrders.map((order, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-3 rounded-lg bg-purple-50 border border-purple-200"
              >
                <div>
                  <p className="font-medium">{order.eventName}</p>
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    {order.organization}
                  </p>
                  <p className="text-sm text-muted-foreground flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    {order.guestCount} guests
                  </p>
                </div>
                <div className="text-right">
                  <Badge
                    variant={
                      order.status === "InProduction"
                        ? "default"
                        : order.status === "Confirmed"
                          ? "secondary"
                          : "outline"
                    }
                    className="mb-1"
                  >
                    {order.status}
                  </Badge>
                  <p className="text-xs text-purple-600 font-medium">{order.daysLeft} days left</p>
                  <p className="text-xs text-muted-foreground">{order.date}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-orange-600" />
              Waste Value by Restaurant
            </CardTitle>
            <CardDescription>Daily waste values and percentages by restaurant</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {wasteData.map((restaurant) => (
              <div
                key={restaurant.restaurant}
                className="flex items-center justify-between p-3 rounded-lg bg-orange-50"
              >
                <div>
                  <p className="font-medium">{restaurant.restaurant}</p>
                  <p className="text-sm text-muted-foreground">
                    {restaurant.items} items • Top: {restaurant.topWasteItem}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-orange-900">₹{restaurant.wasteValue.toLocaleString()}</p>
                  <Badge variant={restaurant.wastePercentage > 3 ? "destructive" : "secondary"} className="text-xs">
                    {restaurant.wastePercentage}% waste
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Detailed Metrics */}
      <div className="grid gap-6 md:grid-cols-2">
        {/* Production Value by Kitchen */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ChefHat className="h-5 w-5 text-blue-600" />
              Production Value by Kitchen
            </CardTitle>
            <CardDescription>Daily production values and efficiency metrics</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {productionData.map((kitchen) => (
              <div key={kitchen.kitchen} className="flex items-center justify-between p-3 rounded-lg bg-blue-50">
                <div>
                  <p className="font-medium">{kitchen.kitchen}</p>
                  <p className="text-sm text-muted-foreground">{kitchen.items} items produced</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-blue-900">₹{kitchen.value.toLocaleString()}</p>
                  <Badge variant={kitchen.efficiency >= 90 ? "default" : "secondary"} className="text-xs">
                    {kitchen.efficiency}% efficiency
                  </Badge>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Organization-wise Catering Stats */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5 text-purple-600" />
              Catering by Organization
            </CardTitle>
            <CardDescription>Orders and revenue breakdown by organization unit</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {cateringData.organizationStats.map((org) => (
              <div key={org.organization} className="flex items-center justify-between p-3 rounded-lg bg-purple-50">
                <div>
                  <p className="font-medium">{org.organization}</p>
                  <p className="text-sm text-muted-foreground">
                    {org.orders} orders • {org.totalGuests.toLocaleString()} guests
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-purple-900">₹{org.revenue.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground">
                    Avg: ₹{Math.round(org.revenue / org.orders).toLocaleString()}/order
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Price Spike Items */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-red-600" />
            Price Spike Items (&gt;25% Increase)
          </CardTitle>
          <CardDescription>Items with significant price increases requiring attention</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {priceSpikeItems.map((item) => (
              <div
                key={item.item}
                className="flex items-center justify-between p-3 rounded-lg bg-red-50 border border-red-200"
              >
                <div>
                  <p className="font-medium">{item.item}</p>
                  <p className="text-sm text-muted-foreground">{item.category}</p>
                  <p className="text-xs text-muted-foreground">
                    ₹{item.previousPrice} → ₹{item.currentPrice}
                  </p>
                </div>
                <div className="text-right">
                  <Badge variant="destructive" className="mb-1">
                    +{item.spike}%
                  </Badge>
                  <TrendingUp className="h-4 w-4 text-red-600 mx-auto" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
