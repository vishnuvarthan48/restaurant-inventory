"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Search, Eye, Check, X } from "lucide-react"
import { toast } from "sonner"

// Mock data for pending waste approvals
const mockWasteApprovals = [
  {
    id: "1",
    type: "Restaurant",
    orgUnit: "Downtown Restaurant",
    recordDate: "2024-01-15",
    submittedBy: "John Doe",
    submittedAt: "2024-01-15 14:30",
    totalValue: 1250.0,
    itemCount: 3,
    status: "Pending",
    items: [
      { name: "Sambar", qty: 2, uom: "Litre", reason: "Unsold", value: 500 },
      { name: "Coconut Chutney", qty: 1.5, uom: "Litre", reason: "Spoiled", value: 450 },
      { name: "Rasam", qty: 1, uom: "Litre", reason: "Quality Issue", value: 300 },
    ],
  },
  {
    id: "2",
    type: "Store",
    orgUnit: "Central Store",
    recordDate: "2024-01-14",
    submittedBy: "Jane Smith",
    submittedAt: "2024-01-14 16:45",
    totalValue: 890.5,
    itemCount: 2,
    status: "Pending",
    items: [
      { name: "Tomatoes", qty: 5, uom: "KG", reason: "Expired", value: 450.5 },
      { name: "Onions", qty: 8, uom: "KG", reason: "Damaged", value: 440 },
    ],
  },
  {
    id: "3",
    type: "Restaurant",
    orgUnit: "Mall Restaurant",
    recordDate: "2024-01-13",
    submittedBy: "Mike Johnson",
    submittedAt: "2024-01-13 18:20",
    totalValue: 675.0,
    itemCount: 2,
    status: "Approved",
    items: [
      { name: "Idly Batter", qty: 3, uom: "Litre", reason: "Unsold", value: 375 },
      { name: "Dosa Batter", qty: 2, uom: "Litre", reason: "Quality Issue", value: 300 },
    ],
  },
]

export default function WasteApprovalsPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [typeFilter, setTypeFilter] = useState("all")
  const [selectedRecord, setSelectedRecord] = useState<any>(null)
  const [approvalRemarks, setApprovalRemarks] = useState("")

  const filteredRecords = mockWasteApprovals.filter((record) => {
    const matchesSearch =
      record.orgUnit.toLowerCase().includes(searchTerm.toLowerCase()) ||
      record.submittedBy.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === "all" || record.status.toLowerCase() === statusFilter
    const matchesType = typeFilter === "all" || record.type.toLowerCase() === typeFilter

    return matchesSearch && matchesStatus && matchesType
  })

  const handleApproval = (recordId: string, action: "approve" | "reject") => {
    if (!approvalRemarks.trim()) {
      toast.error("Please add approval remarks")
      return
    }

    const actionText = action === "approve" ? "approved" : "rejected"
    toast.success(`Waste record ${actionText} successfully`)
    setSelectedRecord(null)
    setApprovalRemarks("")
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "pending":
        return "secondary"
      case "approved":
        return "default"
      case "rejected":
        return "destructive"
      default:
        return "secondary"
    }
  }

  const getTypeColor = (type: string) => {
    return type === "Restaurant" ? "blue" : "green"
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Waste Approvals</h2>
          <p className="text-muted-foreground">Review and approve waste records from restaurants and stores</p>
        </div>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search by unit or submitter..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-40">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="restaurant">Restaurant</SelectItem>
                <SelectItem value="store">Store</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredRecords.map((record) => (
              <Card key={record.id} className="p-4 hover:bg-muted/50">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className={`bg-${getTypeColor(record.type)}-50`}>
                        {record.type}
                      </Badge>
                      <h4 className="font-medium">{record.orgUnit}</h4>
                      <Badge variant={getStatusColor(record.status)}>{record.status}</Badge>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      <p>
                        Record Date: {record.recordDate} • Submitted by: {record.submittedBy}
                      </p>
                      <p>
                        Submitted: {record.submittedAt} • {record.itemCount} items • ₹{record.totalValue.toFixed(2)}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => setSelectedRecord(record)}>
                      <Eye className="h-4 w-4 mr-2" />
                      Review
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Review Modal */}
      {selectedRecord && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <Card className="w-full max-w-4xl max-h-[90vh] overflow-auto m-4">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Review Waste Record</CardTitle>
                  <CardDescription>
                    {selectedRecord.type} - {selectedRecord.orgUnit} - {selectedRecord.recordDate}
                  </CardDescription>
                </div>
                <Button variant="ghost" onClick={() => setSelectedRecord(null)}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Record Details */}
              <div className="grid grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg">
                <div>
                  <Label>Submitted By</Label>
                  <p className="font-medium">{selectedRecord.submittedBy}</p>
                </div>
                <div>
                  <Label>Submitted At</Label>
                  <p className="font-medium">{selectedRecord.submittedAt}</p>
                </div>
                <div>
                  <Label>Total Items</Label>
                  <p className="font-medium">{selectedRecord.itemCount}</p>
                </div>
                <div>
                  <Label>Total Value</Label>
                  <p className="font-medium">₹{selectedRecord.totalValue.toFixed(2)}</p>
                </div>
              </div>

              {/* Waste Items */}
              <div>
                <h4 className="font-medium mb-3">Waste Items</h4>
                <div className="space-y-3">
                  {selectedRecord.items.map((item: any, index: number) => (
                    <Card key={index} className="p-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <h5 className="font-medium">{item.name}</h5>
                          <p className="text-sm text-muted-foreground">
                            Qty: {item.qty} {item.uom} • Reason: {item.reason}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium">₹{item.value.toFixed(2)}</p>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </div>

              {/* Approval Section */}
              {selectedRecord.status === "Pending" && (
                <div className="space-y-4 border-t pt-4">
                  <div>
                    <Label>Approval Remarks *</Label>
                    <Textarea
                      value={approvalRemarks}
                      onChange={(e) => setApprovalRemarks(e.target.value)}
                      placeholder="Add your approval/rejection remarks..."
                      className="mt-1"
                    />
                  </div>
                  <div className="flex gap-2 justify-end">
                    <Button variant="destructive" onClick={() => handleApproval(selectedRecord.id, "reject")}>
                      <X className="h-4 w-4 mr-2" />
                      Reject
                    </Button>
                    <Button onClick={() => handleApproval(selectedRecord.id, "approve")}>
                      <Check className="h-4 w-4 mr-2" />
                      Approve
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
