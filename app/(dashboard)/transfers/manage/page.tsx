"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  ArrowRightLeft,
  Eye,
  Edit,
  CheckCircle,
  Clock,
  AlertTriangle,
  Package,
  Truck,
  Search,
  Filter,
} from "lucide-react"

// Sample transfer data
const transfers = [
  {
    id: "TRF001",
    fromWarehouse: "Main Warehouse",
    fromOrgUnit: "Head Office",
    toWarehouse: "Downtown Store",
    toOrgUnit: "Downtown Restaurant",
    status: "Draft",
    priority: "normal",
    transferType: "regular",
    transferDate: "2024-01-25",
    expectedDate: "2024-01-27",
    totalItems: 5,
    urgentItems: 1,
    createdBy: "John Doe",
    createdDate: "2024-01-24",
    remarks: "Regular stock replenishment",
  },
  {
    id: "TRF002",
    fromWarehouse: "Kitchen Storage",
    fromOrgUnit: "Central Kitchen",
    toWarehouse: "Mall Store",
    toOrgUnit: "Mall Restaurant",
    status: "Approved",
    priority: "high",
    transferType: "emergency",
    transferDate: "2024-01-24",
    expectedDate: "2024-01-25",
    totalItems: 3,
    urgentItems: 3,
    createdBy: "Jane Smith",
    createdDate: "2024-01-24",
    remarks: "Emergency stock for weekend rush",
  },
  {
    id: "TRF003",
    fromWarehouse: "Main Warehouse",
    fromOrgUnit: "Head Office",
    toWarehouse: "Airport Store",
    toOrgUnit: "Airport Restaurant",
    status: "Issued",
    priority: "normal",
    transferType: "regular",
    transferDate: "2024-01-23",
    expectedDate: "2024-01-24",
    totalItems: 8,
    urgentItems: 0,
    createdBy: "Mike Johnson",
    createdDate: "2024-01-22",
    remarks: "Weekly stock transfer",
  },
  {
    id: "TRF004",
    fromWarehouse: "Downtown Store",
    fromOrgUnit: "Downtown Restaurant",
    toWarehouse: "Main Warehouse",
    toOrgUnit: "Head Office",
    status: "Received",
    priority: "low",
    transferType: "return",
    transferDate: "2024-01-22",
    expectedDate: "2024-01-23",
    totalItems: 2,
    urgentItems: 0,
    createdBy: "Sarah Wilson",
    createdDate: "2024-01-21",
    remarks: "Return of excess stock",
  },
  {
    id: "TRF005",
    fromWarehouse: "Kitchen Storage",
    fromOrgUnit: "Central Kitchen",
    toWarehouse: "Downtown Store",
    toOrgUnit: "Downtown Restaurant",
    status: "Partially Received",
    priority: "urgent",
    transferType: "emergency",
    transferDate: "2024-01-21",
    expectedDate: "2024-01-22",
    totalItems: 4,
    urgentItems: 4,
    createdBy: "Tom Brown",
    createdDate: "2024-01-21",
    remarks: "Critical items for special event",
  },
]

const transferItems = [
  {
    id: 1,
    transferId: "TRF001",
    itemName: "Basmati Rice",
    sku: "BR001",
    requestedQty: 10,
    issuedQty: 10,
    receivedQty: 10,
    uom: "KG",
    status: "Received",
  },
  {
    id: 2,
    transferId: "TRF001",
    itemName: "Chicken Breast",
    sku: "CB001",
    requestedQty: 5,
    issuedQty: 5,
    receivedQty: 5,
    uom: "KG",
    status: "Received",
  },
  {
    id: 3,
    transferId: "TRF005",
    itemName: "Cooking Oil",
    sku: "CO001",
    requestedQty: 8,
    issuedQty: 8,
    receivedQty: 6,
    uom: "LTR",
    status: "Partial",
  },
  {
    id: 4,
    transferId: "TRF005",
    itemName: "Onions",
    sku: "ON001",
    requestedQty: 15,
    issuedQty: 15,
    receivedQty: 15,
    uom: "KG",
    status: "Received",
  },
]

export default function ManageTransfersPage() {
  const [currentView, setCurrentView] = useState<"list" | "details">("list")
  const [selectedTransfer, setSelectedTransfer] = useState<any>(null)
  const [activeTab, setActiveTab] = useState("all")
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [priorityFilter, setPriorityFilter] = useState("all")

  const handleViewDetails = (transfer: any) => {
    setSelectedTransfer(transfer)
    setCurrentView("details")
  }

  const handleBackToList = () => {
    setCurrentView("list")
    setSelectedTransfer(null)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Draft":
        return "bg-gray-100 text-gray-800"
      case "Approved":
        return "bg-blue-100 text-blue-800"
      case "Issued":
        return "bg-yellow-100 text-yellow-800"
      case "Received":
        return "bg-green-100 text-green-800"
      case "Partially Received":
        return "bg-orange-100 text-orange-800"
      case "Cancelled":
        return "bg-red-100 text-red-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent":
        return "bg-red-100 text-red-800"
      case "high":
        return "bg-orange-100 text-orange-800"
      case "normal":
        return "bg-blue-100 text-blue-800"
      case "low":
        return "bg-gray-100 text-gray-400"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Draft":
        return <Edit className="h-4 w-4" />
      case "Approved":
        return <CheckCircle className="h-4 w-4" />
      case "Issued":
        return <Truck className="h-4 w-4" />
      case "Received":
        return <Package className="h-4 w-4" />
      case "Partially Received":
        return <AlertTriangle className="h-4 w-4" />
      default:
        return <Clock className="h-4 w-4" />
    }
  }

  const filteredTransfers = transfers.filter((transfer) => {
    const matchesSearch =
      transfer.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transfer.fromWarehouse.toLowerCase().includes(searchTerm.toLowerCase()) ||
      transfer.toWarehouse.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || transfer.status === statusFilter
    const matchesPriority = priorityFilter === "all" || transfer.priority === priorityFilter

    return matchesSearch && matchesStatus && matchesPriority
  })

  const getTransfersByStatus = (status: string) => {
    if (status === "all") return filteredTransfers
    return filteredTransfers.filter((t) => t.status === status)
  }

  const WorkflowTracker = ({ status }: { status: string }) => {
    const steps = ["Draft", "Approved", "Issued", "Received"]
    const currentIndex = steps.indexOf(status)

    return (
      <div className="flex items-center space-x-2">
        {steps.map((step, index) => (
          <div key={step} className="flex items-center">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-medium ${
                index <= currentIndex ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-400"
              }`}
            >
              {index < currentIndex ? <CheckCircle className="h-4 w-4" /> : index + 1}
            </div>
            {index < steps.length - 1 && (
              <div className={`w-8 h-px ${index < currentIndex ? "bg-green-300" : "bg-gray-200"}`} />
            )}
          </div>
        ))}
      </div>
    )
  }

  if (currentView === "details" && selectedTransfer) {
    return (
      <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
        <div className="flex items-center gap-4">
          <SidebarTrigger />
          <Separator orientation="vertical" className="h-6" />
          <div className="flex-1">
            <h1 className="text-3xl font-bold tracking-tight">Transfer Details - {selectedTransfer.id}</h1>
            <p className="text-muted-foreground">Complete information about the transfer request</p>
          </div>
          <Button variant="outline" onClick={handleBackToList}>
            Back to Transfers
          </Button>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Transfer Header */}
          <Card>
            <CardHeader>
              <CardTitle>Transfer Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div>
                  <Label className="text-sm font-medium">From</Label>
                  <div className="text-sm">
                    <div className="font-medium">{selectedTransfer.fromWarehouse}</div>
                    <div className="text-muted-foreground">{selectedTransfer.fromOrgUnit}</div>
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium">To</Label>
                  <div className="text-sm">
                    <div className="font-medium">{selectedTransfer.toWarehouse}</div>
                    <div className="text-muted-foreground">{selectedTransfer.toOrgUnit}</div>
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium">Transfer Date</Label>
                  <div className="text-sm">{new Date(selectedTransfer.transferDate).toLocaleDateString()}</div>
                </div>
                <div>
                  <Label className="text-sm font-medium">Expected Date</Label>
                  <div className="text-sm">{new Date(selectedTransfer.expectedDate).toLocaleDateString()}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Status & Priority</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div>
                  <Label className="text-sm font-medium">Status</Label>
                  <div>
                    <Badge variant="secondary" className={getStatusColor(selectedTransfer.status)}>
                      {selectedTransfer.status}
                    </Badge>
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium">Priority</Label>
                  <div>
                    <Badge variant="secondary" className={getPriorityColor(selectedTransfer.priority)}>
                      {selectedTransfer.priority}
                    </Badge>
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium">Transfer Type</Label>
                  <div className="text-sm">{selectedTransfer.transferType}</div>
                </div>
                <div>
                  <Label className="text-sm font-medium">Created By</Label>
                  <div className="text-sm">{selectedTransfer.createdBy}</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Workflow Tracker */}
        <Card>
          <CardHeader>
            <CardTitle>Transfer Progress</CardTitle>
          </CardHeader>
          <CardContent>
            <WorkflowTracker status={selectedTransfer.status} />
          </CardContent>
        </Card>

        {/* Transfer Items */}
        <Card>
          <CardHeader>
            <CardTitle>Transfer Items</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Item</TableHead>
                  <TableHead>SKU</TableHead>
                  <TableHead>Requested</TableHead>
                  <TableHead>Issued</TableHead>
                  <TableHead>Received</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transferItems
                  .filter((item) => item.transferId === selectedTransfer.id)
                  .map((item) => (
                    <TableRow key={item.id}>
                      <TableCell className="font-medium">{item.itemName}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{item.sku}</Badge>
                      </TableCell>
                      <TableCell>
                        {item.requestedQty} {item.uom}
                      </TableCell>
                      <TableCell>
                        {item.issuedQty} {item.uom}
                      </TableCell>
                      <TableCell>
                        {item.receivedQty} {item.uom}
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant="secondary"
                          className={
                            item.status === "Received"
                              ? "bg-green-100 text-green-800"
                              : item.status === "Partial"
                                ? "bg-orange-100 text-orange-800"
                                : "bg-gray-100 text-gray-800"
                          }
                        >
                          {item.status}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>

        {/* Remarks */}
        {selectedTransfer.remarks && (
          <Card>
            <CardHeader>
              <CardTitle>Remarks</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm p-3 bg-gray-50 rounded-lg">{selectedTransfer.remarks}</div>
            </CardContent>
          </Card>
        )}
      </div>
    )
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center gap-4">
        <SidebarTrigger />
        <Separator orientation="vertical" className="h-6" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Manage Transfers</h1>
          <p className="text-muted-foreground">Track and manage all store-to-store transfers with status workflow</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Transfers</CardTitle>
            <ArrowRightLeft className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{transfers.length}</div>
            <p className="text-xs text-muted-foreground">All time</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {transfers.filter((t) => ["Draft", "Approved"].includes(t.status)).length}
            </div>
            <p className="text-xs text-muted-foreground">Awaiting action</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Transit</CardTitle>
            <Truck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{transfers.filter((t) => t.status === "Issued").length}</div>
            <p className="text-xs text-muted-foreground">On the way</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{transfers.filter((t) => t.status === "Received").length}</div>
            <p className="text-xs text-muted-foreground">Successfully received</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Urgent</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {transfers.filter((t) => t.priority === "urgent").length}
            </div>
            <p className="text-xs text-muted-foreground">High priority</p>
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
                placeholder="Search by transfer ID, warehouse..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="max-w-sm"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="Draft">Draft</SelectItem>
                  <SelectItem value="Approved">Approved</SelectItem>
                  <SelectItem value="Issued">Issued</SelectItem>
                  <SelectItem value="Received">Received</SelectItem>
                  <SelectItem value="Partially Received">Partial</SelectItem>
                </SelectContent>
              </Select>
              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priority</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList>
          <TabsTrigger value="all">All Transfers</TabsTrigger>
          <TabsTrigger value="pending">Pending</TabsTrigger>
          <TabsTrigger value="transit">In Transit</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>All Transfer Requests</CardTitle>
              <CardDescription>Complete list of all transfer requests with status tracking</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Transfer ID</TableHead>
                    <TableHead>Route</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>Transfer Date</TableHead>
                    <TableHead>Created By</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredTransfers.map((transfer) => (
                    <TableRow key={transfer.id}>
                      <TableCell className="font-medium">{transfer.id}</TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="text-sm font-medium">{transfer.fromWarehouse}</span>
                          <ArrowRightLeft className="h-3 w-3 text-muted-foreground my-1" />
                          <span className="text-sm font-medium">{transfer.toWarehouse}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={getStatusColor(transfer.status)}>
                          <div className="flex items-center gap-1">
                            {getStatusIcon(transfer.status)}
                            {transfer.status}
                          </div>
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary" className={getPriorityColor(transfer.priority)}>
                          {transfer.priority.charAt(0).toUpperCase() + transfer.priority.slice(1)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium">{transfer.totalItems} items</span>
                          {transfer.urgentItems > 0 && (
                            <span className="text-xs text-red-600">{transfer.urgentItems} urgent</span>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{new Date(transfer.transferDate).toLocaleDateString()}</TableCell>
                      <TableCell>{transfer.createdBy}</TableCell>
                      <TableCell>
                        <Button size="sm" variant="ghost" onClick={() => handleViewDetails(transfer)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pending" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Pending Transfers</CardTitle>
              <CardDescription>Transfers awaiting approval or processing</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Transfer ID</TableHead>
                    <TableHead>Route</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Expected Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {getTransfersByStatus("Draft")
                    .concat(getTransfersByStatus("Approved"))
                    .map((transfer) => (
                      <TableRow key={transfer.id}>
                        <TableCell className="font-medium">{transfer.id}</TableCell>
                        <TableCell>
                          <div className="text-sm">
                            {transfer.fromWarehouse} → {transfer.toWarehouse}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className={getStatusColor(transfer.status)}>
                            {transfer.status}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="secondary" className={getPriorityColor(transfer.priority)}>
                            {transfer.priority}
                          </Badge>
                        </TableCell>
                        <TableCell>{new Date(transfer.expectedDate).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <Button size="sm" variant="ghost" onClick={() => handleViewDetails(transfer)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transit" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Transfers In Transit</CardTitle>
              <CardDescription>Items currently being transferred between locations</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Transfer ID</TableHead>
                    <TableHead>Route</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>Expected Delivery</TableHead>
                    <TableHead>Workflow</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {getTransfersByStatus("Issued").map((transfer) => (
                    <TableRow key={transfer.id}>
                      <TableCell className="font-medium">{transfer.id}</TableCell>
                      <TableCell>
                        <div className="text-sm">
                          {transfer.fromWarehouse} → {transfer.toWarehouse}
                        </div>
                      </TableCell>
                      <TableCell>{transfer.totalItems} items</TableCell>
                      <TableCell>{new Date(transfer.expectedDate).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <WorkflowTracker status={transfer.status} />
                      </TableCell>
                      <TableCell>
                        <Button size="sm" variant="ghost" onClick={() => handleViewDetails(transfer)}>
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="completed" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Completed Transfers</CardTitle>
              <CardDescription>Successfully completed transfer requests</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Transfer ID</TableHead>
                    <TableHead>Route</TableHead>
                    <TableHead>Items</TableHead>
                    <TableHead>Completion Date</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {getTransfersByStatus("Received")
                    .concat(getTransfersByStatus("Partially Received"))
                    .map((transfer) => (
                      <TableRow key={transfer.id}>
                        <TableCell className="font-medium">{transfer.id}</TableCell>
                        <TableCell>
                          <div className="text-sm">
                            {transfer.fromWarehouse} → {transfer.toWarehouse}
                          </div>
                        </TableCell>
                        <TableCell>{transfer.totalItems} items</TableCell>
                        <TableCell>{new Date(transfer.transferDate).toLocaleDateString()}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{transfer.transferType}</Badge>
                        </TableCell>
                        <TableCell>
                          <Button size="sm" variant="ghost" onClick={() => handleViewDetails(transfer)}>
                            <Eye className="h-4 w-4" />
                          </Button>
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
