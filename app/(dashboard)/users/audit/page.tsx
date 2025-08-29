"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { History } from 'lucide-react'

export default function AuditTrailPage() {
  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center gap-4">
        <SidebarTrigger />
        <Separator orientation="vertical" className="h-6" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Audit Trail</h1>
          <p className="text-muted-foreground">
            Track all system activities and changes
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <History className="h-5 w-5" />
            System Audit Trail
          </CardTitle>
          <CardDescription>
            Coming soon - Comprehensive activity logging and tracking
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center py-12">
            <History className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Audit Trail Module</h3>
            <p className="text-muted-foreground mb-4">
              This module will capture created_by and created_date for all activities.
            </p>
            <div className="text-sm text-muted-foreground">
              Features: Activity Logs, User Tracking, Change History
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
