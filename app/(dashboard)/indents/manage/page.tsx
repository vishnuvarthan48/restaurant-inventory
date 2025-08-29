"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { FileText } from 'lucide-react'

export default function ManageIndentsPage() {
  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center gap-4">
        <SidebarTrigger />
        <Separator orientation="vertical" className="h-6" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Manage Indents</h1>
          <p className="text-muted-foreground">
            View and manage all indent requests with status tracking
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Indent Management
          </CardTitle>
          <CardDescription>
            Coming soon - Complete indent lifecycle management
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Indent Tracking Module</h3>
            <p className="text-muted-foreground mb-4">
              This module will include status tracking and fulfillment management.
            </p>
            <div className="text-sm text-muted-foreground">
              Status Flow: Draft → Approved → Fulfilled
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
