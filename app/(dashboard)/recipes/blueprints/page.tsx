"use client"

import { useMemo, useState } from "react"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { Separator } from "@/components/ui/separator"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Switch } from "@/components/ui/switch"
import { AsyncCombobox, type AsyncOption } from "@/components/async-combobox"
import { ChefHat, Copy, Edit, Filter, Plus, Power, Search, Trash2, Wand2 } from "lucide-react"
import { cn } from "@/lib/utils"

// Demo master data (replace with real fetch later)
const orgUnits = [
  { id: "ou-1", name: "Main Kitchen" },
  { id: "ou-2", name: "Bakery" },
]

const finishedItems = new Array(50).fill(0).map((_, i) => ({
  id: i + 1,
  name: `Finished Item ${i + 1}`,
  sku: `FI${String(i + 1).padStart(3, "0")}`,
  itemType: "Finished" as const,
}))
finishedItems[0] = { id: 1, name: "Chicken Biryani", sku: "CB001", itemType: "Finished" }
finishedItems[1] = { id: 2, name: "Mutton Curry", sku: "MC001", itemType: "Finished" }
finishedItems[2] = { id: 3, name: "Chocolate Cake", sku: "CC001", itemType: "Finished" }

const rawItems = [
  { id: 11, name: "Basmati Rice", sku: "BR001", baseUOM: "KG" },
  { id: 12, name: "Chicken", sku: "CH001", baseUOM: "KG" },
  { id: 13, name: "Onions", sku: "ON001", baseUOM: "KG" },
  { id: 14, name: "Tomatoes", sku: "TM001", baseUOM: "KG" },
  { id: 15, name: "Garam Masala", sku: "GM001", baseUOM: "GM" },
  { id: 16, name: "Salt", sku: "SL001", baseUOM: "GM" },
  { id: 17, name: "Cooking Oil", sku: "CO001", baseUOM: "LTR" },
  // extra for async demo
  ...new Array(60).fill(0).map((_, i) => ({
    id: 100 + i,
    name: `Raw Item ${i + 1}`,
    sku: `RI${String(i + 1).padStart(3, "0")}`,
    baseUOM: ["KG", "GM", "LTR"][i % 3],
  })),
]

const uoms = [
  { id: 1, code: "KG", name: "Kilogram" },
  { id: 2, code: "GM", name: "Gram" },
  { id: 3, code: "LTR", name: "Liter" },
  { id: 4, code: "ML", name: "Milliliter" },
  { id: 5, code: "PCS", name: "Pieces" },
  { id: 6, code: "MIN", name: "Minutes" },
  { id: 7, code: "HRS", name: "Hours" },
]

type AllocationBasis = "PerBatch" | "PerUnit" | "PerTime"

const productionCostTypes = [
  { id: "ct-1", name: "Gas / Energy", requiresUOM: true },
  { id: "ct-2", name: "Labor - Chef", requiresUOM: true },
  { id: "ct-3", name: "Packing (Fixed)", requiresUOM: false },
  { id: "ct-4", name: "Kitchen Overhead", requiresUOM: false },
  ...new Array(50).fill(0).map((_, i) => ({
    id: `ct-x-${i}`,
    name: `Overhead ${i + 1}`,
    requiresUOM: i % 2 === 0,
  })),
]

type Status = "Active" | "Inactive"

type Ingredient = {
  id: string
  itemId: number
  itemName: string
  quantity: number
  uom: string
  optional: boolean
  remarks?: string
}

type HiddenCost = {
  id: string
  costTypeId: string
  costTypeName: string
  quantity: number
  uom?: string
  rate: number
  total: number
  allocation: AllocationBasis
  remarks?: string
}

type Blueprint = {
  id: string
  itemId: number
  itemName: string
  itemSku: string
  version: string
  status: Status
  remarks?: string
  orgUnitId?: string
  createdBy: string
  createdDate: string
  yieldQuantity: number
  yieldUOM: string
  ingredients: Ingredient[]
  costs: HiddenCost[]
}

function uid(prefix = "id") {
  return `${prefix}-${Math.random().toString(36).slice(2, 9)}`
}

function incrementVersion(ver: string) {
  const m1 = /^v(\d+)$/.exec(ver || "")
  if (m1) return `v${Number.parseInt(m1[1]) + 1}`
  const m2 = /^(\d+)\.(\d+)$/.exec(ver || "")
  if (m2) return `${m2[1]}.${Number.parseInt(m2[2]) + 1}`
  return "v2"
}

const initialBlueprints: Blueprint[] = [
  {
    id: "BP-0001",
    itemId: 1,
    itemName: "Chicken Biryani",
    itemSku: "CB001",
    version: "v1",
    status: "Active",
    remarks: "Baseline recipe",
    orgUnitId: "ou-1",
    createdBy: "Chef Kumar",
    createdDate: "2025-01-20",
    yieldQuantity: 4,
    yieldUOM: "PCS",
    ingredients: [
      { id: uid("ing"), itemId: 11, itemName: "Basmati Rice", quantity: 500, uom: "GM", optional: false },
      { id: uid("ing"), itemId: 12, itemName: "Chicken", quantity: 800, uom: "GM", optional: false },
      { id: uid("ing"), itemId: 13, itemName: "Onions", quantity: 200, uom: "GM", optional: false },
      { id: uid("ing"), itemId: 15, itemName: "Garam Masala", quantity: 10, uom: "GM", optional: true },
    ],
    costs: [
      {
        id: uid("cost"),
        costTypeId: "ct-1",
        costTypeName: "Gas / Energy",
        quantity: 30,
        uom: "MIN",
        rate: 0.8,
        total: 24,
        allocation: "PerBatch",
      },
      {
        id: uid("cost"),
        costTypeId: "ct-3",
        costTypeName: "Packing (Fixed)",
        quantity: 1,
        rate: 20,
        total: 20,
        allocation: "PerUnit",
      },
    ],
  },
  {
    id: "BP-0002",
    itemId: 2,
    itemName: "Mutton Curry",
    itemSku: "MC001",
    version: "v1",
    status: "Active",
    remarks: "Traditional recipe",
    orgUnitId: "ou-1",
    createdBy: "Chef Sharma",
    createdDate: "2025-01-18",
    yieldQuantity: 6,
    yieldUOM: "PCS",
    ingredients: [],
    costs: [],
  },
]

type BlueprintDetailsForm = {
  item: AsyncOption | null
  yieldQuantity: string
  yieldUOM: string
  version: string
  remarks: string
  orgUnitId: string
}

function StatusChip({ status }: { status: Status }) {
  return (
    <Badge
      variant="secondary"
      className={cn(
        "border",
        status === "Active"
          ? "bg-green-50 text-green-700 border-green-200"
          : "bg-amber-50 text-amber-700 border-amber-200",
      )}
    >
      {status}
    </Badge>
  )
}

export default function BlueprintsPage() {
  const [list, setList] = useState<Blueprint[]>(initialBlueprints)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState<"All" | Status>("All")
  const [orgFilter, setOrgFilter] = useState<string>("All")

  // Dialog state
  const [open, setOpen] = useState(false)
  const [activeTab, setActiveTab] = useState<"details" | "materials" | "costs" | "review">("details")
  const [editingId, setEditingId] = useState<string | null>(null)
  const [details, setDetails] = useState<BlueprintDetailsForm>({
    item: null,
    yieldQuantity: "",
    yieldUOM: "",
    version: "v1",
    remarks: "",
    orgUnitId: "",
  })
  const [ingredients, setIngredients] = useState<Ingredient[]>([])
  const [costs, setCosts] = useState<HiddenCost[]>([])
  const [errors, setErrors] = useState<string[]>([])

  // Material modal
  const [matModal, setMatModal] = useState<{
    open: boolean
    editId?: string
    item: AsyncOption | null
    qty: string
    uom: string
    optional: boolean
    remarks: string
    fieldErrors: Record<string, string>
  }>({ open: false, item: null, qty: "", uom: "", optional: false, remarks: "", fieldErrors: {} })

  // Cost modal
  const [costModal, setCostModal] = useState<{
    open: boolean
    editId?: string
    type: AsyncOption | null
    qty: string
    uom?: string
    rate: string
    allocation: AllocationBasis
    remarks: string
    fieldErrors: Record<string, string>
  }>({
    open: false,
    type: null,
    qty: "0",
    uom: undefined,
    rate: "0",
    allocation: "PerBatch",
    remarks: "",
    fieldErrors: {},
  })

  const filteredList = useMemo(() => {
    const q = search.toLowerCase().trim()
    const bySearch = (b: Blueprint) =>
      !q ||
      b.itemName.toLowerCase().includes(q) ||
      b.itemSku.toLowerCase().includes(q) ||
      b.version.toLowerCase().includes(q) ||
      b.id.toLowerCase().includes(q)
    const byStatus = (b: Blueprint) => (statusFilter === "All" ? true : b.status === statusFilter)
    const byOrg = (b: Blueprint) => (orgFilter === "All" ? true : b.orgUnitId === orgFilter)
    return list.filter((b) => bySearch(b) && byStatus(b) && byOrg(b))
  }, [list, search, statusFilter, orgFilter])

  // Async loaders (mocked)
  async function loadFinished(q: string): Promise<AsyncOption[]> {
    await new Promise((r) => setTimeout(r, 200))
    return finishedItems
      .filter((f) => f.name.toLowerCase().includes(q.toLowerCase()) || f.sku.toLowerCase().includes(q.toLowerCase()))
      .slice(0, 50)
      .map((f) => ({ value: String(f.id), label: f.name, hint: `SKU: ${f.sku}` }))
  }
  async function loadRaw(q: string): Promise<AsyncOption[]> {
    await new Promise((r) => setTimeout(r, 200))
    return rawItems
      .filter((r) => r.name.toLowerCase().includes(q.toLowerCase()) || r.sku.toLowerCase().includes(q.toLowerCase()))
      .slice(0, 50)
      .map((r) => ({ value: String(r.id), label: r.name, hint: `SKU: ${r.sku}` }))
  }
  async function loadCostTypes(q: string): Promise<AsyncOption[]> {
    await new Promise((r) => setTimeout(r, 200))
    return productionCostTypes
      .filter((t) => t.name.toLowerCase().includes(q.toLowerCase()))
      .slice(0, 50)
      .map((t) => ({ value: t.id, label: t.name }))
  }

  function openCreate() {
    setEditingId(null)
    setDetails({ item: null, yieldQuantity: "", yieldUOM: "", version: "v1", remarks: "", orgUnitId: "" })
    setIngredients([])
    setCosts([])
    setErrors([])
    setActiveTab("details")
    setOpen(true)
  }

  function openEdit(bp: Blueprint) {
    setEditingId(bp.id)
    const fi: AsyncOption = { value: String(bp.itemId), label: `${bp.itemName}`, hint: `SKU: ${bp.itemSku}` }
    setDetails({
      item: fi,
      yieldQuantity: String(bp.yieldQuantity),
      yieldUOM: bp.yieldUOM,
      version: bp.version,
      remarks: bp.remarks || "",
      orgUnitId: bp.orgUnitId || "",
    })
    setIngredients(bp.ingredients.map((x) => ({ ...x })))
    setCosts(bp.costs.map((x) => ({ ...x })))
    setErrors([])
    setActiveTab("details")
    setOpen(true)
  }

  function toggleStatus(bp: Blueprint) {
    setList((prev) =>
      prev.map((x) => (x.id === bp.id ? { ...x, status: x.status === "Active" ? "Inactive" : "Active" } : x)),
    )
  }

  function cloneToNewVersion(bp: Blueprint) {
    const nextVersion = incrementVersion(bp.version)
    const hasSame = list.some((x) => x.itemId === bp.itemId && x.version === nextVersion)
    const finalVersion = hasSame ? `${nextVersion}-copy` : nextVersion
    const newId = `BP-${(Math.max(0, ...list.map((x) => Number.parseInt(x.id.split("-")[1] || "0"))) + 1).toString().padStart(4, "0")}`
    const cloned: Blueprint = {
      ...bp,
      id: newId,
      version: finalVersion,
      status: "Inactive",
      createdBy: "System",
      createdDate: new Date().toISOString().slice(0, 10),
      ingredients: bp.ingredients.map((i) => ({ ...i, id: uid("ing") })),
      costs: bp.costs.map((c) => ({ ...c, id: uid("cost") })),
    }
    setList((prev) => [cloned, ...prev])
  }

  // Validations
  function validateDetails(): string[] {
    const errs: string[] = []
    if (!details.item) errs.push("Finished Item is required and must be of type 'Finished'.")
    const yq = Number(details.yieldQuantity)
    if (!yq || yq <= 0) errs.push("Yield Quantity must be greater than 0.")
    if (!details.yieldUOM) errs.push("Yield UOM is required.")
    if (!details.orgUnitId) errs.push("Organization Unit is required.")
    // unique version per item (client-side)
    const itemId = Number(details.item?.value || 0)
    const exists = list.some(
      (b) =>
        b.itemId === itemId &&
        b.version.trim().toLowerCase() === details.version.trim().toLowerCase() &&
        b.id !== editingId,
    )
    if (exists) errs.push("Version must be unique for this finished item.")
    return errs
  }
  function validateMaterials(): string[] {
    const errs: string[] = []
    const seen = new Set<number>()
    for (const ing of ingredients) {
      if (seen.has(ing.itemId)) errs.push(`Duplicate raw item: ${ing.itemName}`)
      seen.add(ing.itemId)
      if (!(ing.quantity > 0)) errs.push(`Quantity must be greater than 0 for ${ing.itemName}`)
      if (!ing.uom) errs.push(`UOM is required for ${ing.itemName}`)
    }
    return errs
  }
  function validateCosts(): string[] {
    const errs: string[] = []
    const seen = new Set<string>()
    for (const c of costs) {
      if (seen.has(c.costTypeId)) errs.push(`Duplicate cost type: ${c.costTypeName}`)
      seen.add(c.costTypeId)
      if (!(c.quantity >= 0)) errs.push(`Cost quantity cannot be negative for ${c.costTypeName}`)
      if (!(c.rate >= 0)) errs.push(`Cost rate cannot be negative for ${c.costTypeName}`)
      const ct = productionCostTypes.find((t) => t.id === c.costTypeId)
      if (ct?.requiresUOM && !c.uom) errs.push(`UOM is required for ${c.costTypeName}`)
    }
    return errs
  }

  function recomputeCostTotal(cost: HiddenCost): HiddenCost {
    return { ...cost, total: Number(((cost.quantity || 0) * (cost.rate || 0)).toFixed(2)) }
  }

  function autoFillFromPreviousVersion() {
    const itemId = Number(details.item?.value || 0)
    if (!itemId) return
    const candidates = list
      .filter((b) => b.itemId === itemId)
      .sort((a, b) => new Date(b.createdDate).getTime() - new Date(a.createdDate).getTime())
    if (candidates.length === 0) return
    const prev = candidates[0]
    setIngredients(prev.ingredients.map((i) => ({ ...i, id: uid("ing") })))
    setCosts(prev.costs.map((c) => ({ ...recomputeCostTotal({ ...c, id: uid("cost") }) })))
  }

  function handleSave() {
    const errs = [...validateDetails(), ...validateMaterials(), ...validateCosts()]
    setErrors(errs)
    if (errs.length) {
      setActiveTab("details")
      return
    }
    const itemId = Number(details.item!.value)
    const itemRef = finishedItems.find((x) => x.id === itemId)!
    const bp: Blueprint = {
      id:
        editingId ??
        `BP-${(Math.max(0, ...list.map((x) => Number.parseInt(x.id.split("-")[1] || "0"))) + 1).toString().padStart(4, "0")}`,
      itemId,
      itemName: itemRef.name,
      itemSku: itemRef.sku,
      version: details.version.trim(),
      status: editingId ? list.find((x) => x.id === editingId)?.status || "Active" : "Active",
      remarks: details.remarks,
      orgUnitId: details.orgUnitId,
      createdBy: editingId ? list.find((x) => x.id === editingId)!.createdBy : "You",
      createdDate: editingId
        ? list.find((x) => x.id === editingId)!.createdDate
        : new Date().toISOString().slice(0, 10),
      yieldQuantity: Number(details.yieldQuantity),
      yieldUOM: details.yieldUOM,
      ingredients: ingredients.map((i) => ({ ...i })),
      costs: costs.map((c) => recomputeCostTotal(c)),
    }
    if (editingId) {
      setList((prev) => prev.map((x) => (x.id === editingId ? bp : x)))
    } else {
      setList((prev) => [bp, ...prev])
    }
    setOpen(false)
  }

  const totalHiddenCosts = costs.reduce((acc, c) => acc + (c.total || 0), 0)

  // Inline validation helpers
  function isQtyInvalid(q: number) {
    return !(q > 0)
  }

  return (
    <div className="flex-1 space-y-4 p-4 md:p-8 pt-6">
      <div className="flex items-center gap-4">
        <SidebarTrigger />
        <Separator orientation="vertical" className="h-6" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Recipe Blueprints</h1>
          <p className="text-muted-foreground">
            Figma-ready UI with async search, modals, inline validation, and auto-calculation
          </p>
        </div>
      </div>

      {/* List + Filters */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-3">
            <div>
              <CardTitle>Blueprints</CardTitle>
              <CardDescription>Search, filter, create, edit, clone, and change status</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setSearch("")
                  setStatusFilter("All")
                  setOrgFilter("All")
                }}
              >
                <Filter className="mr-2 h-4 w-4" /> Clear Filters
              </Button>
              <Button onClick={openCreate}>
                <Plus className="mr-2 h-4 w-4" /> Create Blueprint
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor="search">Search</Label>
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Search by item name, SKU, version, or BP ID"
                  className="pl-8"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label>Status</Label>
              <Select value={statusFilter} onValueChange={(v: "All" | Status) => setStatusFilter(v)}>
                <SelectTrigger>
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All</SelectItem>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="Inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-1.5">
              <Label>Organization Unit</Label>
              <Select value={orgFilter} onValueChange={setOrgFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="All" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="All">All</SelectItem>
                  {orgUnits.map((ou) => (
                    <SelectItem key={ou.id} value={ou.id}>
                      {ou.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Blueprint ID</TableHead>
                  <TableHead>Finished Item</TableHead>
                  <TableHead>Yield</TableHead>
                  <TableHead>Version</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Org Unit</TableHead>
                  <TableHead>Created</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredList.map((bp) => (
                  <TableRow key={bp.id}>
                    <TableCell className="font-medium">{bp.id}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <ChefHat className="h-4 w-4" />
                        <div>
                          <div className="font-medium">{bp.itemName}</div>
                          <div className="text-xs text-muted-foreground">SKU: {bp.itemSku}</div>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {bp.yieldQuantity} {bp.yieldUOM}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{bp.version}</Badge>
                    </TableCell>
                    <TableCell>
                      <StatusChip status={bp.status} />
                    </TableCell>
                    <TableCell>{orgUnits.find((o) => o.id === bp.orgUnitId)?.name || "-"}</TableCell>
                    <TableCell>
                      <div className="text-sm">{new Date(bp.createdDate).toLocaleDateString()}</div>
                      <div className="text-xs text-muted-foreground">By {bp.createdBy}</div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button size="sm" variant="ghost" onClick={() => openEdit(bp)} title="Edit">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => cloneToNewVersion(bp)}
                          title="Clone to new version"
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => toggleStatus(bp)} title="Toggle status">
                          <Power
                            className={cn("h-4 w-4", bp.status === "Active" ? "text-amber-600" : "text-green-600")}
                          />
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          title="Delete"
                          onClick={() => setList((prev) => prev.filter((x) => x.id !== bp.id))}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredList.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                      No blueprints found. Adjust filters or create a new one.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Create / Edit Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit Blueprint" : "Create Blueprint"}</DialogTitle>
            <DialogDescription>Enter details, add materials and hidden costs, then review and save.</DialogDescription>
          </DialogHeader>

          {errors.length > 0 && (
            <div className="rounded-md border border-amber-300 bg-amber-50 text-amber-900 p-3 text-sm">
              <div className="font-medium mb-1">Please fix the following:</div>
              <ul className="list-disc pl-5 space-y-1">
                {errors.map((e, idx) => (
                  <li key={idx}>{e}</li>
                ))}
              </ul>
            </div>
          )}

          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as any)} className="mt-2">
            <TabsList className="grid grid-cols-4 w-full">
              <TabsTrigger value="details">Details</TabsTrigger>
              <TabsTrigger value="materials">Raw Materials</TabsTrigger>
              <TabsTrigger value="costs">Hidden Costs</TabsTrigger>
              <TabsTrigger value="review">Summary</TabsTrigger>
            </TabsList>

            {/* Details */}
            <TabsContent value="details" className="space-y-4 pt-4">
              <div className="grid gap-4 md:grid-cols-2">
                <div className="grid gap-2">
                  <Label>Finished Item</Label>
                  <AsyncCombobox
                    value={details.item}
                    onChange={(opt) => setDetails((d) => ({ ...d, item: opt }))}
                    loader={loadFinished}
                    placeholder="Search finished items..."
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Organization Unit</Label>
                  <Select value={details.orgUnitId} onValueChange={(v) => setDetails((d) => ({ ...d, orgUnitId: v }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select org unit" />
                    </SelectTrigger>
                    <SelectContent>
                      {orgUnits.map((ou) => (
                        <SelectItem key={ou.id} value={ou.id}>
                          {ou.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                <div className="grid gap-2">
                  <Label>Yield Quantity</Label>
                  <Input
                    type="number"
                    min={0}
                    value={details.yieldQuantity}
                    onChange={(e) => setDetails((d) => ({ ...d, yieldQuantity: e.target.value }))}
                    placeholder="e.g., 4"
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Yield UOM</Label>
                  <Select value={details.yieldUOM} onValueChange={(v) => setDetails((d) => ({ ...d, yieldUOM: v }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select UOM" />
                    </SelectTrigger>
                    <SelectContent>
                      {uoms.map((u) => (
                        <SelectItem key={u.id} value={u.code}>
                          {u.name} ({u.code})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-2">
                  <Label>Version</Label>
                  <Input
                    value={details.version}
                    onChange={(e) => setDetails((d) => ({ ...d, version: e.target.value }))}
                    placeholder="Default v1; must be unique for item"
                  />
                </div>
              </div>

              <div className="grid gap-2">
                <Label>Remarks</Label>
                <Textarea
                  value={details.remarks}
                  onChange={(e) => setDetails((d) => ({ ...d, remarks: e.target.value }))}
                  placeholder="Optional notes..."
                />
              </div>

              <div className="flex items-center justify-between">
                <Button
                  type="button"
                  variant="secondary"
                  onClick={autoFillFromPreviousVersion}
                  disabled={!details.item}
                >
                  <Wand2 className="h-4 w-4 mr-2" />
                  Auto-fill from previous version
                </Button>
                <Button variant="outline" onClick={() => setActiveTab("materials")}>
                  Next: Raw Materials
                </Button>
              </div>
            </TabsContent>

            {/* Raw Materials */}
            <TabsContent value="materials" className="space-y-4 pt-4">
              <div className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground">
                  Add items via modal. Inline edit qty/UOM with validation.
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setMatModal({
                      open: true,
                      item: null,
                      qty: "",
                      uom: "",
                      optional: false,
                      remarks: "",
                      fieldErrors: {},
                    })
                  }
                >
                  <Plus className="h-4 w-4 mr-2" /> Add Material
                </Button>
              </div>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Raw Item</TableHead>
                      <TableHead className="w-[160px]">Required Qty</TableHead>
                      <TableHead className="w-[140px]">UOM</TableHead>
                      <TableHead className="w-[110px]">Optional</TableHead>
                      <TableHead>Remarks</TableHead>
                      <TableHead className="w-[120px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {ingredients.map((ing) => (
                      <TableRow key={ing.id} className="align-middle">
                        <TableCell>
                          <div className="font-medium">{ing.itemName}</div>
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            min={0}
                            value={String(ing.quantity)}
                            onChange={(e) =>
                              setIngredients((prev) =>
                                prev.map((x) => (x.id === ing.id ? { ...x, quantity: Number(e.target.value) } : x)),
                              )
                            }
                            className={cn(
                              isQtyInvalid(ing.quantity) ? "border-red-300 focus-visible:ring-red-400" : "",
                            )}
                          />
                          {isQtyInvalid(ing.quantity) ? (
                            <div className="text-xs text-red-600 mt-1">Qty must be greater than 0</div>
                          ) : null}
                        </TableCell>
                        <TableCell>
                          <Select
                            value={ing.uom}
                            onValueChange={(v) =>
                              setIngredients((prev) => prev.map((x) => (x.id === ing.id ? { ...x, uom: v } : x)))
                            }
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="UOM" />
                            </SelectTrigger>
                            <SelectContent>
                              {uoms.map((u) => (
                                <SelectItem key={u.id} value={u.code}>
                                  {u.code}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={ing.optional}
                              onCheckedChange={(val) =>
                                setIngredients((prev) =>
                                  prev.map((x) => (x.id === ing.id ? { ...x, optional: !!val } : x)),
                                )
                              }
                            />
                            <span className="text-xs text-muted-foreground">
                              {ing.optional ? "Optional" : "Required"}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Input
                            value={ing.remarks || ""}
                            onChange={(e) =>
                              setIngredients((prev) =>
                                prev.map((x) => (x.id === ing.id ? { ...x, remarks: e.target.value } : x)),
                              )
                            }
                            placeholder="Optional"
                          />
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() =>
                                setMatModal({
                                  open: true,
                                  editId: ing.id,
                                  item: { value: String(ing.itemId), label: ing.itemName },
                                  qty: String(ing.quantity),
                                  uom: ing.uom,
                                  optional: ing.optional,
                                  remarks: ing.remarks || "",
                                  fieldErrors: {},
                                })
                              }
                              title="Edit"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setIngredients((prev) => prev.filter((x) => x.id !== ing.id))}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                    {ingredients.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                          No materials added yet.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>

              <div className="flex items-center justify-between">
                <Button variant="outline" onClick={() => setActiveTab("details")}>
                  Back: Details
                </Button>
                <Button variant="outline" onClick={() => setActiveTab("costs")}>
                  Next: Hidden Costs
                </Button>
              </div>
            </TabsContent>

            {/* Hidden Costs */}
            <TabsContent value="costs" className="space-y-4 pt-4">
              <div className="flex items-center justify-between">
                <div className="text-sm text-muted-foreground">Totals auto-update as you type.</div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setCostModal({
                      open: true,
                      type: null,
                      qty: "0",
                      uom: undefined,
                      rate: "0",
                      allocation: "PerBatch",
                      remarks: "",
                      fieldErrors: {},
                    })
                  }
                >
                  <Plus className="h-4 w-4 mr-2" /> Add Cost
                </Button>
              </div>
              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Cost Type</TableHead>
                      <TableHead className="w-[120px]">Qty</TableHead>
                      <TableHead className="w-[120px]">UOM</TableHead>
                      <TableHead className="w-[140px]">Rate</TableHead>
                      <TableHead className="w-[140px]">Total</TableHead>
                      <TableHead className="w-[160px]">Allocation</TableHead>
                      <TableHead>Remarks</TableHead>
                      <TableHead className="w-[120px]">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {costs.map((c) => {
                      const requires = productionCostTypes.find((t) => t.id === c.costTypeId)?.requiresUOM
                      return (
                        <TableRow key={c.id}>
                          <TableCell className="font-medium">{c.costTypeName}</TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              min={0}
                              value={String(c.quantity)}
                              onChange={(e) =>
                                setCosts((prev) =>
                                  prev.map((x) =>
                                    x.id === c.id ? recomputeCostTotal({ ...x, quantity: Number(e.target.value) }) : x,
                                  ),
                                )
                              }
                            />
                          </TableCell>
                          <TableCell>
                            <Select
                              value={c.uom || ""}
                              onValueChange={(v) =>
                                setCosts((prev) => prev.map((x) => (x.id === c.id ? { ...x, uom: v } : x)))
                              }
                              disabled={!requires}
                            >
                              <SelectTrigger>
                                <SelectValue placeholder={requires ? "UOM" : "Fixed"} />
                              </SelectTrigger>
                              <SelectContent>
                                {uoms.map((u) => (
                                  <SelectItem key={u.id} value={u.code}>
                                    {u.code}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell>
                            <Input
                              type="number"
                              min={0}
                              value={String(c.rate)}
                              onChange={(e) =>
                                setCosts((prev) =>
                                  prev.map((x) =>
                                    x.id === c.id ? recomputeCostTotal({ ...x, rate: Number(e.target.value) }) : x,
                                  ),
                                )
                              }
                            />
                          </TableCell>
                          <TableCell className="font-medium">{c.total.toFixed(2)}</TableCell>
                          <TableCell>
                            <Select
                              value={c.allocation}
                              onValueChange={(v: AllocationBasis) =>
                                setCosts((prev) => prev.map((x) => (x.id === c.id ? { ...x, allocation: v } : x)))
                              }
                            >
                              <SelectTrigger>
                                <SelectValue placeholder="Allocation" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="PerBatch">PerBatch</SelectItem>
                                <SelectItem value="PerUnit">PerUnit</SelectItem>
                                <SelectItem value="PerTime">PerTime</SelectItem>
                              </SelectContent>
                            </Select>
                          </TableCell>
                          <TableCell>
                            <Input
                              value={c.remarks || ""}
                              onChange={(e) =>
                                setCosts((prev) =>
                                  prev.map((x) => (x.id === c.id ? { ...x, remarks: e.target.value } : x)),
                                )
                              }
                              placeholder="Optional"
                            />
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() =>
                                  setCostModal({
                                    open: true,
                                    editId: c.id,
                                    type: { value: c.costTypeId, label: c.costTypeName },
                                    qty: String(c.quantity),
                                    uom: c.uom,
                                    rate: String(c.rate),
                                    allocation: c.allocation,
                                    remarks: c.remarks || "",
                                    fieldErrors: {},
                                  })
                                }
                                title="Edit"
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setCosts((prev) => prev.filter((x) => x.id !== c.id))}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </TableCell>
                        </TableRow>
                      )
                    })}
                    {costs.length === 0 && (
                      <TableRow>
                        <TableCell colSpan={8} className="text-center text-muted-foreground py-8">
                          No hidden costs added yet.
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </div>

              <div className="flex items-center justify-between">
                <div className="text-sm font-medium">Total Hidden Costs: {totalHiddenCosts.toFixed(2)}</div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setActiveTab("materials")}>
                    Back: Raw Materials
                  </Button>
                  <Button variant="outline" onClick={() => setActiveTab("review")}>
                    Next: Summary
                  </Button>
                </div>
              </div>
            </TabsContent>

            {/* Summary */}
            <TabsContent value="review" className="space-y-4 pt-4">
              <Card>
                <CardHeader>
                  <CardTitle>Summary</CardTitle>
                  <CardDescription>Review all data before saving</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <div className="text-sm text-muted-foreground">Finished Item</div>
                      <div className="font-medium">
                        {details.item?.label || "-"}{" "}
                        <span className="text-xs text-muted-foreground">
                          {details.item?.hint ? `(${details.item?.hint})` : ""}
                        </span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-sm text-muted-foreground">Version</div>
                      <div className="font-medium">{details.version}</div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-sm text-muted-foreground">Yield</div>
                      <div className="font-medium">
                        {details.yieldQuantity} {details.yieldUOM}
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="text-sm text-muted-foreground">Organization Unit</div>
                      <div className="font-medium">{orgUnits.find((o) => o.id === details.orgUnitId)?.name || "-"}</div>
                    </div>
                    <div className="space-y-1 md:col-span-2">
                      <div className="text-sm text-muted-foreground">Remarks</div>
                      <div className="font-medium">{details.remarks || "-"}</div>
                    </div>
                  </div>

                  <Separator />

                  <div>
                    <div className="font-medium mb-2">Raw Materials ({ingredients.length})</div>
                    <div className="rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Item</TableHead>
                            <TableHead>Qty</TableHead>
                            <TableHead>UOM</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>Remarks</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {ingredients.map((i, idx) => (
                            <TableRow key={i.id}>
                              <TableCell>
                                {idx + 1}. {i.itemName}
                              </TableCell>
                              <TableCell>{i.quantity}</TableCell>
                              <TableCell>{i.uom}</TableCell>
                              <TableCell>
                                {i.optional ? (
                                  <Badge variant="outline">Optional</Badge>
                                ) : (
                                  <Badge variant="secondary">Required</Badge>
                                )}
                              </TableCell>
                              <TableCell>{i.remarks || "-"}</TableCell>
                            </TableRow>
                          ))}
                          {ingredients.length === 0 && (
                            <TableRow>
                              <TableCell colSpan={5} className="text-center text-muted-foreground py-6">
                                No materials
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </div>
                  </div>

                  <div>
                    <div className="font-medium mb-2">Hidden Costs ({costs.length})</div>
                    <div className="rounded-md border">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Cost Type</TableHead>
                            <TableHead>Qty</TableHead>
                            <TableHead>UOM</TableHead>
                            <TableHead>Rate</TableHead>
                            <TableHead>Total</TableHead>
                            <TableHead>Allocation</TableHead>
                            <TableHead>Remarks</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {costs.map((c) => (
                            <TableRow key={c.id}>
                              <TableCell>{c.costTypeName}</TableCell>
                              <TableCell>{c.quantity}</TableCell>
                              <TableCell>{c.uom || "-"}</TableCell>
                              <TableCell>{c.rate}</TableCell>
                              <TableCell className="font-medium">{c.total.toFixed(2)}</TableCell>
                              <TableCell>{c.allocation}</TableCell>
                              <TableCell>{c.remarks || "-"}</TableCell>
                            </TableRow>
                          ))}
                          {costs.length === 0 && (
                            <TableRow>
                              <TableCell colSpan={7} className="text-center text-muted-foreground py-6">
                                No hidden costs
                              </TableCell>
                            </TableRow>
                          )}
                        </TableBody>
                      </Table>
                    </div>
                    <div className="text-right mt-2 text-sm font-medium">
                      Total Hidden Costs: {totalHiddenCosts.toFixed(2)}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          <DialogFooter className="flex items-center justify-between gap-2">
            <div className="text-xs text-muted-foreground">
              Inline edits validate instantly. Use modals for add/edit rows.
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button onClick={handleSave}>Save Blueprint</Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Material Modal */}
      <Dialog open={matModal.open} onOpenChange={(v) => setMatModal((s) => ({ ...s, open: v }))}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{matModal.editId ? "Edit Material" : "Add Material"}</DialogTitle>
            <DialogDescription>Select a raw item and enter requirements.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label>Raw Item</Label>
              <AsyncCombobox
                value={matModal.item}
                onChange={(opt) => {
                  const defUom = rawItems.find((r) => String(r.id) === opt?.value)?.baseUOM || ""
                  setMatModal((s) => ({ ...s, item: opt, uom: s.uom || defUom }))
                }}
                loader={loadRaw}
                placeholder="Search raw items..."
              />
              {matModal.fieldErrors["item"] ? (
                <p className="text-xs text-red-600">{matModal.fieldErrors["item"]}</p>
              ) : null}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-2">
                <Label>Required Qty</Label>
                <Input
                  type="number"
                  min={0}
                  value={matModal.qty}
                  onChange={(e) => setMatModal((s) => ({ ...s, qty: e.target.value }))}
                />
                {matModal.fieldErrors["qty"] ? (
                  <p className="text-xs text-red-600">{matModal.fieldErrors["qty"]}</p>
                ) : null}
              </div>
              <div className="grid gap-2">
                <Label>UOM</Label>
                <Select value={matModal.uom} onValueChange={(v) => setMatModal((s) => ({ ...s, uom: v }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select UOM" />
                  </SelectTrigger>
                  <SelectContent>
                    {uoms.map((u) => (
                      <SelectItem key={u.id} value={u.code}>
                        {u.name} ({u.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {matModal.fieldErrors["uom"] ? (
                  <p className="text-xs text-red-600">{matModal.fieldErrors["uom"]}</p>
                ) : null}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Switch
                checked={matModal.optional}
                onCheckedChange={(v) => setMatModal((s) => ({ ...s, optional: !!v }))}
              />
              <Label className="text-sm">Optional</Label>
            </div>
            <div className="grid gap-2">
              <Label>Remarks</Label>
              <Input
                value={matModal.remarks}
                onChange={(e) => setMatModal((s) => ({ ...s, remarks: e.target.value }))}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setMatModal((s) => ({ ...s, open: false }))}>
              Close
            </Button>
            <Button
              onClick={() => {
                const fieldErrors: Record<string, string> = {}
                if (!matModal.item) fieldErrors["item"] = "Raw item is required."
                const qty = Number(matModal.qty)
                if (!(qty > 0)) fieldErrors["qty"] = "Qty must be greater than 0."
                if (!matModal.uom) fieldErrors["uom"] = "UOM is required."
                // duplicate check
                const dup = ingredients.find(
                  (i) => i.itemId === Number(matModal.item?.value) && (!matModal.editId || i.id !== matModal.editId),
                )
                if (dup) fieldErrors["item"] = "This raw item already exists."
                if (Object.keys(fieldErrors).length) {
                  setMatModal((s) => ({ ...s, fieldErrors }))
                  return
                }
                if (matModal.editId) {
                  setIngredients((prev) =>
                    prev.map((x) =>
                      x.id === matModal.editId
                        ? {
                            ...x,
                            itemId: Number(matModal.item!.value),
                            itemName: matModal.item!.label,
                            quantity: Number(matModal.qty),
                            uom: matModal.uom,
                            optional: matModal.optional,
                            remarks: matModal.remarks,
                          }
                        : x,
                    ),
                  )
                } else {
                  setIngredients((prev) => [
                    ...prev,
                    {
                      id: uid("ing"),
                      itemId: Number(matModal.item!.value),
                      itemName: matModal.item!.label,
                      quantity: Number(matModal.qty),
                      uom: matModal.uom,
                      optional: matModal.optional,
                      remarks: matModal.remarks,
                    },
                  ])
                }
                setMatModal({
                  open: false,
                  item: null,
                  qty: "",
                  uom: "",
                  optional: false,
                  remarks: "",
                  fieldErrors: {},
                })
              }}
            >
              {matModal.editId ? "Update" : "Add"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Cost Modal */}
      <Dialog open={costModal.open} onOpenChange={(v) => setCostModal((s) => ({ ...s, open: v }))}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{costModal.editId ? "Edit Hidden Cost" : "Add Hidden Cost"}</DialogTitle>
            <DialogDescription>Choose a cost type and enter values. Totals update automatically.</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            <div className="grid gap-2">
              <Label>Cost Type</Label>
              <AsyncCombobox
                value={costModal.type}
                onChange={(opt) => {
                  // Default UOM if required
                  const req = productionCostTypes.find((t) => t.id === opt?.value)?.requiresUOM
                  setCostModal((s) => ({ ...s, type: opt, uom: req ? s.uom || uoms[0]?.code : undefined }))
                }}
                loader={loadCostTypes}
                placeholder="Search cost types..."
              />
              {costModal.fieldErrors["type"] ? (
                <p className="text-xs text-red-600">{costModal.fieldErrors["type"]}</p>
              ) : null}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-2">
                <Label>Quantity</Label>
                <Input
                  type="number"
                  min={0}
                  value={costModal.qty}
                  onChange={(e) => setCostModal((s) => ({ ...s, qty: e.target.value }))}
                />
                {costModal.fieldErrors["qty"] ? (
                  <p className="text-xs text-red-600">{costModal.fieldErrors["qty"]}</p>
                ) : null}
              </div>
              <div className="grid gap-2">
                <Label>Rate</Label>
                <Input
                  type="number"
                  min={0}
                  value={costModal.rate}
                  onChange={(e) => setCostModal((s) => ({ ...s, rate: e.target.value }))}
                />
                {costModal.fieldErrors["rate"] ? (
                  <p className="text-xs text-red-600">{costModal.fieldErrors["rate"]}</p>
                ) : null}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-2">
                <Label>UOM</Label>
                <Select
                  disabled={!productionCostTypes.find((t) => t.id === costModal.type?.value)?.requiresUOM}
                  value={costModal.uom || ""}
                  onValueChange={(v) => setCostModal((s) => ({ ...s, uom: v }))}
                >
                  <SelectTrigger>
                    <SelectValue
                      placeholder={
                        productionCostTypes.find((t) => t.id === costModal.type?.value)?.requiresUOM
                          ? "Select UOM"
                          : "Fixed"
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {uoms.map((u) => (
                      <SelectItem key={u.id} value={u.code}>
                        {u.name} ({u.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {costModal.fieldErrors["uom"] ? (
                  <p className="text-xs text-red-600">{costModal.fieldErrors["uom"]}</p>
                ) : null}
              </div>
              <div className="grid gap-2">
                <Label>Allocation</Label>
                <Select
                  value={costModal.allocation}
                  onValueChange={(v: AllocationBasis) => setCostModal((s) => ({ ...s, allocation: v }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Allocation" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="PerBatch">PerBatch</SelectItem>
                    <SelectItem value="PerUnit">PerUnit</SelectItem>
                    <SelectItem value="PerTime">PerTime</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-2">
              <Label>Remarks</Label>
              <Input
                value={costModal.remarks}
                onChange={(e) => setCostModal((s) => ({ ...s, remarks: e.target.value }))}
              />
            </div>
            <div className="text-right text-sm">
              Total:{" "}
              <span className="font-medium">
                {Number((Number(costModal.qty || "0") * Number(costModal.rate || "0")).toFixed(2)).toFixed(2)}
              </span>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCostModal((s) => ({ ...s, open: false }))}>
              Close
            </Button>
            <Button
              onClick={() => {
                const fieldErrors: Record<string, string> = {}
                if (!costModal.type) fieldErrors["type"] = "Cost type is required."
                const qty = Number(costModal.qty)
                const rate = Number(costModal.rate)
                if (!(qty >= 0)) fieldErrors["qty"] = "Qty cannot be negative."
                if (!(rate >= 0)) fieldErrors["rate"] = "Rate cannot be negative."
                const requires = productionCostTypes.find((t) => t.id === costModal.type?.value)?.requiresUOM
                if (requires && !costModal.uom) fieldErrors["uom"] = "UOM is required for this cost type."
                const dup = costs.find(
                  (c) => c.costTypeId === costModal.type?.value && (!costModal.editId || c.id !== costModal.editId),
                )
                if (dup) fieldErrors["type"] = "This cost type already exists."
                if (Object.keys(fieldErrors).length) {
                  setCostModal((s) => ({ ...s, fieldErrors }))
                  return
                }
                const payload: HiddenCost = {
                  id: costModal.editId || uid("cost"),
                  costTypeId: costModal.type!.value,
                  costTypeName: costModal.type!.label,
                  quantity: Number(costModal.qty),
                  uom: requires ? costModal.uom : undefined,
                  rate: Number(costModal.rate),
                  total: Number((Number(costModal.qty) * Number(costModal.rate)).toFixed(2)),
                  allocation: costModal.allocation,
                  remarks: costModal.remarks,
                }
                if (costModal.editId) {
                  setCosts((prev) => prev.map((x) => (x.id === costModal.editId ? payload : x)))
                } else {
                  setCosts((prev) => [...prev, payload])
                }
                setCostModal({
                  open: false,
                  type: null,
                  qty: "0",
                  uom: undefined,
                  rate: "0",
                  allocation: "PerBatch",
                  remarks: "",
                  fieldErrors: {},
                })
              }}
            >
              {costModal.editId ? "Update" : "Add"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
