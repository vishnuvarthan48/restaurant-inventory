# Product Requirements Document (PRD)
## Restaurant Inventory Management System

### Version: 1.0
### Date: January 2025

---

## 1. System Overview

The Restaurant Inventory Management System is a comprehensive multi-tenant solution designed for restaurant chains to manage their complete inventory lifecycle from procurement to production to dispatch.

### 1.1 Core Modules
- **Organization & Warehouse Management**
- **Master Data Management** 
- **Purchase Management**
- **Recipe Management**
- **Production Management**
- **Indent Management**
- **Store Transfers**
- **Dispatch Management**
- **User Management**

---

## 2. Database Schema & Field Specifications

### 2.1 Core Master Tables

#### 2.1.1 Tenants
\`\`\`sql
CREATE TABLE tenants (
  id UUID PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  status VARCHAR(20) DEFAULT 'Active',
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  created_by UUID
);
\`\`\`

#### 2.1.2 Organization Units
\`\`\`sql
CREATE TABLE organization_units (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  name VARCHAR(100) NOT NULL,
  code VARCHAR(50),
  type VARCHAR(50) CHECK (type IN ('HO', 'Kitchen', 'Restaurant', 'Store')),
  parent_id UUID REFERENCES organization_units(id),
  level INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_by UUID,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

#### 2.1.3 Warehouses
\`\`\`sql
CREATE TABLE warehouses (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  name VARCHAR(100) NOT NULL,
  type VARCHAR(20) CHECK (type IN ('Raw', 'Finished', 'Both')),
  org_unit_id UUID NOT NULL REFERENCES organization_units(id),
  location VARCHAR(200),
  capacity VARCHAR(100),
  status VARCHAR(20) DEFAULT 'Active',
  created_by UUID,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

#### 2.1.4 Item Categories
\`\`\`sql
CREATE TABLE item_categories (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  name VARCHAR(100) NOT NULL,
  code VARCHAR(50),
  parent_id UUID REFERENCES item_categories(id),
  level INT DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_by UUID,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

#### 2.1.5 Units of Measurement (UOM)
\`\`\`sql
CREATE TABLE uoms (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  name VARCHAR(50) NOT NULL,
  code VARCHAR(20) NOT NULL,
  is_base BOOLEAN DEFAULT FALSE,
  created_by UUID,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

#### 2.1.6 Items Master
\`\`\`sql
CREATE TABLE items (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  name VARCHAR(100) NOT NULL,
  sku_code VARCHAR(50) UNIQUE,
  item_type VARCHAR(50) CHECK (item_type IN ('Raw', 'Finished', 'Packing', 'Misc')),
  item_category_id UUID REFERENCES item_categories(id),
  base_uom_id UUID NOT NULL REFERENCES uoms(id),
  is_batch_tracked BOOLEAN DEFAULT FALSE,
  is_active BOOLEAN DEFAULT TRUE,
  created_by UUID,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

### 2.2 Tax Management Tables

#### 2.2.1 Tax Headers
\`\`\`sql
CREATE TABLE tax_headers (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  header_name VARCHAR(200),
  country_id INT,
  is_compound BOOLEAN DEFAULT FALSE,
  is_import_applicable BOOLEAN DEFAULT FALSE,
  status BOOLEAN DEFAULT TRUE,
  created_by UUID,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

#### 2.2.2 Tax Master
\`\`\`sql
CREATE TABLE tax_master (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  parent_id UUID REFERENCES tax_master(id),
  tax_name VARCHAR(200),
  tax_code VARCHAR(200),
  tax_rate DECIMAL(10,4),
  tax_header_id UUID REFERENCES tax_headers(id),
  effective_date_from DATE,
  effective_date_to DATE,
  is_active BOOLEAN DEFAULT TRUE,
  created_by UUID,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

#### 2.2.3 Item Tax Mappings
\`\`\`sql
CREATE TABLE item_tax_mappings (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  item_id UUID NOT NULL REFERENCES items(id),
  tax_id UUID NOT NULL REFERENCES tax_master(id),
  is_active BOOLEAN DEFAULT TRUE,
  created_by UUID,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

### 2.3 Purchase Management Tables

#### 2.3.1 Purchase Requests
\`\`\`sql
CREATE TABLE purchase_requests (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  pr_number VARCHAR(50) UNIQUE NOT NULL,
  org_unit_id UUID NOT NULL REFERENCES organization_units(id),
  warehouse_id UUID NOT NULL REFERENCES warehouses(id),
  priority VARCHAR(20) CHECK (priority IN ('Low', 'Medium', 'High', 'Urgent')),
  required_date DATE,
  status VARCHAR(20) DEFAULT 'Draft',
  remarks TEXT,
  created_by UUID,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

#### 2.3.2 Purchase Request Line Items
\`\`\`sql
CREATE TABLE purchase_request_items (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  pr_id UUID NOT NULL REFERENCES purchase_requests(id),
  item_id UUID NOT NULL REFERENCES items(id),
  quantity DECIMAL(10,3) NOT NULL,
  uom_id UUID NOT NULL REFERENCES uoms(id),
  remarks TEXT,
  created_by UUID,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

#### 2.3.3 Purchase Orders
\`\`\`sql
CREATE TABLE purchase_orders (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  po_number VARCHAR(50) UNIQUE NOT NULL,
  vendor_id UUID NOT NULL,
  org_unit_id UUID NOT NULL REFERENCES organization_units(id),
  warehouse_id UUID NOT NULL REFERENCES warehouses(id),
  delivery_date DATE,
  payment_terms VARCHAR(100),
  status VARCHAR(20) DEFAULT 'Draft',
  total_amount DECIMAL(15,2),
  remarks TEXT,
  created_by UUID,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

#### 2.3.4 Purchase Order Line Items
\`\`\`sql
CREATE TABLE purchase_order_items (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  po_id UUID NOT NULL REFERENCES purchase_orders(id),
  item_id UUID NOT NULL REFERENCES items(id),
  quantity DECIMAL(10,3) NOT NULL,
  uom_id UUID NOT NULL REFERENCES uoms(id),
  unit_price DECIMAL(10,2),
  discount_percent DECIMAL(5,2),
  tax_amount DECIMAL(10,2),
  total_amount DECIMAL(15,2),
  source_pr_items JSONB, -- Array of source PR line item IDs
  created_by UUID,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

#### 2.3.5 Material Receipt Vouchers (MRV)
\`\`\`sql
CREATE TABLE material_receipt_vouchers (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  mrv_number VARCHAR(50) UNIQUE NOT NULL,
  po_id UUID NOT NULL REFERENCES purchase_orders(id),
  vendor_id UUID NOT NULL,
  receipt_date DATE NOT NULL,
  invoice_number VARCHAR(100),
  invoice_date DATE,
  total_amount DECIMAL(15,2),
  other_expenses DECIMAL(10,2),
  status VARCHAR(20) DEFAULT 'Draft',
  remarks TEXT,
  created_by UUID,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

#### 2.3.6 MRV Line Items
\`\`\`sql
CREATE TABLE mrv_items (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  mrv_id UUID NOT NULL REFERENCES material_receipt_vouchers(id),
  po_item_id UUID NOT NULL REFERENCES purchase_order_items(id),
  item_id UUID NOT NULL REFERENCES items(id),
  received_quantity DECIMAL(10,3) NOT NULL,
  unit_cost DECIMAL(10,2),
  tax_amount DECIMAL(10,2),
  discount_amount DECIMAL(10,2),
  batch_number VARCHAR(100),
  expiry_date DATE,
  variance_quantity DECIMAL(10,3),
  variance_type VARCHAR(20),
  remarks TEXT,
  created_by UUID,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

#### 2.3.7 MRV Other Expenses
\`\`\`sql
CREATE TABLE mrv_other_expenses (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  mrv_id UUID NOT NULL REFERENCES material_receipt_vouchers(id),
  description VARCHAR(200) NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  is_taxable BOOLEAN DEFAULT FALSE,
  tax_amount DECIMAL(10,2),
  created_by UUID,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

### 2.4 Recipe Management Tables

#### 2.4.1 Recipe Blueprints
\`\`\`sql
CREATE TABLE recipe_blueprints (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  blueprint_id VARCHAR(50) UNIQUE NOT NULL,
  finished_item_id UUID NOT NULL REFERENCES items(id),
  yield_quantity DECIMAL(10,3) NOT NULL,
  yield_uom_id UUID NOT NULL REFERENCES uoms(id),
  version VARCHAR(20) DEFAULT 'v1',
  status VARCHAR(20) DEFAULT 'Active',
  remarks TEXT,
  created_by UUID,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

#### 2.4.2 Blueprint Raw Materials
\`\`\`sql
CREATE TABLE blueprint_raw_materials (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  blueprint_id UUID NOT NULL REFERENCES recipe_blueprints(id),
  raw_item_id UUID NOT NULL REFERENCES items(id),
  required_quantity DECIMAL(10,3) NOT NULL,
  uom_id UUID NOT NULL REFERENCES uoms(id),
  is_optional BOOLEAN DEFAULT FALSE,
  remarks TEXT,
  created_by UUID,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

#### 2.4.3 Blueprint Hidden Costs
\`\`\`sql
CREATE TABLE blueprint_hidden_costs (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  blueprint_id UUID NOT NULL REFERENCES recipe_blueprints(id),
  cost_type VARCHAR(100) NOT NULL,
  quantity DECIMAL(10,3),
  uom_id UUID REFERENCES uoms(id),
  rate DECIMAL(10,2) NOT NULL,
  allocation_basis VARCHAR(20) CHECK (allocation_basis IN ('PerBatch', 'PerUnit', 'PerTime')),
  total_cost DECIMAL(10,2),
  remarks TEXT,
  created_by UUID,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

### 2.5 Production Management Tables

#### 2.5.1 Production Requests
\`\`\`sql
CREATE TABLE production_requests (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  pr_number VARCHAR(50) UNIQUE NOT NULL,
  requesting_org_id UUID NOT NULL REFERENCES organization_units(id),
  required_date DATE NOT NULL,
  priority VARCHAR(20) CHECK (priority IN ('Low', 'Medium', 'High', 'Urgent')),
  status VARCHAR(20) DEFAULT 'Draft',
  remarks TEXT,
  created_by UUID,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

#### 2.5.2 Production Request Items
\`\`\`sql
CREATE TABLE production_request_items (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  pr_id UUID NOT NULL REFERENCES production_requests(id),
  finished_item_id UUID NOT NULL REFERENCES items(id),
  quantity DECIMAL(10,3) NOT NULL,
  uom_id UUID NOT NULL REFERENCES uoms(id),
  remarks TEXT,
  created_by UUID,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

#### 2.5.3 Kitchen Production Orders (KPO)
\`\`\`sql
CREATE TABLE kitchen_production_orders (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  kpo_number VARCHAR(50) UNIQUE NOT NULL,
  production_date DATE NOT NULL,
  org_unit_id UUID NOT NULL REFERENCES organization_units(id),
  status VARCHAR(20) DEFAULT 'Draft',
  total_batches INT,
  remarks TEXT,
  source_pr_ids JSONB, -- Array of source production request IDs
  created_by UUID,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

#### 2.5.4 KPO Items
\`\`\`sql
CREATE TABLE kpo_items (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  kpo_id UUID NOT NULL REFERENCES kitchen_production_orders(id),
  finished_item_id UUID NOT NULL REFERENCES items(id),
  blueprint_id UUID NOT NULL REFERENCES recipe_blueprints(id),
  planned_quantity DECIMAL(10,3) NOT NULL,
  uom_id UUID NOT NULL REFERENCES uoms(id),
  source_pr_items JSONB, -- Array of source PR item IDs
  created_by UUID,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

#### 2.5.5 Production Entries
\`\`\`sql
CREATE TABLE production_entries (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  batch_id VARCHAR(50) UNIQUE NOT NULL,
  kpo_id UUID NOT NULL REFERENCES kitchen_production_orders(id),
  production_date DATE NOT NULL,
  org_unit_id UUID NOT NULL REFERENCES organization_units(id),
  status VARCHAR(20) DEFAULT 'Draft',
  total_batch_cost DECIMAL(15,2),
  remarks TEXT,
  created_by UUID,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

#### 2.5.6 Production Entry Finished Outputs
\`\`\`sql
CREATE TABLE production_finished_outputs (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  production_entry_id UUID NOT NULL REFERENCES production_entries(id),
  finished_item_id UUID NOT NULL REFERENCES items(id),
  produced_quantity DECIMAL(10,3) NOT NULL,
  uom_id UUID NOT NULL REFERENCES uoms(id),
  unit_cost DECIMAL(10,2),
  batch_number VARCHAR(100),
  expiry_date DATE,
  created_by UUID,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

#### 2.5.7 Production Entry Materials Consumed
\`\`\`sql
CREATE TABLE production_materials_consumed (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  production_entry_id UUID NOT NULL REFERENCES production_entries(id),
  raw_item_id UUID NOT NULL REFERENCES items(id),
  consumed_quantity DECIMAL(10,3) NOT NULL,
  uom_id UUID NOT NULL REFERENCES uoms(id),
  unit_cost DECIMAL(10,2),
  total_cost DECIMAL(10,2),
  batch_number VARCHAR(100),
  is_adhoc BOOLEAN DEFAULT FALSE,
  created_by UUID,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

#### 2.5.8 Production Entry Hidden Costs
\`\`\`sql
CREATE TABLE production_hidden_costs (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  production_entry_id UUID NOT NULL REFERENCES production_entries(id),
  cost_type VARCHAR(100) NOT NULL,
  quantity DECIMAL(10,3),
  uom_id UUID REFERENCES uoms(id),
  rate DECIMAL(10,2) NOT NULL,
  allocation_basis VARCHAR(20) CHECK (allocation_basis IN ('PerBatch', 'PerUnit', 'PerTime')),
  total_cost DECIMAL(10,2),
  created_by UUID,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

### 2.6 Indent Management Tables

#### 2.6.1 Indents
\`\`\`sql
CREATE TABLE indents (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  indent_number VARCHAR(50) UNIQUE NOT NULL,
  from_org_id UUID NOT NULL REFERENCES organization_units(id),
  to_org_id UUID NOT NULL REFERENCES organization_units(id),
  from_warehouse_id UUID NOT NULL REFERENCES warehouses(id),
  to_warehouse_id UUID NOT NULL REFERENCES warehouses(id),
  priority VARCHAR(20) CHECK (priority IN ('Low', 'Medium', 'High', 'Urgent')),
  required_date DATE,
  status VARCHAR(20) DEFAULT 'Draft',
  remarks TEXT,
  source_kpo_ids JSONB, -- Array of source KPO IDs
  created_by UUID,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

#### 2.6.2 Indent Line Items
\`\`\`sql
CREATE TABLE indent_items (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  indent_id UUID NOT NULL REFERENCES indents(id),
  item_id UUID NOT NULL REFERENCES items(id),
  quantity DECIMAL(10,3) NOT NULL,
  uom_id UUID NOT NULL REFERENCES uoms(id),
  remarks TEXT,
  source_kpo_items JSONB, -- Array of source KPO item IDs
  created_by UUID,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

### 2.7 Dispatch Management Tables

#### 2.7.1 Dispatches
\`\`\`sql
CREATE TABLE dispatches (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  dispatch_number VARCHAR(50) UNIQUE NOT NULL,
  from_org_id UUID NOT NULL REFERENCES organization_units(id),
  to_org_id UUID NOT NULL REFERENCES organization_units(id),
  vehicle_number VARCHAR(50),
  driver_name VARCHAR(100),
  driver_phone VARCHAR(20),
  dispatch_date DATE NOT NULL,
  expected_delivery_date DATE,
  status VARCHAR(20) DEFAULT 'Prepared',
  remarks TEXT,
  source_pr_ids JSONB, -- Array of source production request IDs
  created_by UUID,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

#### 2.7.2 Dispatch Items
\`\`\`sql
CREATE TABLE dispatch_items (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  dispatch_id UUID NOT NULL REFERENCES dispatches(id),
  finished_item_id UUID NOT NULL REFERENCES items(id),
  dispatched_quantity DECIMAL(10,3) NOT NULL,
  received_quantity DECIMAL(10,3) DEFAULT 0,
  uom_id UUID NOT NULL REFERENCES uoms(id),
  batch_number VARCHAR(100),
  source_pr_item_id UUID,
  remarks TEXT,
  created_by UUID,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

#### 2.7.3 Restaurant Receipts
\`\`\`sql
CREATE TABLE restaurant_receipts (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  receipt_number VARCHAR(50) UNIQUE NOT NULL,
  dispatch_id UUID NOT NULL REFERENCES dispatches(id),
  receipt_date DATE NOT NULL,
  received_by VARCHAR(100),
  total_received_items INT,
  variance_items INT,
  status VARCHAR(20) DEFAULT 'Received',
  remarks TEXT,
  created_by UUID,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

### 2.8 User Management Tables

#### 2.8.1 Users
\`\`\`sql
CREATE TABLE users (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  username VARCHAR(100) UNIQUE NOT NULL,
  email VARCHAR(200) UNIQUE NOT NULL,
  full_name VARCHAR(200),
  role VARCHAR(50),
  org_unit_id UUID REFERENCES organization_units(id),
  is_active BOOLEAN DEFAULT TRUE,
  last_login TIMESTAMP,
  created_by UUID,
  created_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

#### 2.8.2 Audit Trail
\`\`\`sql
CREATE TABLE audit_trail (
  id UUID PRIMARY KEY,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  table_name VARCHAR(100) NOT NULL,
  record_id UUID NOT NULL,
  action VARCHAR(20) CHECK (action IN ('CREATE', 'UPDATE', 'DELETE')),
  old_values JSONB,
  new_values JSONB,
  user_id UUID REFERENCES users(id),
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
\`\`\`

---

## 3. Screen Specifications

### 3.1 Dashboard Screen
**Route:** `/dashboard`
**Fields:**
- Tenant name, status, creation date
- Total organization units, warehouses, items
- Pending indents count
- Organization tree view

### 3.2 Organization & Warehouse Management

#### 3.2.1 Organization Units Screen
**Route:** `/organization/units`
**Fields:**
- Name, Code, Type (HO/Kitchen/Restaurant/Store)
- Parent unit, Level, Status
- Created by, Created date

#### 3.2.2 Warehouse Management Screen
**Route:** `/organization/warehouses`
**Fields:**
- Name, Type (Raw/Finished/Both)
- Organization unit, Location, Capacity
- Status, Created date

### 3.3 Master Data Management

#### 3.3.1 Item Categories Screen
**Route:** `/master-data/categories`
**Fields:**
- Name, Code, Parent category
- Level, Status, Created date

#### 3.3.2 UOM Management Screen
**Route:** `/master-data/uom`
**Fields:**
- Name, Code, Is base UOM
- Created date

#### 3.3.3 Item Master Screen
**Route:** `/master-data/items`
**Fields:**
- Name, SKU code, Item type
- Category, Base UOM, Batch tracking
- Tax mappings (Tax header, Tax group, Component taxes)
- Status, Created date

#### 3.3.4 Finished Items Screen
**Route:** `/master-data/finished-items`
**Fields:**
- Name, SKU code, Category
- Base UOM, Status, Created date

### 3.4 Purchase Management

#### 3.4.1 Purchase Requests Screen
**Route:** `/purchase/requests`
**Fields:**
- PR number, Organization unit, Warehouse
- Priority, Required date, Status
- Line items (Item, Quantity, UOM, Remarks)
- Created by, Created date

#### 3.4.2 Purchase Orders Screen
**Route:** `/purchase/orders`
**Fields:**
- PO number, Vendor, Organization unit
- Warehouse, Delivery date, Payment terms
- Total amount, Status
- Line items (Item, Quantity, UOM, Unit price, Discount, Tax, Total)
- Source PR traceability

#### 3.4.3 Material Receipt Voucher Screen
**Route:** `/purchase/mrv`
**Fields:**
- MRV number, PO reference, Vendor
- Receipt date, Invoice number/date
- Line items (Item, Received quantity, Unit cost, Tax, Discount, Batch, Expiry, Variance)
- Other expenses (Description, Amount, Taxable, Tax amount)
- Total amount, Status

### 3.5 Recipe Management

#### 3.5.1 Recipe Blueprints Screen
**Route:** `/recipes/blueprints`
**Fields:**
- Blueprint ID, Finished item, Yield quantity/UOM
- Version, Status, Created date
- Raw materials (Item, Required quantity, UOM, Optional flag, Remarks)
- Hidden costs (Cost type, Quantity, UOM, Rate, Allocation basis, Total cost)

### 3.6 Production Management

#### 3.6.1 Production Requests Screen
**Route:** `/production/requests`
**Fields:**
- PR number, Requesting organization
- Required date, Priority, Status
- Line items (Finished item, Quantity, UOM, Remarks)
- Created by, Created date

#### 3.6.2 Kitchen Production Orders Screen
**Route:** `/production/kpo`
**Fields:**
- KPO number, Production date, Organization unit
- Total batches, Status
- Items (Finished item, Blueprint, Planned quantity, UOM)
- Source PR traceability

#### 3.6.3 Production Entry Screen
**Route:** `/production/entry`
**Fields:**
- Batch ID, KPO reference, Production date
- Organization unit, Status, Total batch cost
- Finished outputs (Item, Produced quantity, UOM, Unit cost, Batch, Expiry)
- Materials consumed (Raw item, Consumed quantity, UOM, Unit cost, Total cost, Batch)
- Hidden costs (Cost type, Quantity, UOM, Rate, Allocation basis, Total cost)

### 3.7 Dispatch Management

#### 3.7.1 Create Dispatch Screen
**Route:** `/dispatch/create`
**Fields:**
- Dispatch number, From/To organization
- Vehicle number, Driver name/phone
- Dispatch date, Expected delivery date
- Items (Finished item, Dispatched quantity, UOM, Batch, Source PR)
- Status, Remarks

#### 3.7.2 Restaurant Receipt Screen
**Route:** `/dispatch/receipt`
**Fields:**
- Receipt number, Dispatch reference
- Receipt date, Received by
- Items (Item, Dispatched quantity, Received quantity, UOM, Variance, Remarks)
- Total received/variance items, Status

---

## 4. Data Relationships & Traceability

### 4.1 Purchase Flow Traceability
\`\`\`
Purchase Request → Purchase Order → Material Receipt Voucher
PR Line Items → PO Line Items (source_pr_items) → MRV Line Items
\`\`\`

### 4.2 Production Flow Traceability
\`\`\`
Production Request → Kitchen Production Order → Production Entry → Dispatch → Restaurant Receipt
PR Items → KPO Items (source_pr_items) → Production Outputs → Dispatch Items → Receipt Items
\`\`\`

### 4.3 Recipe to Production Traceability
\`\`\`
Recipe Blueprint → KPO Items (blueprint_id) → Production Entry → Materials Consumed
Blueprint Raw Materials → Production Materials Consumed
Blueprint Hidden Costs → Production Hidden Costs
\`\`\`

### 4.4 Indent Flow Traceability
\`\`\`
Kitchen Production Order → Indent → Indent Items
KPO Items → Indent Items (source_kpo_items)
\`\`\`

---

## 5. Status Workflows

### 5.1 Purchase Request Status Flow
`Draft → Submitted → Approved → Partially Fulfilled → Fulfilled`

### 5.2 Purchase Order Status Flow
`Draft → Submitted → Approved → Partially Received → Received`

### 5.3 Production Request Status Flow
`Draft → Submitted → Approved → In Production → Dispatched → Received`

### 5.4 Kitchen Production Order Status Flow
`Draft → Approved → In Progress → Completed`

### 5.5 Production Entry Status Flow
`Draft → Submitted → Approved`

### 5.6 Dispatch Status Flow
`Prepared → In Transit → Delivered → Received`

---

## 6. Key Business Rules

### 6.1 Item Type Restrictions
- Raw materials can only be used in blueprints and production consumption
- Finished items can only be produced and dispatched
- Blueprint yield UOM must match finished item base UOM

### 6.2 Organization Hierarchy
- Warehouses must be linked to organization units
- Production requests flow from restaurants to central kitchen
- Indents flow from central kitchen to raw material stores

### 6.3 Cost Calculations
- Production unit cost = (Total raw material cost + Total hidden costs) / Produced quantity
- Hidden cost allocation based on PerBatch/PerUnit/PerTime basis
- MRV unit costs become last GRN rates for production costing

### 6.4 Traceability Requirements
- Every PO line item must reference source PR line items
- Every production entry must reference source KPO
- Every dispatch item must reference source production request
- Complete audit trail for all transactions

---

## 7. Technical Specifications

### 7.1 Technology Stack
- **Frontend:** Next.js 14+ with TypeScript
- **UI Framework:** Tailwind CSS + shadcn/ui components
- **Database:** PostgreSQL with UUID primary keys
- **Authentication:** Multi-tenant with role-based access

### 7.2 Multi-tenancy
- All tables include tenant_id for data isolation
- Row-level security policies for tenant data access
- Tenant-specific configurations and settings

### 7.3 Audit & Compliance
- created_by and created_date on all transactional tables
- Comprehensive audit trail for all CRUD operations
- Status change tracking with timestamps
- User activity logging

---

This PRD provides comprehensive field specifications, database schema, and business rules for the complete Restaurant Inventory Management System with full traceability from procurement to dispatch.
