"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MapPin, Truck, Clock, Navigation, RefreshCw, Search } from "lucide-react"

// Mock data for vehicle tracking
const mockVehicleTracking = [
  {
    id: 1,
    vehicleNumber: "KA-01-AB-1234",
    driverName: "Ravi Kumar",
    gpsId: "GPS001",
    status: "InTransit",
    currentLocation: "Koramangala, Bangalore",
    coordinates: { lat: 12.9352, lng: 77.6245 },
    dispatchId: "DISP-2024-001",
    destination: "Downtown Branch",
    estimatedArrival: "14:30",
    lastUpdated: "2 mins ago",
    speed: "45 km/h",
    distance: "12.5 km",
  },
  {
    id: 2,
    vehicleNumber: "KA-02-CD-5678",
    driverName: "Suresh Babu",
    gpsId: "GPS002",
    status: "Loading",
    currentLocation: "Central Kitchen, Bangalore",
    coordinates: { lat: 12.9716, lng: 77.5946 },
    dispatchId: "DISP-2024-002",
    destination: "Mall Branch",
    estimatedArrival: "15:45",
    lastUpdated: "1 min ago",
    speed: "0 km/h",
    distance: "0 km",
  },
  {
    id: 3,
    vehicleNumber: "KA-03-EF-9012",
    driverName: "Mohan Das",
    gpsId: "GPS003",
    status: "Delivered",
    currentLocation: "Mall Branch, Bangalore",
    coordinates: { lat: 12.9698, lng: 77.75 },
    dispatchId: "DISP-2024-003",
    destination: "Mall Branch",
    estimatedArrival: "Delivered",
    lastUpdated: "5 mins ago",
    speed: "0 km/h",
    distance: "0 km",
  },
]

const statusColors = {
  Loading: "secondary",
  InTransit: "default",
  Delivered: "success",
  Delayed: "destructive",
} as const

export default function VehicleTrackingPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedVehicle, setSelectedVehicle] = useState<number | null>(null)
  const [lastRefresh, setLastRefresh] = useState(new Date())

  const filteredVehicles = mockVehicleTracking.filter((vehicle) => {
    const matchesSearch =
      vehicle.vehicleNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vehicle.driverName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vehicle.dispatchId.toLowerCase().includes(searchTerm.toLowerCase())

    const matchesStatus = statusFilter === "all" || vehicle.status === statusFilter

    return matchesSearch && matchesStatus
  })

  const handleRefresh = () => {
    setLastRefresh(new Date())
    // In real implementation, this would fetch fresh GPS data
  }

  useEffect(() => {
    // Auto-refresh every 30 seconds
    const interval = setInterval(() => {
      setLastRefresh(new Date())
    }, 30000)

    return () => clearInterval(interval)
  }, [])

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Vehicle Tracking</h2>
          <p className="text-muted-foreground">Real-time GPS tracking of dispatch vehicles</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Last updated: {lastRefresh.toLocaleTimeString()}</span>
          <Button variant="outline" size="sm" onClick={handleRefresh}>
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <Search className="h-4 w-4" />
          <Input
            placeholder="Search by vehicle, driver, or dispatch ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-80"
          />
        </div>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-40">
            <SelectValue placeholder="Filter by status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="Loading">Loading</SelectItem>
            <SelectItem value="InTransit">In Transit</SelectItem>
            <SelectItem value="Delivered">Delivered</SelectItem>
            <SelectItem value="Delayed">Delayed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Vehicle List */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Active Vehicles ({filteredVehicles.length})</h3>
          <div className="space-y-3 max-h-[600px] overflow-y-auto">
            {filteredVehicles.map((vehicle) => (
              <Card
                key={vehicle.id}
                className={`cursor-pointer transition-colors ${
                  selectedVehicle === vehicle.id ? "ring-2 ring-primary" : "hover:bg-muted/50"
                }`}
                onClick={() => setSelectedVehicle(vehicle.id)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <Truck className="h-4 w-4" />
                      <span className="font-medium">{vehicle.vehicleNumber}</span>
                    </div>
                    <Badge variant={statusColors[vehicle.status as keyof typeof statusColors]}>{vehicle.status}</Badge>
                  </div>

                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">Driver:</span>
                      <span>{vehicle.driverName}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">Dispatch:</span>
                      <span className="font-mono">{vehicle.dispatchId}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3 w-3" />
                      <span>{vehicle.currentLocation}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Navigation className="h-3 w-3" />
                      <span>To: {vehicle.destination}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Clock className="h-3 w-3" />
                        <span>ETA: {vehicle.estimatedArrival}</span>
                      </div>
                      <span className="text-muted-foreground">{vehicle.lastUpdated}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Vehicle Details & Map */}
        <div className="space-y-4">
          {selectedVehicle ? (
            (() => {
              const vehicle = mockVehicleTracking.find((v) => v.id === selectedVehicle)
              if (!vehicle) return null

              return (
                <>
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Truck className="h-5 w-5" />
                        {vehicle.vehicleNumber} - Live Tracking
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <span className="text-sm text-muted-foreground">Driver</span>
                          <div className="font-medium">{vehicle.driverName}</div>
                        </div>
                        <div>
                          <span className="text-sm text-muted-foreground">GPS ID</span>
                          <div className="font-mono">{vehicle.gpsId}</div>
                        </div>
                        <div>
                          <span className="text-sm text-muted-foreground">Current Speed</span>
                          <div className="font-medium">{vehicle.speed}</div>
                        </div>
                        <div>
                          <span className="text-sm text-muted-foreground">Distance Remaining</span>
                          <div className="font-medium">{vehicle.distance}</div>
                        </div>
                      </div>

                      <div>
                        <span className="text-sm text-muted-foreground">Current Location</span>
                        <div className="font-medium">{vehicle.currentLocation}</div>
                        <div className="text-sm text-muted-foreground">
                          Lat: {vehicle.coordinates.lat}, Lng: {vehicle.coordinates.lng}
                        </div>
                      </div>

                      <div>
                        <span className="text-sm text-muted-foreground">Destination</span>
                        <div className="font-medium">{vehicle.destination}</div>
                        <div className="text-sm text-muted-foreground">ETA: {vehicle.estimatedArrival}</div>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Map Placeholder */}
                  <Card>
                    <CardHeader>
                      <CardTitle>Live Map View</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="h-80 bg-muted/20 rounded-lg flex items-center justify-center border-2 border-dashed border-muted-foreground/25">
                        <div className="text-center space-y-2">
                          <MapPin className="h-12 w-12 mx-auto text-muted-foreground" />
                          <div className="text-lg font-medium">GPS Map Integration</div>
                          <div className="text-sm text-muted-foreground max-w-xs">
                            Real-time map showing vehicle location at
                            <br />
                            {vehicle.coordinates.lat}, {vehicle.coordinates.lng}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            Integration with Google Maps / OpenStreetMap
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </>
              )
            })()
          ) : (
            <Card>
              <CardContent className="flex items-center justify-center h-96">
                <div className="text-center space-y-2">
                  <Truck className="h-12 w-12 mx-auto text-muted-foreground" />
                  <div className="text-lg font-medium">Select a Vehicle</div>
                  <div className="text-sm text-muted-foreground">
                    Choose a vehicle from the list to view live tracking details
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
