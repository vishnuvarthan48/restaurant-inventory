"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  ArrowLeft,
  Search,
  Play,
  Package,
  CheckCircle,
  AlertTriangle,
} from "lucide-react";

// Mock data for demonstration
const mockSalesData = [
  {
    id: 1,
    combo: "South Indian Breakfast",
    items: ["Idly", "Sambar", "Chutney"],
    soldQty: 45,
    orgUnit: "Downtown Restaurant",
  },
  {
    id: 2,
    combo: "Lunch Combo",
    items: ["Rice", "Dal", "Curry"],
    soldQty: 32,
    orgUnit: "Mall Restaurant",
  },
  { id: 3, item: "Dosa", soldQty: 28, orgUnit: "Central Restaurant" },
];

const mockExplosionData = [
  {
    item: "Idly",
    type: "FG",
    soldQty: 45,
    explodedQty: 45,
    onHand: 12,
    preserved: 8,
    shortfall: 25,
    producingOrg: "Central Kitchen",
    neededBy: "08:00 AM",
  },
  {
    item: "Batter",
    type: "SFG",
    soldQty: 0,
    explodedQty: 15,
    onHand: 5,
    preserved: 3,
    shortfall: 7,
    producingOrg: "Central Kitchen",
    neededBy: "06:00 AM",
  },
  {
    item: "Sambar",
    type: "FG",
    soldQty: 45,
    explodedQty: 45,
    onHand: 18,
    preserved: 0,
    shortfall: 27,
    producingOrg: "Downtown Restaurant",
    neededBy: "08:00 AM",
  },
];

export default function DemandConsolePage() {
  const [currentView, setCurrentView] = useState<"list" | "console">("list");
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [selectedOrgUnit, setSelectedOrgUnit] = useState("");
  const [selectedDaypart, setSelectedDaypart] = useState("");

  if (currentView === "console") {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCurrentView("list")}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Sales Data
            </Button>
            <div>
              <h2 className="text-3xl font-bold tracking-tight">
                Sales → Demand Console
              </h2>
              <p className="text-muted-foreground">
                Convert sales demand into production requests
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline">
              <Play className="h-4 w-4 mr-2" />
              Simulate
            </Button>
            <Button>
              <Package className="h-4 w-4 mr-2" />
              Create PR
            </Button>
            <Button variant="secondary">Create PR & KPO</Button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">105</div>
              <p className="text-xs text-muted-foreground">items sold today</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">FG Required</CardTitle>
              <CheckCircle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">72</div>
              <p className="text-xs text-muted-foreground">finished goods</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                SFG Required
              </CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">15</div>
              <p className="text-xs text-muted-foreground">
                semi-finished goods
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Shortfall Value
              </CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹2,450</div>
              <p className="text-xs text-muted-foreground">production needed</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="explosion" className="space-y-4">
          <TabsList>
            <TabsTrigger value="sales">Sales Summary</TabsTrigger>
            <TabsTrigger value="explosion">Explosion View</TabsTrigger>
            <TabsTrigger value="netting">Stock Netting</TabsTrigger>
            <TabsTrigger value="sourcing">Sourcing Result</TabsTrigger>
          </TabsList>

          <TabsContent value="explosion" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Demand Explosion Analysis</CardTitle>
                <CardDescription>
                  Breakdown of sales demand into production requirements
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockExplosionData.map((item, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-4 border rounded-lg"
                    >
                      <div className="flex items-center gap-4">
                        <Badge
                          variant={item.type === "FG" ? "default" : "secondary"}
                        >
                          {item.type}
                        </Badge>
                        <div>
                          <p className="font-medium">{item.item}</p>
                          <p className="text-sm text-muted-foreground">
                            Producing: {item.producingOrg}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-6 text-sm">
                        <div className="text-center">
                          <p className="font-medium">{item.explodedQty}</p>
                          <p className="text-muted-foreground">Required</p>
                        </div>
                        <div className="text-center">
                          <p className="font-medium">{item.onHand}</p>
                          <p className="text-muted-foreground">On Hand</p>
                        </div>
                        <div className="text-center">
                          <p className="font-medium">{item.preserved}</p>
                          <p className="text-muted-foreground">Preserved</p>
                        </div>
                        <div className="text-center">
                          <p className="font-medium text-red-600">
                            {item.shortfall}
                          </p>
                          <p className="text-muted-foreground">Shortfall</p>
                        </div>
                        <div className="text-center">
                          <p className="font-medium">{item.neededBy}</p>
                          <p className="text-muted-foreground">Needed By</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="sales" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Sales Summary</CardTitle>
                <CardDescription>
                  Today's sales data by combo and individual items
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockSalesData.map((sale, index) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-4 border rounded-lg"
                    >
                      <div>
                        <p className="font-medium">{sale.combo || sale.item}</p>
                        {sale.items && (
                          <p className="text-sm text-muted-foreground">
                            Components: {sale.items.join(", ")}
                          </p>
                        )}
                        <p className="text-sm text-muted-foreground">
                          {sale.orgUnit}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{sale.soldQty} units</p>
                        <p className="text-sm text-muted-foreground">Sold</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    );
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Sales Data</h2>
          <p className="text-muted-foreground">
            Review sales data and create production requests
          </p>
        </div>
        <Button onClick={() => setCurrentView("console")}>
          <Play className="h-4 w-4 mr-2" />
          Open Demand Console
        </Button>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Label htmlFor="date">Date:</Label>
          <Input
            id="date"
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="w-40"
          />
        </div>
        <div className="flex items-center gap-2">
          <Label htmlFor="orgUnit">Org Unit:</Label>
          <Select value={selectedOrgUnit} onValueChange={setSelectedOrgUnit}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="All Units" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Units</SelectItem>
              <SelectItem value="downtown">Downtown Restaurant</SelectItem>
              <SelectItem value="mall">Mall Restaurant</SelectItem>
              <SelectItem value="central">Central Restaurant</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center gap-2">
          <Label htmlFor="daypart">Daypart:</Label>
          <Select value={selectedDaypart} onValueChange={setSelectedDaypart}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="All" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="breakfast">Breakfast</SelectItem>
              <SelectItem value="lunch">Lunch</SelectItem>
              <SelectItem value="dinner">Dinner</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex-1" />
        <div className="flex items-center gap-2">
          <Search className="h-4 w-4" />
          <Input placeholder="Search sales data..." className="w-64" />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Today's Sales Data</CardTitle>
          <CardDescription>
            Sales transactions ready for production planning
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockSalesData.map((sale, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50"
              >
                <div className="flex items-center gap-4">
                  <Badge variant="outline">
                    {sale.combo ? "Combo" : "Item"}
                  </Badge>
                  <div>
                    <p className="font-medium">{sale.combo || sale.item}</p>
                    {sale.items && (
                      <p className="text-sm text-muted-foreground">
                        Components: {sale.items.join(", ")}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-6">
                  <div className="text-center">
                    <p className="font-medium">{sale.soldQty}</p>
                    <p className="text-sm text-muted-foreground">Qty Sold</p>
                  </div>
                  <div className="text-center">
                    <p className="font-medium">{sale.orgUnit}</p>
                    <p className="text-sm text-muted-foreground">Location</p>
                  </div>
                  <Badge variant="secondary">Ready</Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
