"use client"

import { useEffect, useMemo, useState } from "react"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Package,
  Factory,
  Clock,
  Info,
  ArrowLeft,
  FileDown,
  Printer,
  ListPlus,
  X,
  BadgeIndianRupee,
} from "lucide-react"
import { cn } from "@/lib/utils"

// -----------------------------
// Mock Master Data
// -----------------------------

type UOM = { id: number; code: string; name: string }
const uoms: UOM[] = [
  { id: 1, code: "PCS", name: "Pieces" },
  { id: 2, code: "KG", name: "Kilogram" },
  { id: 3, code: "G", name: "Gram" },
  { id: 4, code: "L", name: "Litre" },
  { id: 5, code: "ML", name: "Millilitre" },
  { id: 6, code: "HOUR", name: "Hour" },
]

const UOM_MAP = Object.fromEntries(uoms.map((u) => [u.id, u]))
const UOM_CODE_TO_ID: Record<string, number> = Object.fromEntries(uoms.map((u) => [u.code, u.id]))

// Simple conversion factors toward a base UOM for cost calc
// convertQty(qty, from, to) will use these directed factors or their inverse
const CONVERSIONS: Record<string, number> = {
  // from_to: factor (multiply by factor to go to "to")
  G_KG: 0.001,
  ML_L: 0.001,
  KG_G: 1000,
  L_ML: 1000,
}

function convertQty(qty: number, fromUomId: number, toUomId: number): number {
  if (fromUomId === toUomId) return qty
  const from = UOM_MAP[fromUomId]?.code
  const to = UOM_MAP[toUomId]?.code
  const key = `${from}_${to}`
  const factor = CONVERSIONS[key]
  if (factor) return qty * factor
  // No direct conversion known: fallback to 1:1
  return qty
}

type OrgUnit = { id: number; name: string; type: "Kitchen" | "Restaurant" }
const orgUnits: OrgUnit[] = [
  { id: 2, name: "Central Kitchen", type: "Kitchen" },
  { id: 3, name: "Downtown Restaurant Kitchen", type: "Restaurant" },
]

type Item = {
  id: number
  name: string
  sku: string
  itemType: "Finished" | "Raw" | "Packing" | "Misc"
  baseUomId: number
}
const items: Item[] = [
  { id: 1, name: "Chicken Biryani", sku: "CBR001", itemType: "Finished", baseUomId: UOM_CODE_TO_ID.PCS },
  { id: 2, name: "Chocolate Cake Slice", sku: "CCS001", itemType: "Finished", baseUomId: UOM_CODE_TO_ID.PCS },
  // Raw items
  { id: 101, name: "Basmati Rice", sku: "RICE001", itemType: "Raw", baseUomId: UOM_CODE_TO_ID.KG },
  { id: 102, name: "Chicken", sku: "CHK001", itemType: "Raw", baseUomId: UOM_CODE_TO_ID.KG },
  { id: 103, name: "Biryani Spices", sku: "SPC001", itemType: "Raw", baseUomId: UOM_CODE_TO_ID.KG },
  { id: 104, name: "Flour", sku: "FLR001", itemType: "Raw", baseUomId: UOM_CODE_TO_ID.KG },
  { id: 105, name: "Sugar", sku: "SGR001", itemType: "Raw", baseUomId: UOM_CODE_TO_ID.KG },
  { id: 106, name: "Cocoa Powder", sku: "Cocoa001", itemType: "Raw", baseUomId: UOM_CODE_TO_ID.KG },
  // Packing example
  { id: 201, name: "Packaging Box", sku: "PKG001", itemType: "Packing", baseUomId: UOM_CODE_TO_ID.PCS },
]

// Mock price history (last receipts) per raw item
type PricePoint = { date: string; unitCost: number; uomId: number }
const lastReceipts: Record<number, PricePoint[]> = {
  101: [
    { date: "2025-08-01", unitCost: 90, uomId: UOM_CODE_TO_ID.KG },
    { date: "2025-07-25", unitCost: 88, uomId: UOM_CODE_TO_ID.KG },
    { date: "2025-07-10", unitCost: 92, uomId: UOM_CODE_TO_ID.KG },
  ],
  102: [
    { date: "2025-08-02", unitCost: 220, uomId: UOM_CODE_TO_ID.KG },
    { date: "2025-07-28", unitCost: 215, uomId: UOM_CODE_TO_ID.KG },
    { date: "2025-07-14", unitCost: 225, uomId: UOM_CODE_TO_ID.KG },
  ],
  103: [
    { date: "2025-08-03", unitCost: 400, uomId: UOM_CODE_TO_ID.KG },
    { date: "2025-07-24", unitCost: 395, uomId: UOM_CODE_TO_ID.KG },
    { date: "2025-07-12", unitCost: 410, uomId: UOM_CODE_TO_ID.KG },
  ],
  104: [
    { date: "2025-08-03", unitCost: 55, uomId: UOM_CODE_TO_ID.KG },
    { date: "2025-07-26", unitCost: 53, uomId: UOM_CODE_TO_ID.KG },
    { date: "2025-07-05", unitCost: 56, uomId: UOM_CODE_TO_ID.KG },
  ],
  105: [
    { date: "2025-08-05", unitCost: 48, uomId: UOM_CODE_TO_ID.KG },
    { date: "2025-07-18", unitCost: 46, uomId: UOM_CODE_TO_ID.KG },
    { date: "2025-07-02", unitCost: 49, uomId: UOM_CODE_TO_ID.KG },
  ],
  106: [
    { date: "2025-08-06", unitCost: 620, uomId: UOM_CODE_TO_ID.KG },
    { date: "2025-07-22", unitCost: 610, uomId: UOM_CODE_TO_ID.KG },
    { date: "2025-07-08", unitCost: 630, uomId: UOM_CODE_TO_ID.KG },
  ],
  201: [
    { date: "2025-08-03", unitCost: 2.5, uomId: UOM_CODE_TO_ID.PCS },
    { date: "2025-07-17", unitCost: 2.6, uomId: UOM_CODE_TO_ID.PCS },
    { date: "2025-07-03", unitCost: 2.4, uomId: UOM_CODE_TO_ID.PCS },
  ],
}

function getLastUnitCost(itemId: number, desiredUomId: number): number {
  const history = lastReceipts[itemId]
  if (!history || history.length === 0) return 0
  const latest = history[0]
  // Convert to desired UOM if needed
  if (latest.uomId !== desiredUomId) {
    return latest.unitCost / (convertQty(1, latest.uomId, desiredUomId) || 1)
  }
  return latest.unitCost
}

type AllocationBasis = "PerBatch" | "PerUnit" | "PerTime"
type CostType = { id: number; name: string }
const productionCostTypes: CostType[] = [
  { id: 1, name: "Gas" },
  { id: 2, name: "Electricity" },
  { id: 3, name: "Packaging" },
  { id: 4, name: "Labor" },
]

// Blueprints
type BlueprintMaterial = {
  rawItemId: number
  qty: number
  uomId: number
  optional?: boolean
  remarks?: string
}
type BlueprintHiddenCost = {
  costTypeId: number
  qty: number
  uomId?: number
  rate: number
  allocationBasis: AllocationBasis
  remarks?: string
}
type Blueprint = {
  id: number
  finishedItemId: number
  version: string
  status: "Active" | "Inactive"
  yieldQuantity: number
  yieldUomId: number
  createdAt: string
  materials: BlueprintMaterial[]
  hiddenCosts: BlueprintHiddenCost[]
}

const blueprints: Blueprint[] = [
  {
    id: 1001,
    finishedItemId: 1,
    version: "v1",
    status: "Active",
    yieldQuantity: 50,
    yieldUomId: UOM_CODE_TO_ID.PCS,
    createdAt: "2025-07-10",
    materials: [
      { rawItemId: 101, qty: 10, uomId: UOM_CODE_TO_ID.KG },
      { rawItemId: 102, qty: 12, uomId: UOM_CODE_TO_ID.KG },
      { rawItemId: 103, qty: 2, uomId: UOM_CODE_TO_ID.KG },
    ],
    hiddenCosts: [
      {
        costTypeId: 1,
        qty: 1,
        uomId: UOM_CODE_TO_ID.PCS,
        rate: 500,
        allocationBasis: "PerBatch",
        remarks: "Gas per batch",
      },
      {
        costTypeId: 2,
        qty: 1,
        uomId: UOM_CODE_TO_ID.HOUR,
        rate: 200,
        allocationBasis: "PerTime",
        remarks: "Electricity per hour",
      },
      {
        costTypeId: 3,
        qty: 1,
        uomId: UOM_CODE_TO_ID.PCS,
        rate: 2,
        allocationBasis: "PerUnit",
        remarks: "Per piece packaging",
      },
    ],
  },
  {
    id: 1002,
    finishedItemId: 2,
    version: "v2",
    status: "Active",
    yieldQuantity: 30,
    yieldUomId: UOM_CODE_TO_ID.PCS,
    createdAt: "2025-07-15",
    materials: [
      { rawItemId: 104, qty: 5, uomId: UOM_CODE_TO_ID.KG },
      { rawItemId: 105, qty: 2, uomId: UOM_CODE_TO_ID.KG },
      { rawItemId: 106, qty: 1, uomId: UOM_CODE_TO_ID.KG },
    ],
    hiddenCosts: [
      { costTypeId: 2, qty: 1, uomId: UOM_CODE_TO_ID.HOUR, rate: 250, allocationBasis: "PerTime" },
      { costTypeId: 3, qty: 1, uomId: UOM_CODE_TO_ID.PCS, rate: 3, allocationBasis: "PerUnit" },
    ],
  },
]

// -----------------------------
// Types for Production Entry
// -----------------------------
type Status = "Draft" | "Submitted" | "Approved"

type MaterialRow = {
  id: string
  rawItemId: number
  qty: number
  uomId: number
  unitCost: number
  totalCost: number
  fromBlueprint: boolean
  remarks?: string
}

type HiddenCostRow = {
  id: string
  costTypeId: number
  qty: number
  uomId?: number
  rate: number
  allocationBasis: AllocationBasis
  totalCost: number
  remarks?: string
}

type ProductionEntry = {
  id: string
  batchId: string
  finishedItemId: number
  finishedItemSku: string
  productionDate: string
  blueprintId: number
  blueprintVersion: string
  producedQty: number
  producedUomId: number
  orgUnitId: number
  remarks?: string
  productionTimeHours?: number
  materials: MaterialRow[]
  hiddenCosts: HiddenCostRow[]
  totals: {
    rawMaterials: number
    hiddenCosts: number
    batch: number
    unitCost: number
  }
  status: Status
  createdBy: string
  createdAt: string
}

// -------------------------------------------
// Utilities
// -------------------------------------------
function money(n: number) {
  return n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function generateId(prefix = "PE"): string {
  const rand = Math.random().toString(36).slice(2, 7).toUpperCase()
  const t = Date.now().toString().slice(-5)
  return `${prefix}-${t}-${rand}`
}

function getItem(id: number) {
  return items.find((i) => i.id === id)
}

function getBlueprintForFinishedItem(itemId: number) {
  // Pick latest active by createdAt
  const candidates = blueprints.filter((b) => b.finishedItemId === itemId && b.status === "Active")
  return candidates.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0]
}

function calcMaterialTotal(qty: number, unitCost: number) {
  return Number((qty * unitCost).toFixed(2))
}

function calcHiddenCostTotal(row: HiddenCostRow, producedQty: number, hours: number) {
  if (row.allocationBasis === "PerBatch") {
    return Number((row.qty * row.rate).toFixed(2))
  }
  if (row.allocationBasis === "PerUnit") {
    return Number((row.rate * producedQty * row.qty).toFixed(2))
  }
  // PerTime
  const time = hours || 0
  return Number((row.rate * time * (row.qty || 1)).toFixed(2))
}

function calcTotals(materials: MaterialRow[], hidden: HiddenCostRow[], producedQty: number, hours: number) {
  const raw = materials.reduce((acc, r) => acc + r.totalCost, 0)
  const hid = hidden.reduce((acc, r) => acc + calcHiddenCostTotal(r, producedQty, hours), 0)
  const batch = raw + hid
  const unit = producedQty > 0 ? batch / producedQty : 0
  return {
    rawMaterials: Number(raw.toFixed(2)),
    hiddenCosts: Number(hid.toFixed(2)),
    batch: Number(batch.toFixed(2)),
    unitCost: Number(unit.toFixed(4)),
  }
}

function computeStandardCostForBlueprint(bp: Blueprint) {
  // Using latest unit costs from receipts for simplicity
  const raw = bp.materials.reduce((acc, m) => {
    const uc = getLastUnitCost(m.rawItemId, m.uomId)
    return acc + m.qty * uc
  }, 0)
  // Assume default produced qty equals blueprint yield for standard calc; time default 1 hour for PerTime rows
  const producedQty = bp.yieldQuantity
  const hours = 1
  const hidden = bp.hiddenCosts.reduce((acc, hc) => {
    const row: HiddenCostRow = {
      id: "",
      costTypeId: hc.costTypeId,
      qty: hc.qty,
      uomId: hc.uomId,
      rate: hc.rate,
      allocationBasis: hc.allocationBasis,
      totalCost: 0,
    }
    return acc + calcHiddenCostTotal(row, producedQty, hours)
  }, 0)
  const batch = raw + hidden
  const unit = producedQty > 0 ? batch / producedQty : 0
  return { raw, hidden, batch, unit }
}

// -------------------------------------------
// Page Component
// -------------------------------------------

export default function ProductionEntriesPage() {
  // Role-based actions demo
  const userRole: "admin" | "viewer" = "admin"

  // Two-state UI: list vs create/edit
  const [mode, setMode] = useState<"list" | "form">("list")

  // List state
  const [entries, setEntries] = useState<ProductionEntry[]>([])
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<Status | "All">("All")
  const [versionFilter, setVersionFilter] = useState<string | "All">("All")
  const [dateFrom, setDateFrom] = useState<string>("")
  const [dateTo, setDateTo] = useState<string>("")

  // Form state
  const [editingId, setEditingId] = useState<string | null>(null)
  const [finishedItemId, setFinishedItemId] = useState<number | "">("")
  const [blueprintId, setBlueprintId] = useState<number | "">("")
  const [blueprintVersion, setBlueprintVersion] = useState<string>("")
  const [productionDate, setProductionDate] = useState<string>(new Date().toISOString().split("T")[0])
  const [orgUnitId, setOrgUnitId] = useState<number | "">("")
  const [producedQty, setProducedQty] = useState<number>(0)
  const [producedUomId, setProducedUomId] = useState<number | "">("")
  const [productionTimeHours, setProductionTimeHours] = useState<number>(1)
  const [batchRemarks, setBatchRemarks] = useState<string>("")
  const [status, setStatus] = useState<Status>("Draft")

  const [materials, setMaterials] = useState<MaterialRow[]>([])
  const [hiddenCosts, setHiddenCosts] = useState<HiddenCostRow[]>([])

  // Add Ad-hoc material dialog
  const [isAddMaterialOpen, setIsAddMaterialOpen] = useState(false)
  const [adhocItemId, setAdhocItemId] = useState<number | "">("")
  const [adhocQty, setAdhocQty] = useState<number>(0)
  const [adhocUomId, setAdhocUomId] = useState<number | "">("")
  const [adhocUnitCost, setAdhocUnitCost] = useState<number>(0)
  const [adhocRemarks, setAdhocRemarks] = useState<string>("")

  // Pre-populate with a couple of demo entries (computed on first render)
  useEffect(() => {
    if (entries.length > 0) return
    const bp = blueprints[0]
    const std = computeStandardCostForBlueprint(bp)
    const pe: ProductionEntry = {
      id: generateId("PE"),
      batchId: "BATCH-240820-001",
      finishedItemId: bp.finishedItemId,
      finishedItemSku: getItem(bp.finishedItemId)?.sku || "",
      productionDate: new Date().toISOString().split("T")[0],
      blueprintId: bp.id,
      blueprintVersion: bp.version,
      producedQty: bp.yieldQuantity,
      producedUomId: bp.yieldUomId,
      orgUnitId: orgUnits[0].id,
      remarks: "Demo entry",
      productionTimeHours: 1,
      materials: bp.materials.map((m, idx) => {
        const uc = getLastUnitCost(m.rawItemId, m.uomId)
        return {
          id: `M-${idx}`,
          rawItemId: m.rawItemId,
          qty: m.qty,
          uomId: m.uomId,
          unitCost: uc,
          totalCost: calcMaterialTotal(m.qty, uc),
          fromBlueprint: true,
        }
      }),
      hiddenCosts: bp.hiddenCosts.map((h, idx) => {
        const row: HiddenCostRow = {
          id: `H-${idx}`,
          costTypeId: h.costTypeId,
          qty: h.qty,
          uomId: h.uomId,
          rate: h.rate,
          allocationBasis: h.allocationBasis,
          totalCost: 0,
          remarks: h.remarks,
        }
        row.totalCost = calcHiddenCostTotal(row, bp.yieldQuantity, 1)
        return row
      }),
      totals: {
        rawMaterials: Number(std.raw.toFixed(2)),
        hiddenCosts: Number(std.hidden.toFixed(2)),
        batch: Number(std.batch.toFixed(2)),
        unitCost: Number(std.unit.toFixed(4)),
      },
      status: "Submitted",
      createdBy: "Chef Kumar",
      createdAt: new Date().toISOString(),
    }
    setEntries([pe])
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Derived
  const currentBlueprint = useMemo(() => {
    if (blueprintId === "") return undefined
    return blueprints.find((b) => b.id === blueprintId)
  }, [blueprintId])

  const standardCost = useMemo(() => {
    if (!currentBlueprint) return { raw: 0, hidden: 0, batch: 0, unit: 0 }
    return computeStandardCostForBlueprint(currentBlueprint)
  }, [currentBlueprint])

  const totals = useMemo(() => {
    return calcTotals(materials, hiddenCosts, producedQty || 0, productionTimeHours || 0)
  }, [materials, hiddenCosts, producedQty, productionTimeHours])

  // Handlers
  function startCreate() {
    resetForm()
    setMode("form")
  }

  function resetForm() {
    setEditingId(null)
    setFinishedItemId("")
    setBlueprintId("")
    setBlueprintVersion("")
    setProductionDate(new Date().toISOString().split("T")[0])
    setOrgUnitId("")
    setProducedQty(0)
    setProducedUomId("")
    setProductionTimeHours(1)
    setBatchRemarks("")
    setMaterials([])
    setHiddenCosts([])
    setStatus("Draft")
  }

  function onSelectFinishedItem(id: number) {
    setFinishedItemId(id)
    // Auto select latest active blueprint
    const bp = getBlueprintForFinishedItem(id)
    if (bp) {
      setBlueprintId(bp.id)
      setBlueprintVersion(bp.version)
      setProducedUomId(bp.yieldUomId)
      setProducedQty(bp.yieldQuantity)
      // Populate materials from blueprint
      const mats: MaterialRow[] = bp.materials.map((m, idx) => {
        const uc = getLastUnitCost(m.rawItemId, m.uomId)
        return {
          id: `M-${Date.now()}-${idx}`,
          rawItemId: m.rawItemId,
          qty: m.qty,
          uomId: m.uomId,
          unitCost: uc,
          totalCost: calcMaterialTotal(m.qty, uc),
          fromBlueprint: true,
        }
      })
      setMaterials(mats)
      // Populate hidden costs
      const hcRows: HiddenCostRow[] = bp.hiddenCosts.map((h, idx) => {
        const row: HiddenCostRow = {
          id: `H-${Date.now()}-${idx}`,
          costTypeId: h.costTypeId,
          qty: h.qty,
          uomId: h.uomId,
          rate: h.rate,
          allocationBasis: h.allocationBasis,
          totalCost: 0,
          remarks: h.remarks,
        }
        row.totalCost = calcHiddenCostTotal(row, bp.yieldQuantity, productionTimeHours || 0)
        return row
      })
      setHiddenCosts(hcRows)
    } else {
      setBlueprintId("")
      setBlueprintVersion("")
      setProducedUomId("")
      setProducedQty(0)
      setMaterials([])
      setHiddenCosts([])
    }
  }

  function onChangeMaterialQty(id: string, qty: number) {
    setMaterials((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r
        return { ...r, qty, totalCost: calcMaterialTotal(qty, r.unitCost) }
      }),
    )
  }

  function onChangeMaterialUnitCost(id: string, unitCost: number) {
    setMaterials((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r
        return { ...r, unitCost, totalCost: calcMaterialTotal(r.qty, unitCost) }
      }),
    )
  }

  function removeMaterialRow(id: string) {
    setMaterials((prev) => prev.filter((r) => r.id !== id))
  }

  function addAdhocMaterial() {
    if (!adhocItemId || !adhocUomId || adhocQty <= 0) return
    const newRow: MaterialRow = {
      id: `ADHOC-${Date.now()}`,
      rawItemId: Number(adhocItemId),
      qty: Number(adhocQty),
      uomId: Number(adhocUomId),
      unitCost: Number(adhocUnitCost || getLastUnitCost(Number(adhocItemId), Number(adhocUomId))),
      totalCost: 0,
      fromBlueprint: false,
      remarks: adhocRemarks,
    }
    newRow.totalCost = calcMaterialTotal(newRow.qty, newRow.unitCost)
    setMaterials((prev) => [...prev, newRow])
    setIsAddMaterialOpen(false)
    setAdhocItemId("")
    setAdhocQty(0)
    setAdhocUomId("")
    setAdhocUnitCost(0)
    setAdhocRemarks("")
  }

  function onChangeHiddenRow(id: string, patch: Partial<HiddenCostRow>) {
    setHiddenCosts((prev) =>
      prev.map((h) => {
        if (h.id !== id) return h
        const updated = { ...h, ...patch }
        updated.totalCost = calcHiddenCostTotal(updated, producedQty || 0, productionTimeHours || 0)
        return updated
      }),
    )
  }

  function removeHiddenRow(id: string) {
    setHiddenCosts((prev) => prev.filter((h) => h.id !== id))
  }

  function addHiddenRow() {
    const row: HiddenCostRow = {
      id: `HC-${Date.now()}`,
      costTypeId: productionCostTypes[0].id,
      qty: 1,
      uomId: UOM_CODE_TO_ID.PCS,
      rate: 0,
      allocationBasis: "PerBatch",
      totalCost: 0,
    }
    setHiddenCosts((prev) => [...prev, row])
  }

  function validateForm(): string[] {
    const errors: string[] = []
    if (!finishedItemId) errors.push("Finished Product is required.")
    if (!blueprintId) errors.push("Blueprint is required for production.")
    if (!orgUnitId) errors.push("Org Unit is required.")
    if (!producedQty || producedQty <= 0) errors.push("Produced Qty must be greater than 0.")
    if (!producedUomId) errors.push("Produced UOM is required.")
    // Material validations
    if (materials.some((m) => m.qty <= 0)) errors.push("All material quantities must be > 0.")
    if (materials.some((m) => m.unitCost < 0)) errors.push("Material unit costs cannot be negative.")
    // Hidden cost validations
    if (hiddenCosts.some((h) => h.qty < 0 || h.rate < 0)) errors.push("Hidden cost Qty/Rate cannot be negative.")
    return errors
  }

  function saveEntry() {
    const errs = validateForm()
    if (errs.length > 0) {
      alert(errs.join("\n"))
      return
    }
    const bp = blueprints.find((b) => b.id === blueprintId)!
    const entry: ProductionEntry = {
      id: editingId || generateId("PE"),
      batchId: editingId
        ? entries.find((e) => e.id === editingId)!.batchId
        : `BATCH-${new Date().toISOString().slice(2, 10).replaceAll("-", "")}-${Math.floor(Math.random() * 900 + 100)}`,
      finishedItemId: Number(finishedItemId),
      finishedItemSku: getItem(Number(finishedItemId))?.sku || "",
      productionDate,
      blueprintId: Number(blueprintId),
      blueprintVersion: bp.version,
      producedQty: Number(producedQty),
      producedUomId: Number(producedUomId),
      orgUnitId: Number(orgUnitId),
      remarks: batchRemarks,
      productionTimeHours,
      materials: materials.map((m) => ({ ...m })),
      hiddenCosts: hiddenCosts.map((h) => ({ ...h })),
      totals,
      status,
      createdBy: "Chef Kumar",
      createdAt: new Date().toISOString(),
    }
    setEntries((prev) => {
      if (editingId) {
        return prev.map((e) => (e.id === editingId ? entry : e))
      }
      return [entry, ...prev]
    })
    setMode("list")
    resetForm()
  }

  function onEditEntry(id: string) {
    const e = entries.find((x) => x.id === id)
    if (!e) return
    setEditingId(e.id)
    setFinishedItemId(e.finishedItemId)
    setBlueprintId(e.blueprintId)
    setBlueprintVersion(e.blueprintVersion)
    setProductionDate(e.productionDate)
    setOrgUnitId(e.orgUnitId)
    setProducedQty(e.producedQty)
    setProducedUomId(e.producedUomId)
    setProductionTimeHours(e.productionTimeHours || 1)
    setBatchRemarks(e.remarks || "")
    setMaterials(e.materials.map((m) => ({ ...m })))
    setHiddenCosts(e.hiddenCosts.map((h) => ({ ...h })))
    setStatus(e.status)
    setMode("form")
  }

  function onDeleteEntry(id: string) {
    if (!confirm("Delete this production entry?")) return
    setEntries((prev) => prev.filter((e) => e.id !== id))
  }

  // Filters
  const filteredEntries = entries.filter((e) => {
    const term = search.trim().toLowerCase()
    const item = getItem(e.finishedItemId)
    const matchesTerm =
      !term ||
      item?.name.toLowerCase().includes(term) ||
      item?.sku.toLowerCase().includes(term) ||
      e.batchId.toLowerCase().includes(term)
    const matchesStatus = statusFilter === "All" || e.status === statusFilter
    const matchesVersion = versionFilter === "All" || e.blueprintVersion === versionFilter
    const date = new Date(e.productionDate).getTime()
    const afterFrom = !dateFrom || date >= new Date(dateFrom).getTime()
    const beforeTo = !dateTo || date <= new Date(dateTo).getTime()
    return matchesTerm && matchesStatus && matchesVersion && afterFrom && beforeTo
  })

  const allVersions = Array.from(new Set(entries.map((e) => e.blueprintVersion)))

  // Export CSV
  function exportCSV() {
    const header = [
      "Batch ID",
      "Finished Product",
      "SKU",
      "Production Date",
      "Blueprint Version",
      "Produced Qty",
      "UOM",
      "Raw Material Cost",
      "Hidden Cost",
      "Total Batch Cost",
      "Unit Cost",
      "Status",
      "Created By",
      "Created At",
    ]
    const rows = filteredEntries.map((e) => [
      e.batchId,
      getItem(e.finishedItemId)?.name || "",
      e.finishedItemSku,
      e.productionDate,
      e.blueprintVersion,
      e.producedQty,
      UOM_MAP[e.producedUomId]?.code || "",
      e.totals.rawMaterials,
      e.totals.hiddenCosts,
      e.totals.batch,
      e.totals.unitCost,
      e.status,
      e.createdBy,
      e.createdAt,
    ])
    const csv = [header, ...rows].map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(",")).join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `production-entries-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  // Print
  function printPage() {
    window.print()
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center gap-4">
        <SidebarTrigger />
        <Separator orientation="vertical" className="h-6" />
        <div className="flex-1">
          <h1 className="text-3xl font-bold tracking-tight">Production Entries</h1>
          <p className="text-muted-foreground">Manage production batches with cost tracking and blueprint linkage</p>
        </div>
        {mode === "list" ? (
          <Button onClick={startCreate}>
            <Plus className="h-4 w-4 mr-2" /> New Entry
          </Button>
        ) : (
          <Button variant="outline" onClick={() => setMode("list")}>
            <ArrowLeft className="h-4 w-4 mr-2" /> Back to List
          </Button>
        )}
      </div>

      {mode === "list" ? (
        <div className="space-y-4">
          {/* Filters */}
          <Card>
            <CardHeader>
              <CardTitle>Search & Filters</CardTitle>
              <CardDescription>Search by product, SKU, batch; filter by status, version and date range</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-5">
              <div className="col-span-2">
                <Label>Search</Label>
                <div className="flex gap-2">
                  <Input
                    placeholder="Product / SKU / Batch ID"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                  <Button variant="secondary">
                    <Search className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div>
                <Label>Status</Label>
                <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as any)}>
                  <SelectTrigger>
                    <SelectValue placeholder="All" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="All">All</SelectItem>
                    <SelectItem value="Draft">Draft</SelectItem>
                    <SelectItem value="Submitted">Submitted</SelectItem>
                    <SelectItem value="Approved">Approved</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Version</Label>
                <Select value={versionFilter} onValueChange={(v) => setVersionFilter(v as any)}>
                  <SelectTrigger>
                    <SelectValue placeholder="All" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="All">All</SelectItem>
                    {allVersions.map((v) => (
                      <SelectItem key={v} value={v}>
                        {v}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label>From</Label>
                  <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} />
                </div>
                <div>
                  <Label>To</Label>
                  <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* List Table */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>Production Entry List</CardTitle>
                <CardDescription>Search by product name/SKU/date/status. Filter by version/date.</CardDescription>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" onClick={exportCSV}>
                  <FileDown className="h-4 w-4 mr-2" /> Export CSV
                </Button>
                <Button variant="outline" onClick={printPage}>
                  <Printer className="h-4 w-4 mr-2" /> Print
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Batch ID</TableHead>
                    <TableHead>Finished Product (SKU)</TableHead>
                    <TableHead>Production Date</TableHead>
                    <TableHead>Blueprint Version</TableHead>
                    <TableHead>Produced Qty</TableHead>
                    <TableHead>Total Batch Cost</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Created By / Date</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEntries.map((e) => (
                    <TableRow key={e.id}>
                      <TableCell className="font-medium">{e.batchId}</TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-medium">{getItem(e.finishedItemId)?.name}</span>
                          <span className="text-xs text-muted-foreground">{e.finishedItemSku}</span>
                        </div>
                      </TableCell>
                      <TableCell>{new Date(e.productionDate).toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{e.blueprintVersion}</Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant="secondary">
                          {e.producedQty} {UOM_MAP[e.producedUomId]?.code}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <BadgeIndianRupee className="h-4 w-4" />
                          <span className="font-semibold">{money(e.totals.batch)}</span>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {"Unit: "}
                          {money(e.totals.unitCost)}
                        </div>
                      </TableCell>
                      <TableCell>
                        <StatusChip status={e.status} />
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span>{e.createdBy}</span>
                          <span className="text-xs text-muted-foreground">
                            {new Date(e.createdAt).toLocaleString()}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => onEditEntry(e.id)}
                            disabled={userRole === "viewer"}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => onDeleteEntry(e.id)}
                            disabled={userRole === "viewer"}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                  {filteredEntries.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={9}>
                        <div className="text-center text-muted-foreground py-8">No entries found</div>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Batch Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Factory className="h-5 w-5" /> Batch Details
              </CardTitle>
              <CardDescription>Finished product, blueprint, date, org unit, and produced quantity</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 md:grid-cols-3">
              <div className="grid gap-2">
                <Label>Finished Product</Label>
                <Select
                  value={finishedItemId === "" ? "" : String(finishedItemId)}
                  onValueChange={(v) => onSelectFinishedItem(Number(v))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Finished Product" />
                  </SelectTrigger>
                  <SelectContent>
                    {items
                      .filter((i) => i.itemType === "Finished")
                      .map((i) => (
                        <SelectItem key={i.id} value={String(i.id)}>
                          {i.name} ({i.sku})
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label>Blueprint Version</Label>
                <Select
                  value={blueprintId === "" ? "" : String(blueprintId)}
                  onValueChange={(v) => {
                    const bp = blueprints.find((b) => b.id === Number(v))
                    if (!bp) return
                    setBlueprintId(bp.id)
                    setBlueprintVersion(bp.version)
                    setProducedUomId(bp.yieldUomId)
                    // Do not override produced qty if user has changed; only if zero
                    setProducedQty((p) => (p > 0 ? p : bp.yieldQuantity))
                    // Repopulate rows from this blueprint
                    const mats: MaterialRow[] = bp.materials.map((m, idx) => {
                      const uc = getLastUnitCost(m.rawItemId, m.uomId)
                      return {
                        id: `M-${Date.now()}-${idx}`,
                        rawItemId: m.rawItemId,
                        qty: m.qty,
                        uomId: m.uomId,
                        unitCost: uc,
                        totalCost: calcMaterialTotal(m.qty, uc),
                        fromBlueprint: true,
                      }
                    })
                    setMaterials(mats)
                    const hcRows: HiddenCostRow[] = bp.hiddenCosts.map((h, idx) => {
                      const row: HiddenCostRow = {
                        id: `H-${Date.now()}-${idx}`,
                        costTypeId: h.costTypeId,
                        qty: h.qty,
                        uomId: h.uomId,
                        rate: h.rate,
                        allocationBasis: h.allocationBasis,
                        totalCost: 0,
                        remarks: h.remarks,
                      }
                      row.totalCost = calcHiddenCostTotal(
                        row,
                        producedQty || bp.yieldQuantity,
                        productionTimeHours || 0,
                      )
                      return row
                    })
                    setHiddenCosts(hcRows)
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Auto after product" />
                  </SelectTrigger>
                  <SelectContent>
                    {finishedItemId !== "" &&
                      blueprints
                        .filter((b) => b.finishedItemId === finishedItemId)
                        .map((bp) => (
                          <SelectItem key={bp.id} value={String(bp.id)}>
                            {bp.version} ({bp.status})
                          </SelectItem>
                        ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label>Production Date</Label>
                <Input type="date" value={productionDate} onChange={(e) => setProductionDate(e.target.value)} />
              </div>

              <div className="grid gap-2">
                <Label>Org Unit</Label>
                <Select
                  value={orgUnitId === "" ? "" : String(orgUnitId)}
                  onValueChange={(v) => setOrgUnitId(Number(v))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Org Unit" />
                  </SelectTrigger>
                  <SelectContent>
                    {orgUnits.map((u) => (
                      <SelectItem key={u.id} value={String(u.id)}>
                        {u.name} ({u.type})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-2">
                <Label>Produced Qty</Label>
                <Input
                  type="number"
                  min={0}
                  step="0.01"
                  value={producedQty}
                  onChange={(e) => setProducedQty(Number(e.target.value))}
                />
              </div>

              <div className="grid gap-2">
                <Label>Produced UOM</Label>
                <Select
                  value={producedUomId === "" ? "" : String(producedUomId)}
                  onValueChange={(v) => setProducedUomId(Number(v))}
                  disabled
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Auto from blueprint" />
                  </SelectTrigger>
                  <SelectContent>
                    {uoms.map((u) => (
                      <SelectItem key={u.id} value={String(u.id)}>
                        {u.name} ({u.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">{"Auto from blueprint yield UOM"}</p>
              </div>

              <div className="grid gap-2">
                <Label>Production Time (hours)</Label>
                <Input
                  type="number"
                  min={0}
                  step="0.25"
                  value={productionTimeHours}
                  onChange={(e) => setProductionTimeHours(Number(e.target.value))}
                />
              </div>

              <div className="md:col-span-3 grid gap-2">
                <Label>Remarks</Label>
                <Textarea
                  value={batchRemarks}
                  onChange={(e) => setBatchRemarks(e.target.value)}
                  placeholder="Optional"
                />
              </div>
            </CardContent>
          </Card>

          {/* Tabs */}
          <Tabs defaultValue="materials" className="space-y-4">
            <TabsList className="w-full">
              <TabsTrigger value="materials" className="flex-1">
                Raw Materials
              </TabsTrigger>
              <TabsTrigger value="hidden" className="flex-1">
                Hidden Costs
              </TabsTrigger>
              <TabsTrigger value="summary" className="flex-1">
                Summary
              </TabsTrigger>
            </TabsList>

            <TabsContent value="materials" className="space-y-4">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between">
                  <div>
                    <CardTitle>Materials</CardTitle>
                    <CardDescription>
                      Auto-populated from active blueprint. Edit quantities or add ad-hoc materials.
                    </CardDescription>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setIsAddMaterialOpen(true)}>
                      <ListPlus className="h-4 w-4 mr-2" /> Add Material
                    </Button>
                  </div>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Raw Item</TableHead>
                        <TableHead>Qty</TableHead>
                        <TableHead>UOM</TableHead>
                        <TableHead className="whitespace-nowrap">Unit Cost</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead>Source</TableHead>
                        <TableHead>Prices</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {materials.map((row) => {
                        const raw = getItem(row.rawItemId)!
                        const baseUomCode = UOM_MAP[raw.baseUomId]?.code
                        const uomCode = UOM_MAP[row.uomId]?.code
                        const prices = lastReceipts[row.rawItemId] || []
                        return (
                          <TableRow key={row.id}>
                            <TableCell>
                              <div className="flex flex-col">
                                <span className="font-medium">{raw.name}</span>
                                <span className="text-xs text-muted-foreground">{raw.sku}</span>
                              </div>
                            </TableCell>
                            <TableCell className="max-w-[120px]">
                              <Input
                                type="number"
                                min={0}
                                step="0.01"
                                value={row.qty}
                                onChange={(e) => onChangeMaterialQty(row.id, Number(e.target.value))}
                              />
                              {raw.baseUomId !== row.uomId && (
                                <div className="text-[10px] text-muted-foreground mt-1">
                                  {"≈ "}
                                  {money(convertQty(row.qty, row.uomId, raw.baseUomId))} {baseUomCode} (converted)
                                </div>
                              )}
                            </TableCell>
                            <TableCell>
                              <Select
                                value={String(row.uomId)}
                                onValueChange={(v) => {
                                  const newUom = Number(v)
                                  // Adjust unit cost for UOM change, preserve cost per base
                                  const baseCost = row.unitCost / (convertQty(1, row.uomId, raw.baseUomId) || 1)
                                  const newUnitCost = baseCost * (convertQty(1, raw.baseUomId, newUom) || 1)
                                  onChangeMaterialUnitCost(row.id, Number(newUnitCost.toFixed(4)))
                                  setMaterials((prev) =>
                                    prev.map((r) =>
                                      r.id === row.id
                                        ? {
                                            ...r,
                                            uomId: newUom,
                                            totalCost: calcMaterialTotal(r.qty, Number(newUnitCost.toFixed(4))),
                                          }
                                        : r,
                                    ),
                                  )
                                }}
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {uoms.map((u) => (
                                    <SelectItem key={u.id} value={String(u.id)}>
                                      {u.name} ({u.code})
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                            </TableCell>
                            <TableCell className="max-w-[130px]">
                              <Input
                                type="number"
                                min={0}
                                step="0.01"
                                value={row.unitCost}
                                onChange={(e) => onChangeMaterialUnitCost(row.id, Number(e.target.value))}
                              />
                            </TableCell>
                            <TableCell className="font-semibold">{money(row.totalCost)}</TableCell>
                            <TableCell>
                              {row.fromBlueprint ? (
                                <Badge variant="secondary">Blueprint</Badge>
                              ) : (
                                <Badge variant="outline">Ad-hoc</Badge>
                              )}
                            </TableCell>
                            <TableCell>
                              <div className="text-xs text-muted-foreground">
                                {prices.slice(0, 3).map((p, i) => (
                                  <div key={i} className="flex justify-between gap-2">
                                    <span>{new Date(p.date).toLocaleDateString()}</span>
                                    <span>
                                      {money(p.unitCost)} / {UOM_MAP[p.uomId]?.code}
                                    </span>
                                  </div>
                                ))}
                                {prices.length === 0 && <span>No history</span>}
                              </div>
                            </TableCell>
                            <TableCell>
                              <Button variant="ghost" size="sm" onClick={() => removeMaterialRow(row.id)}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        )
                      })}
                      {materials.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={8}>
                            <div className="text-center text-muted-foreground py-6">
                              No materials added. Select a finished product with an active blueprint or add ad-hoc
                              materials.
                            </div>
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Totals</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Metric title="Raw Material Cost" value={`₹ ${money(totals.rawMaterials)}`} />
                  <Metric title="Hidden Cost" value={`₹ ${money(totals.hiddenCosts)}`} />
                  <Metric title="Batch Cost" value={`₹ ${money(totals.batch)}`} />
                  <Metric title="Unit Cost" value={`₹ ${money(totals.unitCost)}`} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="hidden" className="space-y-4">
              <Card>
                <CardHeader className="flex items-center justify-between">
                  <div>
                    <CardTitle>Hidden Costs</CardTitle>
                    <CardDescription>PerBatch, PerUnit, or PerTime (uses Production Time)</CardDescription>
                  </div>
                  <Button variant="outline" onClick={addHiddenRow}>
                    <Plus className="h-4 w-4 mr-2" /> Add Cost
                  </Button>
                </CardHeader>
                <CardContent>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Cost Type</TableHead>
                        <TableHead>Qty</TableHead>
                        <TableHead>UOM</TableHead>
                        <TableHead>Rate (₹/UOM)</TableHead>
                        <TableHead>Allocation</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {hiddenCosts.map((row) => (
                        <TableRow key={row.id}>
                          <TableCell>
                            <Select
                              value={String(row.costTypeId)}
                              onValueChange={(v) => onChangeHiddenRow(row.id, { costTypeId: Number(v) })}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {productionCostTypes.map((c) => (
                                  <SelectItem key={c.id} value={String(c.id)}>
                                    {c.name}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell className="max-w-[120px]">
                            <Input
                              type="number"
                              min={0}
                              step="0.01"
                              value={row.qty}
                              onChange={(e) => onChangeHiddenRow(row.id, { qty: Number(e.target.value) })}
                            />
                          </TableCell>
                          <TableCell>
                            <Select
                              value={row.uomId ? String(row.uomId) : ""}
                              onValueChange={(v) => onChangeHiddenRow(row.id, { uomId: Number(v) })}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Select UOM" />
                              </SelectTrigger>
                              <SelectContent>
                                {uoms.map((u) => (
                                  <SelectItem key={u.id} value={String(u.id)}>
                                    {u.name} ({u.code})
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell className="max-w-[130px]">
                            <Input
                              type="number"
                              min={0}
                              step="0.01"
                              value={row.rate}
                              onChange={(e) => onChangeHiddenRow(row.id, { rate: Number(e.target.value) })}
                            />
                          </TableCell>
                          <TableCell>
                            <Select
                              value={row.allocationBasis}
                              onValueChange={(v) =>
                                onChangeHiddenRow(row.id, { allocationBasis: v as AllocationBasis })
                              }
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="PerBatch">PerBatch</SelectItem>
                                <SelectItem value="PerUnit">PerUnit</SelectItem>
                                <SelectItem value="PerTime">PerTime</SelectItem>
                              </SelectContent>
                            </Select>
                            <div className="text-[10px] text-muted-foreground mt-1">
                              {row.allocationBasis === "PerBatch" && "Fixed per batch"}
                              {row.allocationBasis === "PerUnit" && "Scales with produced quantity"}
                              {row.allocationBasis === "PerTime" && "Scales with Production Time (hours)"}
                            </div>
                          </TableCell>
                          <TableCell className="font-semibold">
                            {money(calcHiddenCostTotal(row, producedQty || 0, productionTimeHours || 0))}
                          </TableCell>
                          <TableCell>
                            <Button variant="ghost" size="sm" onClick={() => removeHiddenRow(row.id)}>
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                      {hiddenCosts.length === 0 && (
                        <TableRow>
                          <TableCell colSpan={7}>
                            <div className="text-center text-muted-foreground py-6">No hidden costs added.</div>
                          </TableCell>
                        </TableRow>
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Totals</CardTitle>
                </CardHeader>
                <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Metric title="Raw Material Cost" value={`₹ ${money(totals.rawMaterials)}`} />
                  <Metric title="Hidden Cost" value={`₹ ${money(totals.hiddenCosts)}`} />
                  <Metric title="Batch Cost" value={`₹ ${money(totals.batch)}`} />
                  <Metric title="Unit Cost" value={`₹ ${money(totals.unitCost)}`} />
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="summary" className="space-y-4">
              <div className="grid gap-4 md:grid-cols-4">
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Total Raw Material Cost</CardTitle>
                  </CardHeader>
                  <CardContent className="text-2xl font-bold">₹ {money(totals.rawMaterials)}</CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Total Hidden Cost</CardTitle>
                  </CardHeader>
                  <CardContent className="text-2xl font-bold">₹ {money(totals.hiddenCosts)}</CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Total Batch Cost</CardTitle>
                  </CardHeader>
                  <CardContent className="text-2xl font-bold">₹ {money(totals.batch)}</CardContent>
                </Card>
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm">Unit Cost</CardTitle>
                  </CardHeader>
                  <CardContent className="text-2xl font-bold">₹ {money(totals.unitCost)}</CardContent>
                </Card>
              </div>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Info className="h-4 w-4" />
                    Variance vs Blueprint Standard Cost
                  </CardTitle>
                  <CardDescription>Compares current batch to standard cost from blueprint</CardDescription>
                </CardHeader>
                <CardContent className="grid gap-4 md:grid-cols-3">
                  <Metric title="Std Unit Cost" value={`₹ ${money(standardCost.unit)}`} />
                  <Metric title="Current Unit Cost" value={`₹ ${money(totals.unitCost)}`} />
                  <Metric
                    title="Variance"
                    value={`₹ ${money(totals.unitCost - standardCost.unit)}`}
                    className={cn(
                      "font-semibold",
                      totals.unitCost - standardCost.unit > 0 ? "text-red-600" : "text-green-600",
                    )}
                  />
                </CardContent>
              </Card>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Label>Status</Label>
                  <Select value={status} onValueChange={(v) => setStatus(v as Status)}>
                    <SelectTrigger className="w-[160px]">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Draft">Draft</SelectItem>
                      <SelectItem value="Submitted">Submitted</SelectItem>
                      <SelectItem value="Approved">Approved</SelectItem>
                    </SelectContent>
                  </Select>
                  <StatusChip status={status} />
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={exportCSV}>
                    <FileDown className="h-4 w-4 mr-2" /> Export CSV
                  </Button>
                  <Button variant="outline" onClick={printPage}>
                    <Printer className="h-4 w-4 mr-2" /> Print
                  </Button>
                  <Button onClick={saveEntry}>
                    <Package className="h-4 w-4 mr-2" /> Save Entry
                  </Button>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <Alert>
            <Clock className="h-4 w-4" />
            <AlertDescription>
              PerTime hidden costs scale using the Production Time (hours) from Batch Details. Adjust the time to see
              totals update.
            </AlertDescription>
          </Alert>
        </div>
      )}

      {/* Add Ad-hoc Material Dialog */}
      <Dialog open={isAddMaterialOpen} onOpenChange={setIsAddMaterialOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Material</DialogTitle>
            <DialogDescription>Add an ad-hoc material not present in the blueprint.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid md:grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>Raw Item</Label>
                <Select
                  value={adhocItemId === "" ? "" : String(adhocItemId)}
                  onValueChange={(v) => {
                    const id = Number(v)
                    setAdhocItemId(id)
                    const defaultUom = getItem(id)?.baseUomId || UOM_CODE_TO_ID.KG
                    setAdhocUomId(defaultUom)
                    setAdhocUnitCost(getLastUnitCost(id, defaultUom))
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Item" />
                  </SelectTrigger>
                  <SelectContent>
                    {items
                      .filter((i) => i.itemType !== "Finished")
                      .map((i) => (
                        <SelectItem key={i.id} value={String(i.id)}>
                          {i.name} ({i.sku})
                        </SelectItem>
                      ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>UOM</Label>
                <Select
                  value={adhocUomId === "" ? "" : String(adhocUomId)}
                  onValueChange={(v) => {
                    const newUom = Number(v)
                    // Recalculate default unit cost for selected UOM
                    if (adhocItemId !== "") {
                      const uc = getLastUnitCost(Number(adhocItemId), newUom)
                      setAdhocUnitCost(uc)
                    }
                    setAdhocUomId(newUom)
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select UOM" />
                  </SelectTrigger>
                  <SelectContent>
                    {uoms.map((u) => (
                      <SelectItem key={u.id} value={String(u.id)}>
                        {u.name} ({u.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="grid gap-2">
                <Label>Qty</Label>
                <Input
                  type="number"
                  min={0}
                  step="0.01"
                  value={adhocQty}
                  onChange={(e) => setAdhocQty(Number(e.target.value))}
                />
              </div>
              <div className="grid gap-2">
                <Label>Unit Cost</Label>
                <Input
                  type="number"
                  min={0}
                  step="0.01"
                  value={adhocUnitCost}
                  onChange={(e) => setAdhocUnitCost(Number(e.target.value))}
                />
              </div>
              <div className="grid gap-2">
                <Label>Total</Label>
                <Input value={money(adhocQty * adhocUnitCost)} disabled />
              </div>
            </div>
            <div className="grid gap-2">
              <Label>Remarks</Label>
              <Textarea value={adhocRemarks} onChange={(e) => setAdhocRemarks(e.target.value)} placeholder="Optional" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsAddMaterialOpen(false)}>
              <X className="h-4 w-4 mr-2" /> Cancel
            </Button>
            <Button onClick={addAdhocMaterial}>
              <Plus className="h-4 w-4 mr-2" /> Add
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

// -------------------------------------------
// Small components
// -------------------------------------------

function Metric({ title, value, className }: { title: string; value: string; className?: string }) {
  return (
    <div className="rounded-md border p-4">
      <div className="text-xs text-muted-foreground">{title}</div>
      <div className={cn("text-xl font-semibold mt-1", className)}>{value}</div>
    </div>
  )
}

function StatusChip({ status }: { status: Status }) {
  const styles: Record<Status, string> = {
    Draft: "bg-yellow-100 text-yellow-800 border-yellow-200",
    Submitted: "bg-blue-100 text-blue-800 border-blue-200",
    Approved: "bg-green-100 text-green-800 border-green-200",
  }
  return (
    <Badge variant="outline" className={styles[status]}>
      {status}
    </Badge>
  )
}
