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
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import {
  Calendar,
  RefreshCw,
  RotateCcw,
  Settings,
  CheckCircle,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

// Mock data for sales intelligence
const mockSalesData = [
  {
    id: "1",
    itemType: "Combo",
    itemName: "Idly Sales Combo",
    uom: "nos",
    lwswQty: 95,
    lysdQty: 110,
    expectedToday: 100,
    bufferPercent: 10,
    expectedWithBuffer: 110,
    onHand: 15,
    preservedUsable: 5,
    shortfall: 90,
    minBatch: 50,
    roundingStep: 10,
    suggestedPR: 100,
    producingOrg: "Central Kitchen",
    notes: "High demand expected",
  },
  {
    id: "2",
    itemType: "Combo",
    itemName: "Ghee Roast Sales",
    uom: "nos",
    lwswQty: 950,
    lysdQty: 1050,
    expectedToday: 1000,
    bufferPercent: 15,
    expectedWithBuffer: 1150,
    onHand: 50,
    preservedUsable: 100,
    shortfall: 1000,
    minBatch: 100,
    roundingStep: 50,
    suggestedPR: 1000,
    producingOrg: "Central Kitchen",
    notes: "Weekend special",
  },
  {
    id: "3",
    itemType: "Finished",
    itemName: "Dosa Sales",
    uom: "nos",
    lwswQty: 480,
    lysdQty: 520,
    expectedToday: 500,
    bufferPercent: 12,
    expectedWithBuffer: 560,
    onHand: 30,
    preservedUsable: 30,
    shortfall: 500,
    minBatch: 50,
    roundingStep: 25,
    suggestedPR: 500,
    producingOrg: "Downtown Kitchen",
    notes: "Regular demand",
  },
];

// Mock data for organization units
const mockOrgUnits = [
  { id: "main-restaurant", name: "Main Restaurant" },
  { id: "downtown-branch", name: "Downtown Branch" },
  { id: "mall-outlet", name: "Mall Outlet" },
];

// Mock data for producing organizations
const mockProducingOrgs = [
  { id: "central-kitchen", name: "Central Kitchen" },
  { id: "downtown-kitchen", name: "Downtown Kitchen" },
  { id: "mall-kitchen", name: "Mall Kitchen" },
];

const mockComboBreakdown = {
  "1": [
    // Idly Sales Combo - Enhanced with side dishes
    {
      itemName: "Idly (Finished)",
      quantity: 4,
      uom: "pcs",
      category: "Main Item",
      type: "finished",
    },
    {
      itemName: "Sambar",
      quantity: 150,
      uom: "ml",
      category: "Side Dish",
      type: "finished",
    },
    {
      itemName: "Coconut Chutney",
      quantity: 50,
      uom: "ml",
      category: "Side Dish",
      type: "finished",
    },
    {
      itemName: "Tomato Chutney",
      quantity: 30,
      uom: "ml",
      category: "Side Dish",
      type: "finished",
    },
    {
      itemName: "Mint Chutney",
      quantity: 20,
      uom: "ml",
      category: "Side Dish",
      type: "finished",
    },
    {
      itemName: "Ghee",
      quantity: 5,
      uom: "ml",
      category: "Garnish",
      type: "raw",
    },
    {
      itemName: "Curry Leaves (Garnish)",
      quantity: 2,
      uom: "pcs",
      category: "Garnish",
      type: "raw",
    },
  ],
  "2": [
    // Ghee Roast Sales - Enhanced with side dishes
    {
      itemName: "Dosa Batter",
      quantity: 120,
      uom: "ml",
      category: "Main Item",
      type: "semi-finished",
    },
    {
      itemName: "Ghee",
      quantity: 15,
      uom: "ml",
      category: "Main Ingredient",
      type: "raw",
    },
    {
      itemName: "Potato Curry",
      quantity: 100,
      uom: "gm",
      category: "Side Dish",
      type: "finished",
    },
    {
      itemName: "Sambar",
      quantity: 150,
      uom: "ml",
      category: "Side Dish",
      type: "finished",
    },
    {
      itemName: "Coconut Chutney",
      quantity: 50,
      uom: "ml",
      category: "Side Dish",
      type: "finished",
    },
    {
      itemName: "Tomato Chutney",
      quantity: 30,
      uom: "ml",
      category: "Side Dish",
      type: "finished",
    },
    {
      itemName: "Onion Chutney",
      quantity: 25,
      uom: "ml",
      category: "Side Dish",
      type: "finished",
    },
  ],
};

export default function ManualPlanningPage() {
  const { toast } = useToast();
  const [planningDate, setPlanningDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [daypart, setDaypart] = useState("all-day");
  const [orgUnit, setOrgUnit] = useState("main-restaurant");
  const [useLYSameDate, setUseLYSameDate] = useState(true);
  const [useLYSameWeekday, setUseLYSameWeekday] = useState(false);

  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set());

  // Settings
  const [weightLastWeek, setWeightLastWeek] = useState(0.7);
  const [weightLastYear, setWeightLastYear] = useState(0.3);
  const [bufferPercent, setBufferPercent] = useState(10);
  const [includePreserved, setIncludePreserved] = useState(true);
  const [minBatchQty, setMinBatchQty] = useState(50);
  const [roundingStep, setRoundingStep] = useState(10);

  const [salesData, setSalesData] = useState(mockSalesData);
  const [isLoading, setIsLoading] = useState(false);

  const handleRefreshInsights = async () => {
    setIsLoading(true);
    // Simulate API call
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Recalculate expected values based on current weights
    const updatedData = salesData.map((item) => {
      const expectedToday = Math.round(
        item.lwswQty * weightLastWeek + item.lysdQty * weightLastYear
      );
      const expectedWithBuffer = Math.round(
        expectedToday * (1 + bufferPercent / 100)
      );
      const shortfall = Math.max(
        expectedWithBuffer -
          item.onHand -
          (includePreserved ? item.preservedUsable : 0),
        0
      );
      const suggestedPR = Math.ceil(shortfall / roundingStep) * roundingStep;

      return {
        ...item,
        expectedToday,
        expectedWithBuffer,
        shortfall,
        suggestedPR: Math.max(suggestedPR, minBatchQty),
      };
    });

    setSalesData(updatedData);
    setIsLoading(false);
    toast({
      title: "Insights Refreshed",
      description:
        "Sales intelligence data has been updated with current settings.",
    });
  };

  const handleResetDefaults = () => {
    setWeightLastWeek(0.7);
    setWeightLastYear(0.3);
    setBufferPercent(10);
    setIncludePreserved(true);
    setMinBatchQty(50);
    setRoundingStep(10);
    toast({
      title: "Settings Reset",
      description: "All settings have been reset to default values.",
    });
  };

  const handleApplyAll = () => {
    const updatedData = salesData.map((item) => {
      const expectedWithBuffer = Math.round(
        item.expectedToday * (1 + bufferPercent / 100)
      );
      const shortfall = Math.max(
        expectedWithBuffer -
          item.onHand -
          (includePreserved ? item.preservedUsable : 0),
        0
      );
      const suggestedPR = Math.ceil(shortfall / roundingStep) * roundingStep;

      return {
        ...item,
        bufferPercent,
        expectedWithBuffer,
        shortfall,
        suggestedPR: Math.max(suggestedPR, minBatchQty),
      };
    });

    setSalesData(updatedData);
    toast({
      title: "Applied to All Items",
      description: "Current settings have been applied to all items.",
    });
  };

  const handleCreatePR = () => {
    const itemsWithPR = salesData.filter((item) => item.suggestedPR > 0);
    if (itemsWithPR.length === 0) {
      toast({
        title: "No Items to Process",
        description: "No items have suggested PR quantities greater than 0.",
        variant: "destructive",
      });
      return;
    }

    // Group by producing org
    const prsByOrg = itemsWithPR.reduce((acc, item) => {
      if (!acc[item.producingOrg]) {
        acc[item.producingOrg] = [];
      }
      acc[item.producingOrg].push(item);
      return acc;
    }, {} as Record<string, typeof itemsWithPR>);

    const prNumbers = Object.keys(prsByOrg).map(
      (org, index) => `PR-${Date.now()}-${index + 1}`
    );

    toast({
      title: "Production Requests Created",
      description: `Created ${prNumbers.join(", ")} for ${
        Object.keys(prsByOrg).length
      } producing organizations.`,
    });
  };

  const updateItemField = (id: string, field: string, value: any) => {
    setSalesData((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const getTotalSuggestedPR = () => {
    return salesData.reduce((sum, item) => sum + item.suggestedPR, 0);
  };

  const toggleRowExpansion = (itemId: string) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(itemId)) {
      newExpanded.delete(itemId);
    } else {
      newExpanded.add(itemId);
    }
    setExpandedRows(newExpanded);
  };

  const calculateComboRequirements = (
    comboId: string,
    comboQuantity: number
  ) => {
    const breakdown =
      mockComboBreakdown[comboId as keyof typeof mockComboBreakdown];
    if (!breakdown) return [];

    return breakdown.map((item) => ({
      ...item,
      totalRequired: item.quantity * comboQuantity,
    }));
  };

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center gap-4">
        <SidebarTrigger />
        <div>
          <h2 className="text-3xl font-bold tracking-tight">
            Manual Sales-Aware Planning
          </h2>
          <p className="text-muted-foreground">
            Create production requests based on sales intelligence and stock
            analysis
          </p>
        </div>
      </div>

      {/* Header Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Planning Parameters
          </CardTitle>
          <CardDescription>
            Configure planning date, daypart, and organization unit
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="planning-date">Planning Date</Label>
              <Input
                id="planning-date"
                type="date"
                value={planningDate}
                onChange={(e) => setPlanningDate(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="daypart">Daypart</Label>
              <Select value={daypart} onValueChange={setDaypart}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all-day">All Day</SelectItem>
                  <SelectItem value="breakfast">Breakfast</SelectItem>
                  <SelectItem value="lunch">Lunch</SelectItem>
                  <SelectItem value="dinner">Dinner</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="org-unit">Organization Unit</Label>
              <Select value={orgUnit} onValueChange={setOrgUnit}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {mockOrgUnits.map((unit) => (
                    <SelectItem key={unit.id} value={unit.id}>
                      {unit.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Last Year Reference</Label>
              <div className="flex flex-col gap-2">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="same-date"
                    checked={useLYSameDate}
                    onCheckedChange={(checked) => {
                      setUseLYSameDate(!!checked);
                      if (checked) setUseLYSameWeekday(false);
                    }}
                  />
                  <Label htmlFor="same-date" className="text-sm">
                    By Same Date
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="same-weekday"
                    checked={useLYSameWeekday}
                    onCheckedChange={(checked) => {
                      setUseLYSameWeekday(!!checked);
                      if (checked) setUseLYSameDate(false);
                    }}
                  />
                  <Label htmlFor="same-weekday" className="text-sm">
                    By Same Weekday
                  </Label>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Settings */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Settings className="h-4 w-4" />
              <Label className="text-base font-medium">
                Forecasting Settings
              </Label>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
              <div className="space-y-2">
                <Label htmlFor="weight-lw">Weight Last Week</Label>
                <Input
                  id="weight-lw"
                  type="number"
                  step="0.1"
                  min="0"
                  max="1"
                  value={weightLastWeek}
                  onChange={(e) =>
                    setWeightLastWeek(Number.parseFloat(e.target.value))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="weight-ly">Weight Last Year</Label>
                <Input
                  id="weight-ly"
                  type="number"
                  step="0.1"
                  min="0"
                  max="1"
                  value={weightLastYear}
                  onChange={(e) =>
                    setWeightLastYear(Number.parseFloat(e.target.value))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="buffer">Buffer %</Label>
                <Input
                  id="buffer"
                  type="number"
                  min="0"
                  value={bufferPercent}
                  onChange={(e) =>
                    setBufferPercent(Number.parseInt(e.target.value))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="min-batch">Min Batch Qty</Label>
                <Input
                  id="min-batch"
                  type="number"
                  min="1"
                  value={minBatchQty}
                  onChange={(e) =>
                    setMinBatchQty(Number.parseInt(e.target.value))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="rounding">Rounding Step</Label>
                <Input
                  id="rounding"
                  type="number"
                  min="1"
                  value={roundingStep}
                  onChange={(e) =>
                    setRoundingStep(Number.parseInt(e.target.value))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label>Include Preserved</Label>
                <div className="flex items-center space-x-2 pt-2">
                  <Checkbox
                    id="include-preserved"
                    checked={includePreserved}
                    onCheckedChange={(checked) =>
                      setIncludePreserved(!!checked)
                    }
                  />
                  <Label htmlFor="include-preserved" className="text-sm">
                    Yes
                  </Label>
                </div>
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <Button onClick={handleRefreshInsights} disabled={isLoading}>
              <RefreshCw
                className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`}
              />
              Refresh Insights
            </Button>
            <Button variant="outline" onClick={handleResetDefaults}>
              <RotateCcw className="h-4 w-4 mr-2" />
              Reset to Defaults
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Sales Intelligence Grid */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Sales Intelligence & Planning Grid</CardTitle>
              <CardDescription>
                Review sales data, adjust quantities, and create production
                requests
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Badge variant="secondary">
                Total Suggested: {getTotalSuggestedPR()} items
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-2 font-medium w-8"></th>
                  <th className="text-left p-2 font-medium">Type</th>
                  <th className="text-left p-2 font-medium">Item/Combo Name</th>
                  <th className="text-left p-2 font-medium">UOM</th>
                  <th className="text-left p-2 font-medium">LWSW</th>
                  <th className="text-left p-2 font-medium">LYSD</th>
                  <th className="text-left p-2 font-medium">Expected</th>
                  <th className="text-left p-2 font-medium">Buffer %</th>
                  <th className="text-left p-2 font-medium">w/Buffer</th>
                  <th className="text-left p-2 font-medium">On-Hand</th>
                  <th className="text-left p-2 font-medium">Preserved</th>
                  <th className="text-left p-2 font-medium">Shortfall</th>
                  <th className="text-left p-2 font-medium">Suggested PR</th>
                  <th className="text-left p-2 font-medium">Producing Org</th>
                  <th className="text-left p-2 font-medium">Notes</th>
                </tr>
              </thead>
              <tbody>
                {salesData.map((item) => (
                  <>
                    <tr key={item.id} className="border-b hover:bg-muted/50">
                      <td className="p-2">
                        {item.itemType === "Combo" &&
                          mockComboBreakdown[
                            item.id as keyof typeof mockComboBreakdown
                          ] && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => toggleRowExpansion(item.id)}
                              className="h-6 w-6 p-0"
                            >
                              {expandedRows.has(item.id) ? (
                                <ChevronDown className="h-4 w-4" />
                              ) : (
                                <ChevronRight className="h-4 w-4" />
                              )}
                            </Button>
                          )}
                      </td>
                      <td className="p-2">
                        <Badge
                          variant={
                            item.itemType === "Combo" ? "default" : "secondary"
                          }
                        >
                          {item.itemType}
                        </Badge>
                      </td>
                      <td className="p-2 font-medium">{item.itemName}</td>
                      <td className="p-2">{item.uom}</td>
                      <td className="p-2">{item.lwswQty}</td>
                      <td className="p-2">{item.lysdQty}</td>
                      <td className="p-2 font-medium">{item.expectedToday}</td>
                      <td className="p-2">
                        <Input
                          type="number"
                          value={item.bufferPercent}
                          onChange={(e) =>
                            updateItemField(
                              item.id,
                              "bufferPercent",
                              Number.parseInt(e.target.value)
                            )
                          }
                          className="w-16"
                        />
                      </td>
                      <td className="p-2">{item.expectedWithBuffer}</td>
                      <td className="p-2">{item.onHand}</td>
                      <td className="p-2">{item.preservedUsable}</td>
                      <td className="p-2">
                        <span
                          className={
                            item.shortfall > 0
                              ? "text-red-600 font-medium"
                              : "text-green-600"
                          }
                        >
                          {item.shortfall}
                        </span>
                      </td>
                      <td className="p-2">
                        <Input
                          type="number"
                          value={item.suggestedPR}
                          onChange={(e) =>
                            updateItemField(
                              item.id,
                              "suggestedPR",
                              Number.parseInt(e.target.value)
                            )
                          }
                          className="w-20 font-medium"
                        />
                      </td>
                      <td className="p-2">
                        <Select
                          value={item.producingOrg}
                          onValueChange={(value) =>
                            updateItemField(item.id, "producingOrg", value)
                          }
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {mockProducingOrgs.map((org) => (
                              <SelectItem key={org.id} value={org.name}>
                                {org.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </td>
                      <td className="p-2">
                        <Input
                          value={item.notes}
                          onChange={(e) =>
                            updateItemField(item.id, "notes", e.target.value)
                          }
                          className="w-32"
                          placeholder="Add notes..."
                        />
                      </td>
                    </tr>

                    {expandedRows.has(item.id) &&
                      item.itemType === "Combo" &&
                      mockComboBreakdown[
                        item.id as keyof typeof mockComboBreakdown
                      ] && (
                        <tr key={`${item.id}-breakdown`}>
                          <td colSpan={15} className="p-0">
                            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border-l-4 border-blue-500 p-6 ml-8 rounded-r-lg">
                              <div className="flex items-center gap-2 mb-4">
                                <div className="h-2 w-2 bg-blue-500 rounded-full"></div>
                                <h4 className="font-semibold text-blue-900 text-lg">
                                  {item.itemName} - Complete Breakdown
                                </h4>
                                <Badge
                                  variant="outline"
                                  className="bg-blue-100 text-blue-700"
                                >
                                  Required for {item.suggestedPR} {item.uom}
                                </Badge>
                              </div>

                              {/* Group items by category */}
                              {[
                                "Main Item",
                                "Side Dish",
                                "Main Ingredient",
                                "Garnish",
                              ].map((category) => {
                                const categoryItems =
                                  calculateComboRequirements(
                                    item.id,
                                    item.suggestedPR
                                  ).filter(
                                    (component) =>
                                      component.category === category
                                  );
                                if (categoryItems.length === 0) return null;

                                return (
                                  <div key={category} className="mb-4">
                                    <h5 className="font-medium text-gray-700 mb-2 flex items-center gap-2">
                                      {category === "Side Dish" && (
                                        <span className="text-orange-500">
                                          🥄
                                        </span>
                                      )}
                                      {category === "Main Item" && (
                                        <span className="text-green-500">
                                          🍽️
                                        </span>
                                      )}
                                      {category === "Main Ingredient" && (
                                        <span className="text-yellow-500">
                                          🧈
                                        </span>
                                      )}
                                      {category === "Garnish" && (
                                        <span className="text-purple-500">
                                          🌿
                                        </span>
                                      )}
                                      {category}
                                      {category === "Side Dish" && (
                                        <Badge
                                          variant="secondary"
                                          className="text-xs bg-orange-100 text-orange-700"
                                        >
                                          {categoryItems.length} items
                                        </Badge>
                                      )}
                                    </h5>
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                                      {categoryItems.map((component, index) => (
                                        <div
                                          key={index}
                                          className={`bg-white rounded-lg p-4 border-2 shadow-sm hover:shadow-md transition-shadow ${
                                            category === "Side Dish"
                                              ? "border-orange-200 bg-orange-50"
                                              : "border-gray-200"
                                          }`}
                                        >
                                          <div className="flex items-center justify-between mb-2">
                                            <span className="font-medium text-sm text-gray-800">
                                              {component.itemName}
                                            </span>
                                            <Badge
                                              variant="outline"
                                              className={`text-xs ${
                                                category === "Side Dish"
                                                  ? "bg-orange-100 text-orange-700 border-orange-300"
                                                  : "bg-gray-100 text-gray-700"
                                              }`}
                                            >
                                              {component.type}
                                            </Badge>
                                          </div>
                                          <div
                                            className={`text-xl font-bold ${
                                              category === "Side Dish"
                                                ? "text-orange-600"
                                                : "text-blue-600"
                                            }`}
                                          >
                                            {component.totalRequired}{" "}
                                            {component.uom}
                                          </div>
                                          <div className="text-xs text-gray-500 mt-1">
                                            {component.quantity} {component.uom}{" "}
                                            per combo × {item.suggestedPR}
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                );
                              })}

                              {/* Summary for side dishes */}
                              <div className="mt-4 p-3 bg-orange-100 rounded-lg border border-orange-200">
                                <div className="flex items-center gap-2 mb-1">
                                  <span className="text-orange-500">🥄</span>
                                  <span className="font-medium text-orange-800">
                                    Side Dishes Summary:
                                  </span>
                                </div>
                                <p className="text-sm text-orange-700">
                                  This combo includes{" "}
                                  {
                                    calculateComboRequirements(
                                      item.id,
                                      item.suggestedPR
                                    ).filter((c) => c.category === "Side Dish")
                                      .length
                                  }{" "}
                                  different side dishes that need to be prepared
                                  alongside the main item.
                                </p>
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                  </>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-between items-center mt-6 pt-4 border-t">
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleApplyAll}>
                Apply All Settings
              </Button>
            </div>
            <Button
              onClick={handleCreatePR}
              className="bg-green-600 hover:bg-green-700"
            >
              <CheckCircle className="h-4 w-4 mr-2" />
              Create Production Request
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
