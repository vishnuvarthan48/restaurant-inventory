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
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Plus, Trash2, Clock, Settings, Percent } from "lucide-react";

// Mock data for dayparts
const mockDayparts = [
  {
    id: 1,
    name: "Breakfast",
    startTime: "06:00",
    endTime: "10:00",
    leadTimeMinutes: 120,
  },
  {
    id: 2,
    name: "Lunch",
    startTime: "11:00",
    endTime: "15:00",
    leadTimeMinutes: 180,
  },
  {
    id: 3,
    name: "Dinner",
    startTime: "18:00",
    endTime: "22:00",
    leadTimeMinutes: 240,
  },
];

export default function SDPRSettingsPage() {
  const [dayparts, setDayparts] = useState(mockDayparts);
  const [bufferPercentage, setBufferPercentage] = useState("15");
  const [minBatchSize, setMinBatchSize] = useState("10");
  const [includePreserved, setIncludePreserved] = useState(true);
  const [autoCreateKPO, setAutoCreateKPO] = useState(false);

  const addDaypart = () => {
    const newDaypart = {
      id: Date.now(),
      name: "New Daypart",
      startTime: "12:00",
      endTime: "14:00",
      leadTimeMinutes: 120,
    };
    setDayparts([...dayparts, newDaypart]);
  };

  const removeDaypart = (id: number) => {
    setDayparts(dayparts.filter((dp) => dp.id !== id));
  };

  const updateDaypart = (id: number, field: string, value: string | number) => {
    setDayparts(
      dayparts.map((dp) => (dp.id === id ? { ...dp, [field]: value } : dp))
    );
  };

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">SDPR Settings</h2>
          <p className="text-muted-foreground">
            Configure dayparts, policies, and automation rules
          </p>
        </div>
        <Button>
          <Settings className="h-4 w-4 mr-2" />
          Save Settings
        </Button>
      </div>

      <Tabs defaultValue="dayparts" className="space-y-4">
        <TabsList>
          <TabsTrigger value="dayparts">Dayparts</TabsTrigger>
          <TabsTrigger value="policies">SDPR Policies</TabsTrigger>
          <TabsTrigger value="automation">Automation</TabsTrigger>
        </TabsList>

        <TabsContent value="dayparts" className="space-y-4">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Daypart Configuration</CardTitle>
                  <CardDescription>
                    Define time buckets for sales-driven production planning
                  </CardDescription>
                </div>
                <Button onClick={addDaypart}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Daypart
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {dayparts.map((daypart) => (
                  <div
                    key={daypart.id}
                    className="flex items-center gap-4 p-4 border rounded-lg"
                  >
                    <div className="flex-1 grid grid-cols-4 gap-4">
                      <div>
                        <Label htmlFor={`name-${daypart.id}`}>Name</Label>
                        <Input
                          id={`name-${daypart.id}`}
                          value={daypart.name}
                          onChange={(e) =>
                            updateDaypart(daypart.id, "name", e.target.value)
                          }
                        />
                      </div>
                      <div>
                        <Label htmlFor={`start-${daypart.id}`}>
                          Start Time
                        </Label>
                        <Input
                          id={`start-${daypart.id}`}
                          type="time"
                          value={daypart.startTime}
                          onChange={(e) =>
                            updateDaypart(
                              daypart.id,
                              "startTime",
                              e.target.value
                            )
                          }
                        />
                      </div>
                      <div>
                        <Label htmlFor={`end-${daypart.id}`}>End Time</Label>
                        <Input
                          id={`end-${daypart.id}`}
                          type="time"
                          value={daypart.endTime}
                          onChange={(e) =>
                            updateDaypart(daypart.id, "endTime", e.target.value)
                          }
                        />
                      </div>
                      <div>
                        <Label htmlFor={`lead-${daypart.id}`}>
                          Lead Time (min)
                        </Label>
                        <Input
                          id={`lead-${daypart.id}`}
                          type="number"
                          value={daypart.leadTimeMinutes}
                          onChange={(e) =>
                            updateDaypart(
                              daypart.id,
                              "leadTimeMinutes",
                              Number.parseInt(e.target.value)
                            )
                          }
                        />
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeDaypart(daypart.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="policies" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Percent className="h-5 w-5" />
                  Buffer & Rounding
                </CardTitle>
                <CardDescription>
                  Configure safety margins and batch sizing
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="buffer">Buffer Percentage (%)</Label>
                  <Input
                    id="buffer"
                    type="number"
                    value={bufferPercentage}
                    onChange={(e) => setBufferPercentage(e.target.value)}
                  />
                  <p className="text-sm text-muted-foreground mt-1">
                    Additional quantity to account for demand variability
                  </p>
                </div>
                <div>
                  <Label htmlFor="minBatch">Minimum Batch Size</Label>
                  <Input
                    id="minBatch"
                    type="number"
                    value={minBatchSize}
                    onChange={(e) => setMinBatchSize(e.target.value)}
                  />
                  <p className="text-sm text-muted-foreground mt-1">
                    Minimum production quantity per item
                  </p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Netting Rules
                </CardTitle>
                <CardDescription>
                  Configure stock netting behavior
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label htmlFor="preserved">Include Preserved Stock</Label>
                    <p className="text-sm text-muted-foreground">
                      Net preserved/usable stock against demand
                    </p>
                  </div>
                  <Switch
                    id="preserved"
                    checked={includePreserved}
                    onCheckedChange={setIncludePreserved}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="automation" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Automation Settings
              </CardTitle>
              <CardDescription>
                Configure automatic PR and KPO creation
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label htmlFor="autoKPO">Auto-create KPOs</Label>
                  <p className="text-sm text-muted-foreground">
                    Automatically create KPOs from approved PRs
                  </p>
                </div>
                <Switch
                  id="autoKPO"
                  checked={autoCreateKPO}
                  onCheckedChange={setAutoCreateKPO}
                />
              </div>
              <Separator />
              <div className="space-y-2">
                <Label>Automation Schedule</Label>
                <div className="grid grid-cols-3 gap-4">
                  <div className="flex items-center gap-2">
                    <Switch id="breakfast" defaultChecked />
                    <Label htmlFor="breakfast">Breakfast (06:00)</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch id="lunch" defaultChecked />
                    <Label htmlFor="lunch">Lunch (11:00)</Label>
                  </div>
                  <div className="flex items-center gap-2">
                    <Switch id="dinner" defaultChecked />
                    <Label htmlFor="dinner">Dinner (18:00)</Label>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">
                  Automatically run SDPR at specified times
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
