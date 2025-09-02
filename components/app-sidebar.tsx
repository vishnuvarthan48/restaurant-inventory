"use client";

import type * as React from "react";
import {
  Building2,
  Users,
  Package,
  ChefHat,
  FileText,
  ArrowRightLeft,
  Settings,
  Home,
  Warehouse,
  TreePine,
  Tags,
  Scale,
  BookOpen,
  ClipboardList,
  UserCheck,
  History,
  Star,
  Truck,
  MapPin,
  CheckCircle,
  BarChart3,
  Calendar,
  Layers,
  ShoppingCart,
  TrendingUp,
  PartyPopper,
  DollarSign,
  Trash2,
} from "lucide-react";

import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarRail,
} from "@/components/ui/sidebar";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

const menuItems = [
  {
    title: "Dashboard",
    url: "/dashboard",
    icon: Home,
  },
  {
    title: "KPM Dashboard",
    url: "/kmp-dashboard",
    icon: BarChart3,
  },
  {
    title: "Organization & Warehouse",
    icon: Building2,
    items: [
      {
        title: "Organization Units",
        url: "/organization/units",
        icon: TreePine,
      },
      {
        title: "Warehouse Management",
        url: "/organization/warehouses",
        icon: Warehouse,
      },
    ],
  },
  {
    title: "Master Data",
    icon: Package,
    items: [
      {
        title: "Item Categories",
        url: "/master-data/categories",
        icon: Tags,
      },
      {
        title: "UOM Management",
        url: "/master-data/uom",
        icon: Scale,
      },
      {
        title: "Item Master",
        url: "/master-data/items",
        icon: Package,
      },
      {
        title: "Finished Items",
        url: "/master-data/finished-items",
        icon: ChefHat,
      },
      {
        title: "Purchase Favorites",
        url: "/master-data/favorites",
        icon: Star,
      },
      {
        title: "Profile Management",
        url: "/master-data/profiles",
        icon: Calendar,
      },
      {
        title: "Combo Master",
        url: "/master-data/combos",
        icon: Layers,
      },
      {
        title: "Menu Profiles",
        url: "/master-data/menu-profiles",
        icon: BookOpen,
      },
    ],
  },
  {
    title: "Purchase Management",
    icon: FileText,
    items: [
      {
        title: "Purchase Requests",
        url: "/purchase/requests",
        icon: ClipboardList,
      },
      {
        title: "Purchase Orders",
        url: "/purchase/orders",
        icon: FileText,
      },
      {
        title: "Material Receipt Voucher",
        url: "/purchase/mrv",
        icon: Package,
      },
    ],
  },
  {
    title: "Recipe Management",
    icon: ChefHat,
    items: [
      {
        title: "Blueprints",
        url: "/recipes/blueprints",
        icon: BookOpen,
      },
    ],
  },
  {
    title: "Sales Driven Production",
    icon: ChefHat,
    items: [
      {
        title: "Manual Planning",
        url: "/sdpr/manual",
        icon: BookOpen,
      },
      {
        title: "Demand Console",
        url: "/sdpr/demand",
        icon: BookOpen,
      },
      {
        title: "Auto Generated Review",
        url: "/sdpr/review",
        icon: BookOpen,
      },
      {
        title: "SDPR Settings",
        url: "/sdpr/settings",
        icon: BookOpen,
      },
    ],
  },
  {
    title: "Production Management",
    icon: ChefHat,
    items: [
      {
        title: "Production Requests",
        url: "/production/requests",
        icon: ClipboardList,
      },
      {
        title: "Kitchen Production Orders",
        url: "/production/kpo",
        icon: Package,
      },
      {
        title: "Production Entry",
        url: "/production/entry",
        icon: ChefHat,
      },
      {
        title: "Production Reports",
        url: "/production/reports",
        icon: FileText,
      },
    ],
  },
  {
    title: "Indent Management",
    icon: FileText,
    items: [
      {
        title: "Create Indent",
        url: "/indents/create",
        icon: ClipboardList,
      },
      {
        title: "Manage Indents",
        url: "/indents/manage",
        icon: FileText,
      },
    ],
  },
  {
    title: "Store Transfers",
    icon: ArrowRightLeft,
    items: [
      {
        title: "Create Transfer",
        url: "/transfers/create",
        icon: ArrowRightLeft,
      },
      {
        title: "Manage Transfers",
        url: "/transfers/manage",
        icon: ArrowRightLeft,
      },
    ],
  },
  {
    title: "User Management",
    icon: Users,
    items: [
      {
        title: "Users & Roles",
        url: "/users/manage",
        icon: UserCheck,
      },
      {
        title: "Audit Trail",
        url: "/users/audit",
        icon: History,
      },
    ],
  },
  {
    title: "Dispatch Management",
    icon: Truck,
    items: [
      {
        title: "Create Dispatch",
        url: "/dispatch/create",
        icon: Truck,
      },
      {
        title: "Vehicle Tracking",
        url: "/dispatch/tracking",
        icon: MapPin,
      },
      {
        title: "Restaurant Receipt",
        url: "/dispatch/receipt",
        icon: CheckCircle,
      },
    ],
  },
  {
    title: "Sales & Profitability",
    icon: ShoppingCart,
    items: [
      {
        title: "Sales Entry",
        url: "/sales/entry",
        icon: ShoppingCart,
      },
      {
        title: "Profitability Dashboard",
        url: "/sales/profitability",
        icon: TrendingUp,
      },
    ],
  },
  {
    title: "Catering Management",
    icon: PartyPopper,
    items: [
      {
        title: "Catering Quotes",
        url: "/catering/quotes",
        icon: FileText,
      },
      {
        title: "Catering Orders",
        url: "/catering/orders",
        icon: ClipboardList,
      },
      {
        title: "Event Planning",
        url: "/catering/planning",
        icon: Calendar,
      },
      {
        title: "Event Production",
        url: "/catering/production",
        icon: ChefHat,
      },
      {
        title: "Catering Dispatch",
        url: "/catering/dispatch",
        icon: Truck,
      },
      {
        title: "Event Billing",
        url: "/catering/billing",
        icon: DollarSign,
      },
      {
        title: "Catering Reports",
        url: "/catering/reports",
        icon: BarChart3,
      },
    ],
  },
  {
    title: "Waste Management",
    icon: Trash2,
    items: [
      {
        title: "Restaurant Waste Entry",
        url: "/waste/restaurant",
        icon: ChefHat,
      },
      {
        title: "Store Waste Entry",
        url: "/waste/store",
        icon: Warehouse,
      },
      {
        title: "Waste Approvals",
        url: "/waste/approvals",
        icon: CheckCircle,
      },
      {
        title: "Waste Reports",
        url: "/waste/reports",
        icon: BarChart3,
      },
    ],
  },
];

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <div className="flex items-center gap-2 px-4 py-2">
          <ChefHat className="h-6 w-6" />
          <span className="font-semibold">Restaurant IMS</span>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarMenu>
            {menuItems.map((item) => (
              <SidebarMenuItem key={item.title}>
                {item.items ? (
                  <Collapsible className="group/collapsible">
                    <CollapsibleTrigger asChild>
                      <SidebarMenuButton tooltip={item.title}>
                        <item.icon />
                        <span>{item.title}</span>
                        <ChevronRight className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
                      </SidebarMenuButton>
                    </CollapsibleTrigger>
                    <CollapsibleContent>
                      <SidebarMenuSub>
                        {item.items.map((subItem) => (
                          <SidebarMenuSubItem key={subItem.title}>
                            <SidebarMenuSubButton asChild>
                              <Link href={subItem.url}>
                                <subItem.icon />
                                <span>{subItem.title}</span>
                              </Link>
                            </SidebarMenuSubButton>
                          </SidebarMenuSubItem>
                        ))}
                      </SidebarMenuSub>
                    </CollapsibleContent>
                  </Collapsible>
                ) : (
                  <SidebarMenuButton asChild tooltip={item.title}>
                    <Link href={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                )}
              </SidebarMenuItem>
            ))}
          </SidebarMenu>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton>
              <Settings />
              <span>Settings</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  );
}
