"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Search, CheckCircle, Package } from "lucide-react"
import { toast } from "sonner"

// Mock data for pending dispatches
const mockPendingDispatches = [
  {
    id: "DISP-2024-001",
    fromOrg: "Central Kitchen",
    vehicleNumber: "KA-01-AB-1234",
    driverName: "Ravi Kumar",
    dispatchDate: "2024-01-15",
    status: "InTransit",
    items: [
      {
        id: "1",
        itemName: "Sambar",
        sku: "FG-SAM-001",
        dispatchedQty: 12,
        receivedQty: 0,
        uom: "Liters",
        prId: "PR-2024-001",
        remarks: "",
      },
      {
        id: "2",
        itemName: "Rasam",
        sku: "FG-RAS-001",
        dispatchedQty: 8,
        receivedQty: 0,
        uom: "Liters",
        prId: "PR-2024-001",
        remarks: "",
      },
    ],
  },
  {
    id: "DISP-2024-002",
    fromOrg: "Central Kitchen",
    vehicleNumber: "KA-02-CD-5678",
    driverName: "Suresh Babu",
    dispatchDate: "2024-01-16",
    status: "InTransit",
    items: [
      {
        id: "3",
        itemName: "Curd Rice",
        sku: "FG-CUR-001",
        dispatchedQty: 20,
        receivedQty: 0,
        uom: "Portions",
        prId: "PR-2024-002",
        remarks: "",
      },
    ],
  },
]

interface ReceiptItem {
  id: string
  itemName: string
  sku: string
  dispatchedQty: number
  receivedQty: number
  uom: string
  prId: string
  remarks: string
}

export default function RestaurantReceiptPage() {
  const [searchTerm, setSearchTerm] = useState("")
  const [selectedDispatch, setSelectedDispatch] = useState<string | null>(null)
  const [receiptItems, setReceiptItems] = useState<ReceiptItem[]>([])

  const filteredDispatches = mockPendingDispatches.filter(
    (dispatch) =>
      dispatch.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      dispatch.vehicleNumber.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleDispatchSelect = (dispatchId: string) => {
    const dispatch = mockPendingDispatches.find((d) => d.id === dispatchId)
    if (dispatch) {
      setSelectedDispatch(dispatchId)
      setReceiptItems(
        dispatch.items.map((item) => ({
          ...item,
          receivedQty: item.dispatchedQty, // Default to full receipt
        })),
      )
    }
  }

  const updateReceivedQty = (itemId: string, qty: number) => {
    setReceiptItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, receivedQty: Math.max(0, qty) } : item)),
    )
  }

  const updateRemarks = (itemId: string, remarks: string) => {
    setReceiptItems((prev) => prev.map((item) => (item.id === itemId ? { ...item, remarks } : item)))
  }

  const handleConfirmReceipt = () => {
    if (!selectedDispatch || receiptItems.length === 0) {
      toast.error("Please select a dispatch and items to receive")
      return
    }

    const receiptData = {
      dispatchId: selectedDispatch,
      items: receiptItems,
      totalReceived: receiptItems.reduce((sum, item) => sum + item.receivedQty, 0),
      totalDispatched: receiptItems.reduce((sum, item) => sum + item.dispatchedQty, 0),
      receiptDate: new Date().toISOString(),
    }

    console.log("Receipt Data:", receiptData)
    toast.success("Receipt confirmed successfully!")

    // Reset form
    setSelectedDispatch(null)
    setReceiptItems([])
  }

  const getVarianceStatus = (dispatched: number, received: number) => {
    if (received === dispatched) return { status: "exact", color: "default" }
    if (received < dispatched) return { status: "short", color: "destructive" }
    return { status: "excess", color: "secondary" }
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Restaurant Receipt</h2>
          <p className="text-muted-foreground">Confirm receipt of dispatched goods</p>
        </div>
        {selectedDispatch && (
          <Button onClick={handleConfirmReceipt}>
            <CheckCircle className="mr-2 h-4 w-4" />
            Confirm Receipt
          </Button>
        )}
      </div>

      <div className="grid grid-cols-2 gap-6 h-[calc(100vh-200px)]">
        {/* Left Panel - Receipt Details */}
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="h-5 w-5" />
              Receipt Details
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1">
            {!selectedDispatch ? (
              <div className="flex items-center justify-center h-full text-muted-foreground">
                Select a dispatch from the right panel to start receiving goods
              </div>
            ) : (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg">
                  <div>
                    <Label className="text-sm font-medium">Dispatch ID</Label>
                    <div className="font-mono">{selectedDispatch}</div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Vehicle</Label>
                    <div>{mockPendingDispatches.find((d) => d.id === selectedDispatch)?.vehicleNumber}</div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Driver</Label>
                    <div>{mockPendingDispatches.find((d) => d.id === selectedDispatch)?.driverName}</div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium">Dispatch Date</Label>
                    <div>{mockPendingDispatches.find((d) => d.id === selectedDispatch)?.dispatchDate}</div>
                  </div>
                </div>

                <Separator />

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h4 className="font-medium">Items to Receive</h4>
                    <Badge variant="secondary">{receiptItems.length} items</Badge>
                  </div>

                  <div className="space-y-4 max-h-96 overflow-y-auto">
                    {receiptItems.map((item) => {
                      const variance = getVarianceStatus(item.dispatchedQty, item.receivedQty)
                      return (
                        <Card key={item.id} className="p-4">
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <div>
                                <div className="font-medium">{item.itemName}</div>
                                <div className="text-sm text-muted-foreground">
                                  {item.sku} • From {item.prId}
                                </div>
                              </div>
                              <Badge variant={variance.color as any}>{variance.status}</Badge>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <Label className="text-sm">Dispatched Qty</Label>
                                <div className="font-mono">
                                  {item.dispatchedQty} {item.uom}
                                </div>
                              </div>
                              <div>
                                <Label htmlFor={`received-${item.id}`} className="text-sm">
                                  Received Qty *
                                </Label>
                                <Input
                                  id={`received-${item.id}`}
                                  type="number"
                                  value={item.receivedQty}
                                  onChange={(e) => updateReceivedQty(item.id, Number(e.target.value))}
                                  min="0"
                                  className="font-mono"
                                />
                              </div>
                            </div>

                            <div>
                              <Label htmlFor={`remarks-${item.id}`} className="text-sm">
                                Remarks
                              </Label>
                              <Textarea
                                id={`remarks-${item.id}`}
                                value={item.remarks}
                                onChange={(e) => updateRemarks(item.id, e.target.value)}
                                placeholder="Any issues, damages, or notes..."
                                rows={2}
                              />
                            </div>
                          </div>
                        </Card>
                      )
                    })}
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Right Panel - Pending Dispatches */}
        <Card className="flex flex-col">
          <CardHeader>
            <CardTitle>Pending Dispatches</CardTitle>
            <div className="flex items-center gap-2">
              <Search className="h-4 w-4" />
              <Input
                placeholder="Search by dispatch ID or vehicle..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1"
              />
            </div>
          </CardHeader>
          <CardContent className="flex-1 overflow-y-auto">
            <div className="space-y-4">
              {filteredDispatches.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">No pending dispatches found</div>
              ) : (
                filteredDispatches.map((dispatch) => (
                  <Card
                    key={dispatch.id}
                    className={`cursor-pointer transition-colors ${
                      selectedDispatch === dispatch.id ? "ring-2 ring-primary" : "hover:bg-muted/50"
                    }`}
                    onClick={() => handleDispatchSelect(dispatch.id)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div>
                          <div className="font-medium">{dispatch.id}</div>
                          <div className="text-sm text-muted-foreground">
                            {dispatch.vehicleNumber} • {dispatch.driverName}
                          </div>
                        </div>
                        <div className="text-right">
                          <Badge variant="secondary">{dispatch.status}</Badge>
                          <div className="text-sm text-muted-foreground mt-1">{dispatch.dispatchDate}</div>
                        </div>
                      </div>

                      <div className="space-y-1">
                        {dispatch.items.map((item) => (
                          <div key={item.id} className="flex items-center justify-between text-sm">
                            <span>{item.itemName}</span>
                            <span className="text-muted-foreground">
                              {item.dispatchedQty} {item.uom}
                            </span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
