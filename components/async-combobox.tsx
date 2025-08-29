"use client"

import * as React from "react"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Button } from "@/components/ui/button"
import { Check, ChevronDown, Loader2, Search } from "lucide-react"
import { cn } from "@/lib/utils"

export type AsyncOption = {
  value: string
  label: string
  hint?: string
}

export type AsyncComboboxProps = {
  value: AsyncOption | null
  onChange: (opt: AsyncOption | null) => void
  loader: (query: string) => Promise<AsyncOption[]>
  placeholder?: string
  emptyMessage?: string
  className?: string
  disabled?: boolean
}

export function AsyncCombobox({
  value,
  onChange,
  loader,
  placeholder = "Select...",
  emptyMessage = "No results found",
  className,
  disabled,
}: AsyncComboboxProps) {
  const [open, setOpen] = React.useState(false)
  const [query, setQuery] = React.useState("")
  const [options, setOptions] = React.useState<AsyncOption[]>([])
  const [loading, setLoading] = React.useState(false)
  const abortRef = React.useRef<AbortController | null>(null)
  const debouncedRef = React.useRef<number | null>(null)

  async function load(q: string) {
    if (abortRef.current) {
      abortRef.current.abort()
      abortRef.current = null
    }
    const ac = new AbortController()
    abortRef.current = ac
    try {
      setLoading(true)
      const res = await loader(q)
      if (!ac.signal.aborted) {
        setOptions(res)
      }
    } finally {
      if (!ac.signal.aborted) setLoading(false)
    }
  }

  React.useEffect(() => {
    // initial load
    if (open) load(query)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open])

  React.useEffect(() => {
    if (!open) return
    if (debouncedRef.current) window.clearTimeout(debouncedRef.current)
    debouncedRef.current = window.setTimeout(() => {
      load(query)
    }, 250)
    return () => {
      if (debouncedRef.current) window.clearTimeout(debouncedRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query, open])

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn("w-full justify-between", className)}
          disabled={disabled}
        >
          <span className="truncate">{value ? value.label : placeholder}</span>
          <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-(--radix-popover-trigger-width) p-0" align="start">
        <Command shouldFilter={false}>
          <div className="relative">
            <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
            <CommandInput placeholder="Search..." value={query} onValueChange={setQuery} className="pl-8" autoFocus />
          </div>
          <CommandList>
            {loading ? (
              <div className="flex items-center gap-2 p-3 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading...
              </div>
            ) : options.length === 0 ? (
              <CommandEmpty>{emptyMessage}</CommandEmpty>
            ) : (
              <CommandGroup>
                {options.map((opt) => (
                  <CommandItem
                    key={opt.value}
                    value={opt.value}
                    onSelect={() => {
                      onChange(opt)
                      setOpen(false)
                    }}
                  >
                    <div className="flex w-full items-center justify-between gap-2">
                      <div className="flex flex-col">
                        <span className="font-medium">{opt.label}</span>
                        {opt.hint ? <span className="text-xs text-muted-foreground">{opt.hint}</span> : null}
                      </div>
                      <Check className={cn("h-4 w-4", value?.value === opt.value ? "opacity-100" : "opacity-0")} />
                    </div>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
