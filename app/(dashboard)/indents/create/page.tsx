"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"

export default function CreateIndentPage() {
  const router = useRouter()

  useEffect(() => {
    router.replace("/production/consolidate")
  }, [router])

  return (
    <div className="flex items-center justify-center h-64">
      <p>Redirecting to consolidate requests...</p>
    </div>
  )
}
