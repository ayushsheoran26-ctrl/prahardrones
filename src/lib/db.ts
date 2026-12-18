import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import { SEED_PRODUCTS } from "./seed-data";
import {
  calculateGstBreakdown,
  FREE_SHIPPING_THRESHOLD,
  slugify,
  STANDARD_SHIPPING_FEE,
} from "./format";
import type {
  AdminStats,
  BuilderMeta,
  BuilderSlot,
  DroneApplication,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  ProductCategory,
  RfqRequest,
  RfqStatus,
} from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const DB_PATH = path.join(DATA_DIR, "prahardrones.db");

declare global {
  var __praharDb: Database.Database | undefined;
}

function initDatabase(): Database.Database {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }

  const db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT UNIQUE NOT NULL,
      sku TEXT UNIQUE NOT NULL,
      hsn_code TEXT NOT NULL DEFAULT '8806',
      name TEXT NOT NULL,
      brand TEXT NOT NULL,
      supplier_name TEXT NOT NULL,
      supplier_cost REAL NOT NULL,
      price REAL NOT NULL,
      mrp REAL NOT NULL,
      gst_rate REAL NOT NULL DEFAULT 18,
      category TEXT NOT NULL,
      application TEXT NOT NULL DEFAULT 'universal',
      stock INTEGER NOT NULL DEFAULT 0,
      weight_grams REAL NOT NULL DEFAULT 0,
      rating REAL NOT NULL DEFAULT 4.8,
      review_count INTEGER NOT NULL DEFAULT 0,
      badge TEXT,
      featured INTEGER NOT NULL DEFAULT 0,
      image_url TEXT NOT NULL,
      short_desc TEXT NOT NULL,
      description TEXT NOT NULL,
      specs_json TEXT NOT NULL DEFAULT '{}',
      builder_slot TEXT,
      builder_meta_json TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_number TEXT UNIQUE NOT NULL,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      company_name TEXT,
      gstin TEXT,
      shipping_address TEXT NOT NULL,
      city TEXT NOT NULL,
      state TEXT NOT NULL,
      pincode TEXT NOT NULL,
      payment_method TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'confirmed',
      subtotal REAL NOT NULL,
      gst_amount REAL NOT NULL,
      shipping_amount REAL NOT NULL,
      total_amount REAL NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id INTEGER NOT NULL,
      product_name TEXT NOT NULL,
      sku TEXT NOT NULL,
      hsn_code TEXT NOT NULL,
      unit_price REAL NOT NULL,
      supplier_cost REAL NOT NULL,
      gst_rate REAL NOT NULL DEFAULT 18,
      quantity INTEGER NOT NULL,
      line_total REAL NOT NULL
    );

    CREATE TABLE IF NOT EXISTS rfq_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      rfq_number TEXT UNIQUE NOT NULL,
      company_name TEXT NOT NULL,
      contact_name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      gstin TEXT,
      application TEXT NOT NULL,
      quantity TEXT NOT NULL,
      budget_range TEXT NOT NULL,
      requirements TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_products_category ON products(category);
    CREATE INDEX IF NOT EXISTS idx_products_application ON products(application);
    CREATE INDEX IF NOT EXISTS idx_products_builder_slot ON products(builder_slot);
    CREATE INDEX IF NOT EXISTS idx_orders_number ON orders(order_number);
  `);

  seedIfEmpty(db);
  return db;
}

function seedIfEmpty(db: Database.Database) {
  const countRow = db.prepare("SELECT COUNT(*) as count FROM products").get() as { count: number };
  if (countRow.count > 0) return;

  const insertProduct = db.prepare(`
    INSERT INTO products (
      slug, sku, hsn_code, name, brand, supplier_name, supplier_cost,
      price, mrp, gst_rate, category, application, stock, weight_grams,
      rating, review_count, badge, featured, image_url, short_desc,
      description, specs_json, builder_slot, builder_meta_json
    ) VALUES (
      @slug, @sku, @hsnCode, @name, @brand, @supplierName, @supplierCost,
      @price, @mrp, @gstRate, @category, @application, @stock, @weightGrams,
      @rating, @reviewCount, @badge, @featured, @imageUrl, @shortDesc,
      @description, @specsJson, @builderSlot, @builderMetaJson
    )
  `);

  const tx = db.transaction(() => {
    for (const p of SEED_PRODUCTS) {
      insertProduct.run({
        slug: p.slug,
        sku: p.sku,
        hsnCode: p.hsnCode,
        name: p.name,
        brand: p.brand,
        supplierName: p.supplierName,
        supplierCost: p.supplierCost,
        price: p.price,
        mrp: p.mrp,
        gstRate: p.gstRate,
        category: p.category,
        application: p.application,
        stock: p.stock,
        weightGrams: p.weightGrams,
        rating: p.rating,
        reviewCount: p.reviewCount,
        badge: p.badge,
        featured: p.featured ? 1 : 0,
        imageUrl: p.imageUrl,
        shortDesc: p.shortDesc,
        description: p.description,
        specsJson: JSON.stringify(p.specs),
        builderSlot: p.builderSlot,
        builderMetaJson: p.builderMeta ? JSON.stringify(p.builderMeta) : null,
      });
    }

    // Seed 1 sample B2B order & 1 sample RFQ so Admin Dashboard feels immediately alive
    const sampleOrder = db
      .prepare(
        `INSERT INTO orders (
          order_number, customer_name, customer_email, customer_phone,
          company_name, gstin, shipping_address, city, state, pincode,
          payment_method, status, subtotal, gst_amount, shipping_amount, total_amount
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        "PRH-2026-1042",
        "Rohan Deshmukh",
        "rohan@skygridagri.in",
        "+91 98204 51120",
        "SkyGrid AgriTech Pvt Ltd",
        "27AABCS1429B1Z5",
        "Plot 44, Hinjewadi Phase 2 Tech Park",
        "Pune",
        "Maharashtra",
        "411057",
        "Corporate NEFT / RTGS",
        "shipped",
        55506.78,
        9991.22,
        0,
        65498
      );

    db.prepare(
      `INSERT INTO order_items (
        order_id, product_id, product_name, sku, hsn_code,
        unit_price, supplier_cost, gst_rate, quantity, line_total
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      sampleOrder.lastInsertRowid,
      1,
      "Apex-5 Pro O4 Digital HD 6S BNF Freestyle Quad",
      "PRH-BNF-APX5",
      "8806",
      54999,
      42500,
      18,
      1,
      54999
    );

    db.prepare(
      `INSERT INTO order_items (
        order_id, product_id, product_name, sku, hsn_code,
        unit_price, supplier_cost, gst_rate, quantity, line_total
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      sampleOrder.lastInsertRowid,
      13,
      "SpeedyBee F7 V3 BL32 50A 30x30 FC & 4-in-1 ESC Stack",
      "PRH-ELC-SBF7",
      "8542",
      10499,
      7800,
      18,
      1,
      10499
    );

    db.prepare(
      `INSERT INTO rfq_requests (
        rfq_number, company_name, contact_name, email, phone, gstin,
        application, quantity, budget_range, requirements, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      "RFQ-2026-3081",
      "KisanAero Solutions LLP",
      "Vikramaditya Nair",
      "procurement@kisanaero.in",
      "+91 97401 88210",
      "29AADFK9201M1Z2",
      "Agriculture & Spraying",
      "12 Units",
      "₹25L – ₹50L",
      "Require 12x EFT E616P 16L frames with Hobbywing X6 Plus propulsion kits, extra 12S smart chargers, and GST tax invoice delivery to Bengaluru warehouse within 21 days.",
      "new"
    );
  });

  tx();
}

export function getDb(): Database.Database {
  if (!global.__praharDb) {
    global.__praharDb = initDatabase();
  }
  return global.__praharDb;
}

interface RawProductRow {
  id: number;
  slug: string;
  sku: string;
  hsn_code: string;
  name: string;
  brand: string;
  supplier_name: string;
  supplier_cost: number;
  price: number;
  mrp: number;
  gst_rate: number;
  category: string;
  application: string;
  stock: number;
  weight_grams: number;
  rating: number;
  review_count: number;
  badge: string | null;
  featured: number;
  image_url: string;
  short_desc: string;
  description: string;
  specs_json: string;
  builder_slot: string | null;
  builder_meta_json: string | null;
  created_at: string;
  updated_at: string;
}

function mapProduct(row: RawProductRow): Product {
  let specs: Record<string, string> = {};
  try {
    specs = JSON.parse(row.specs_json || "{}");
  } catch {
    specs = {};
  }
  let builderMeta: BuilderMeta | null = null;
  if (row.builder_meta_json) {
    try {
      builderMeta = JSON.parse(row.builder_meta_json);
    } catch {
      builderMeta = null;
    }
  }
  return {
    id: row.id,
    slug: row.slug,
    sku: row.sku,
    hsnCode: row.hsn_code,
    name: row.name,
    brand: row.brand,
    supplierName: row.supplier_name,
    supplierCost: row.supplier_cost,
    price: row.price,
    mrp: row.mrp,
    gstRate: row.gst_rate,
    category: row.category as ProductCategory,
    application: row.application as DroneApplication,
    stock: row.stock,
    weightGrams: row.weight_grams,
    rating: row.rating,
    reviewCount: row.review_count,
    badge: row.badge,
    featured: row.featured === 1,
    imageUrl: row.image_url,
    shortDesc: row.short_desc,
    description: row.description,
    specs,
    builderSlot: (row.builder_slot as BuilderSlot) || null,
    builderMeta,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

export interface ProductQueryFilters {
  category?: string;
  application?: string;
  brand?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  inStock?: boolean;
  featured?: boolean;
  builderSlot?: string;
  sort?: "featured" | "price-asc" | "price-desc" | "rating" | "newest";
}

export function getProducts(filters: ProductQueryFilters = {}): Product[] {
  const db = getDb();
  const clauses: string[] = [];
  const params: Record<string, unknown> = {};

  if (filters.category && filters.category !== "all") {
    clauses.push("category = @category");
    params.category = filters.category;
  }
  if (filters.application && filters.application !== "all") {
    clauses.push("application = @application");
    params.application = filters.application;
  }
  if (filters.brand && filters.brand !== "all") {
    clauses.push("brand = @brand");
    params.brand = filters.brand;
  }
  if (filters.search && filters.search.trim()) {
    clauses.push(
      "(LOWER(name) LIKE @search OR LOWER(brand) LIKE @search OR LOWER(short_desc) LIKE @search OR LOWER(sku) LIKE @search OR LOWER(category) LIKE @search)"
    );
    params.search = `%${filters.search.trim().toLowerCase()}%`;
  }
  if (typeof filters.minPrice === "number" && !Number.isNaN(filters.minPrice)) {
    clauses.push("price >= @minPrice");
    params.minPrice = filters.minPrice;
  }
  if (typeof filters.maxPrice === "number" && !Number.isNaN(filters.maxPrice)) {
    clauses.push("price <= @maxPrice");
    params.maxPrice = filters.maxPrice;
  }
  if (filters.inStock) {
    clauses.push("stock > 0");
  }
  if (filters.featured) {
    clauses.push("featured = 1");
  }
  if (filters.builderSlot) {
    clauses.push("builder_slot = @builderSlot");
    params.builderSlot = filters.builderSlot;
  }

  let orderBy = "featured DESC, rating DESC, id ASC";
  switch (filters.sort) {
    case "price-asc":
      orderBy = "price ASC";
      break;
    case "price-desc":
      orderBy = "price DESC";
      break;
    case "rating":
      orderBy = "rating DESC, review_count DESC";
      break;
    case "newest":
      orderBy = "id DESC";
      break;
  }

  const where = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
  const rows = db
    .prepare(`SELECT * FROM products ${where} ORDER BY ${orderBy}`)
    .all(params) as RawProductRow[];

  return rows.map(mapProduct);
}

export function getProductBySlug(slug: string): Product | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM products WHERE slug = ?")
    .get(slug) as RawProductRow | undefined;
  return row ? mapProduct(row) : null;
}

export function getProductById(id: number): Product | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM products WHERE id = ?")
    .get(id) as RawProductRow | undefined;
  return row ? mapProduct(row) : null;
}

export function getDistinctBrands(): string[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT DISTINCT brand FROM products ORDER BY brand ASC")
    .all() as { brand: string }[];
  return rows.map((r) => r.brand);
}

export function getCategoryCounts(): Record<string, number> {
  const db = getDb();
  const rows = db
    .prepare("SELECT category, COUNT(*) as count FROM products GROUP BY category")
    .all() as { category: string; count: number }[];
  const out: Record<string, number> = {};
  for (const r of rows) {
    out[r.category] = r.count;
  }
  return out;
}

export interface CreateProductInput {
  name: string;
  sku?: string;
  hsnCode?: string;
  brand: string;
  supplierName: string;
  supplierCost: number;
  price: number;
  mrp: number;
  gstRate?: number;
  category: ProductCategory;
  application: DroneApplication;
  stock: number;
  weightGrams?: number;
  badge?: string | null;
  featured?: boolean;
  imageUrl?: string;
  shortDesc: string;
  description: string;
  specs?: Record<string, string>;
  builderSlot?: BuilderSlot | null;
  builderMeta?: BuilderMeta | null;
}

export function createProduct(input: CreateProductInput): Product {
  const db = getDb();
  const baseSlug = slugify(input.name) || `product-${Date.now()}`;
  const existing = db.prepare("SELECT id FROM products WHERE slug = ?").get(baseSlug);
  const slug = existing ? `${baseSlug}-${Math.floor(100 + Math.random() * 900)}` : baseSlug;
  const sku =
    input.sku?.trim() ||
    `PRH-${input.category.slice(0, 3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`;

  const result = db
    .prepare(
      `INSERT INTO products (
        slug, sku, hsn_code, name, brand, supplier_name, supplier_cost,
        price, mrp, gst_rate, category, application, stock, weight_grams,
        rating, review_count, badge, featured, image_url, short_desc,
        description, specs_json, builder_slot, builder_meta_json
      ) VALUES (
        @slug, @sku, @hsnCode, @name, @brand, @supplierName, @supplierCost,
        @price, @mrp, @gstRate, @category, @application, @stock, @weightGrams,
        4.8, 0, @badge, @featured, @imageUrl, @shortDesc,
        @description, @specsJson, @builderSlot, @builderMetaJson
      )`
    )
    .run({
      slug,
      sku,
      hsnCode: input.hsnCode || "8806",
      name: input.name.trim(),
      brand: input.brand.trim(),
      supplierName: input.supplierName.trim(),
      supplierCost: input.supplierCost,
      price: input.price,
      mrp: Math.max(input.mrp, input.price),
      gstRate: input.gstRate ?? 18,
      category: input.category,
      application: input.application,
      stock: input.stock,
      weightGrams: input.weightGrams ?? 0,
      badge: input.badge || null,
      featured: input.featured ? 1 : 0,
      imageUrl: input.imageUrl || "/images/hero-fpv-drone.jpg",
      shortDesc: input.shortDesc.trim(),
      description: input.description.trim(),
      specsJson: JSON.stringify(input.specs || {}),
      builderSlot: input.builderSlot ?? null,
      builderMetaJson: input.builderMeta ? JSON.stringify(input.builderMeta) : null,
    });

  return getProductById(Number(result.lastInsertRowid))!;
}

export function updateProduct(
  id: number,
  patch: Partial<CreateProductInput>
): Product | null {
  const db = getDb();
  const current = getProductById(id);
  if (!current) return null;

  const merged = {
    name: patch.name?.trim() ?? current.name,
    sku: patch.sku?.trim() ?? current.sku,
    hsnCode: patch.hsnCode?.trim() ?? current.hsnCode,
    brand: patch.brand?.trim() ?? current.brand,
    supplierName: patch.supplierName?.trim() ?? current.supplierName,
    supplierCost: patch.supplierCost ?? current.supplierCost,
    price: patch.price ?? current.price,
    mrp: patch.mrp ?? current.mrp,
    gstRate: patch.gstRate ?? current.gstRate,
    category: patch.category ?? current.category,
    application: patch.application ?? current.application,
    stock: patch.stock ?? current.stock,
    weightGrams: patch.weightGrams ?? current.weightGrams,
    badge: patch.badge !== undefined ? patch.badge : current.badge,
    featured: patch.featured !== undefined ? (patch.featured ? 1 : 0) : current.featured ? 1 : 0,
    imageUrl: patch.imageUrl ?? current.imageUrl,
    shortDesc: patch.shortDesc?.trim() ?? current.shortDesc,
    description: patch.description?.trim() ?? current.description,
    specsJson: JSON.stringify(patch.specs ?? current.specs),
    id,
  };

  db.prepare(
    `UPDATE products SET
      name = @name,
      sku = @sku,
      hsn_code = @hsnCode,
      brand = @brand,
      supplier_name = @supplierName,
      supplier_cost = @supplierCost,
      price = @price,
      mrp = @mrp,
      gst_rate = @gstRate,
      category = @category,
      application = @application,
      stock = @stock,
      weight_grams = @weightGrams,
      badge = @badge,
      featured = @featured,
      image_url = @imageUrl,
      short_desc = @shortDesc,
      description = @description,
      specs_json = @specsJson,
      updated_at = datetime('now')
     WHERE id = @id`
  ).run(merged);

  return getProductById(id);
}

export function deleteProduct(id: number): boolean {
  const db = getDb();
  const res = db.prepare("DELETE FROM products WHERE id = ?").run(id);
  return res.changes > 0;
}

// ======================== ORDERS ========================

interface RawOrderRow {
  id: number;
  order_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  company_name: string | null;
  gstin: string | null;
  shipping_address: string;
  city: string;
  state: string;
  pincode: string;
  payment_method: string;
  status: string;
  subtotal: number;
  gst_amount: number;
  shipping_amount: number;
  total_amount: number;
  created_at: string;
}

interface RawOrderItemRow {
  id: number;
  order_id: number;
  product_id: number;
  product_name: string;
  sku: string;
  hsn_code: string;
  unit_price: number;
  supplier_cost: number;
  gst_rate: number;
  quantity: number;
  line_total: number;
}

function hydrateOrder(row: RawOrderRow, db: Database.Database): Order {
  const itemRows = db
    .prepare("SELECT * FROM order_items WHERE order_id = ?")
    .all(row.id) as RawOrderItemRow[];

  const items: OrderItem[] = itemRows.map((i) => ({
    id: i.id,
    orderId: i.order_id,
    productId: i.product_id,
    productName: i.product_name,
    sku: i.sku,
    hsnCode: i.hsn_code,
    unitPrice: i.unit_price,
    supplierCost: i.supplier_cost,
    gstRate: i.gst_rate,
    quantity: i.quantity,
    lineTotal: i.line_total,
  }));

  return {
    id: row.id,
    orderNumber: row.order_number,
    customerName: row.customer_name,
    customerEmail: row.customer_email,
    customerPhone: row.customer_phone,
    companyName: row.company_name,
    gstin: row.gstin,
    shippingAddress: row.shipping_address,
    city: row.city,
    state: row.state,
    pincode: row.pincode,
    paymentMethod: row.payment_method,
    status: row.status as OrderStatus,
    subtotal: row.subtotal,
    gstAmount: row.gst_amount,
    shippingAmount: row.shipping_amount,
    totalAmount: row.total_amount,
    items,
    createdAt: row.created_at,
  };
}

export interface CreateOrderInput {
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  companyName?: string | null;
  gstin?: string | null;
  shippingAddress: string;
  city: string;
  state: string;
  pincode: string;
  paymentMethod: string;
  items: { productId: number; quantity: number }[];
}

export function createOrder(input: CreateOrderInput): Order {
  const db = getDb();

  const tx = db.transaction(() => {
    let inclusiveItemsTotal = 0;
    const resolvedItems: {
      product: Product;
      quantity: number;
      lineTotal: number;
    }[] = [];

    for (const item of input.items) {
      const product = getProductById(item.productId);
      if (!product) {
        throw new Error(`Product ID ${item.productId} not found.`);
      }
      if (item.quantity <= 0) {
        throw new Error(`Invalid quantity for ${product.name}.`);
      }
      if (product.stock < item.quantity) {
        throw new Error(
          `Insufficient stock for ${product.name} (only ${product.stock} left).`
        );
      }
      const lineTotal = product.price * item.quantity;
      inclusiveItemsTotal += lineTotal;
      resolvedItems.push({ product, quantity: item.quantity, lineTotal });
    }

    const shippingAmount =
      inclusiveItemsTotal >= FREE_SHIPPING_THRESHOLD ? 0 : STANDARD_SHIPPING_FEE;
    const totalAmount = inclusiveItemsTotal + shippingAmount;
    const gst = calculateGstBreakdown(inclusiveItemsTotal, 18);

    const orderNumber = `PRH-${new Date().getFullYear()}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;

    const orderRes = db
      .prepare(
        `INSERT INTO orders (
          order_number, customer_name, customer_email, customer_phone,
          company_name, gstin, shipping_address, city, state, pincode,
          payment_method, status, subtotal, gst_amount, shipping_amount, total_amount
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed', ?, ?, ?, ?)`
      )
      .run(
        orderNumber,
        input.customerName.trim(),
        input.customerEmail.trim(),
        input.customerPhone.trim(),
        input.companyName?.trim() || null,
        input.gstin?.trim().toUpperCase() || null,
        input.shippingAddress.trim(),
        input.city.trim(),
        input.state.trim(),
        input.pincode.trim(),
        input.paymentMethod.trim(),
        gst.taxableValue,
        gst.gstAmount,
        shippingAmount,
        totalAmount
      );

    const orderId = Number(orderRes.lastInsertRowid);

    const insertItem = db.prepare(
      `INSERT INTO order_items (
        order_id, product_id, product_name, sku, hsn_code,
        unit_price, supplier_cost, gst_rate, quantity, line_total
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    const decrementStock = db.prepare(
      "UPDATE products SET stock = stock - ?, updated_at = datetime('now') WHERE id = ?"
    );

    for (const r of resolvedItems) {
      insertItem.run(
        orderId,
        r.product.id,
        r.product.name,
        r.product.sku,
        r.product.hsnCode,
        r.product.price,
        r.product.supplierCost,
        r.product.gstRate,
        r.quantity,
        r.lineTotal
      );
      decrementStock.run(r.quantity, r.product.id);
    }

    const row = db
      .prepare("SELECT * FROM orders WHERE id = ?")
      .get(orderId) as RawOrderRow;
    return hydrateOrder(row, db);
  });

  return tx();
}

export function getOrders(): Order[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM orders ORDER BY id DESC")
    .all() as RawOrderRow[];
  return rows.map((r) => hydrateOrder(r, db));
}

export function getOrderByNumber(orderNumber: string): Order | null {
  const db = getDb();
  const row = db
    .prepare("SELECT * FROM orders WHERE order_number = ?")
    .get(orderNumber) as RawOrderRow | undefined;
  return row ? hydrateOrder(row, db) : null;
}

export function updateOrderStatus(id: number, status: OrderStatus): Order | null {
  const db = getDb();
  db.prepare("UPDATE orders SET status = ? WHERE id = ?").run(status, id);
  const row = db
    .prepare("SELECT * FROM orders WHERE id = ?")
    .get(id) as RawOrderRow | undefined;
  return row ? hydrateOrder(row, db) : null;
}

// ======================== B2B RFQs ========================

interface RawRfqRow {
  id: number;
  rfq_number: string;
  company_name: string;
  contact_name: string;
  email: string;
  phone: string;
  gstin: string | null;
  application: string;
  quantity: string;
  budget_range: string;
  requirements: string;
  status: string;
  created_at: string;
}

function mapRfq(row: RawRfqRow): RfqRequest {
  return {
    id: row.id,
    rfqNumber: row.rfq_number,
    companyName: row.company_name,
    contactName: row.contact_name,
    email: row.email,
    phone: row.phone,
    gstin: row.gstin,
    application: row.application,
    quantity: row.quantity,
    budgetRange: row.budget_range,
    requirements: row.requirements,
    status: row.status as RfqStatus,
    createdAt: row.created_at,
  };
}

export interface CreateRfqInput {
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  gstin?: string | null;
  application: string;
  quantity: string;
  budgetRange: string;
  requirements: string;
}

export function createRfq(input: CreateRfqInput): RfqRequest {
  const db = getDb();
  const rfqNumber = `RFQ-${new Date().getFullYear()}-${Math.floor(
    1000 + Math.random() * 9000
  )}`;

  const res = db
    .prepare(
      `INSERT INTO rfq_requests (
        rfq_number, company_name, contact_name, email, phone, gstin,
        application, quantity, budget_range, requirements, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'new')`
    )
    .run(
      rfqNumber,
      input.companyName.trim(),
      input.contactName.trim(),
      input.email.trim(),
      input.phone.trim(),
      input.gstin?.trim().toUpperCase() || null,
      input.application.trim(),
      input.quantity.trim(),
      input.budgetRange.trim(),
      input.requirements.trim()
    );

  const row = db
    .prepare("SELECT * FROM rfq_requests WHERE id = ?")
    .get(Number(res.lastInsertRowid)) as RawRfqRow;
  return mapRfq(row);
}

export function getRfqs(): RfqRequest[] {
  const db = getDb();
  const rows = db
    .prepare("SELECT * FROM rfq_requests ORDER BY id DESC")
    .all() as RawRfqRow[];
  return rows.map(mapRfq);
}

export function updateRfqStatus(id: number, status: RfqStatus): RfqRequest | null {
  const db = getDb();
  db.prepare("UPDATE rfq_requests SET status = ? WHERE id = ?").run(status, id);
  const row = db
    .prepare("SELECT * FROM rfq_requests WHERE id = ?")
    .get(id) as RawRfqRow | undefined;
  return row ? mapRfq(row) : null;
}

// ======================== ADMIN ANALYTICS ========================

export function getAdminStats(): AdminStats {
  const db = getDb();
  const revRow = db
    .prepare(
      "SELECT COALESCE(SUM(total_amount), 0) as rev, COUNT(*) as cnt FROM orders WHERE status != 'cancelled'"
    )
    .get() as { rev: number; cnt: number };

  const profitRow = db
    .prepare(
      `SELECT COALESCE(SUM((oi.unit_price - oi.supplier_cost) * oi.quantity), 0) as profit
       FROM order_items oi
       JOIN orders o ON o.id = oi.order_id
       WHERE o.status != 'cancelled'`
    )
    .get() as { profit: number };

  const prodRow = db
    .prepare("SELECT COUNT(*) as total, SUM(CASE WHEN stock <= 5 THEN 1 ELSE 0 END) as low FROM products")
    .get() as { total: number; low: number | null };

  const rfqRow = db
    .prepare("SELECT COUNT(*) as pending FROM rfq_requests WHERE status IN ('new', 'quoted')")
    .get() as { pending: number };

  return {
    totalRevenue: Math.round(revRow.rev),
    estimatedProfit: Math.round(profitRow.profit),
    totalOrders: revRow.cnt,
    totalProducts: prodRow.total,
    lowStockCount: prodRow.low ?? 0,
    pendingRfqs: rfqRow.pending,
    categoryCounts: getCategoryCounts(),
  };
}
