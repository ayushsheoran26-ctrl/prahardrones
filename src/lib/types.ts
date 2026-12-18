export type ProductCategory =
  | "rtf-drones"
  | "frames"
  | "motors"
  | "electronics"
  | "fpv-gear"
  | "radios"
  | "batteries"
  | "propellers"
  | "tools";

export type DroneApplication =
  | "fpv-freestyle"
  | "agriculture"
  | "mapping-survey"
  | "long-range"
  | "universal";

export type BuilderSlot =
  | "frame"
  | "motors"
  | "stack"
  | "fpv"
  | "radio"
  | "battery"
  | "props";

export interface BuilderMeta {
  frameSizeInch?: number;
  kv?: number;
  cellMin?: number;
  cellMax?: number;
  escAmps?: number;
  motorDrawAmps?: number;
  propSizeInch?: number;
  mah?: number;
  cells?: number;
  protocol?: string;
  thrustPerMotorGrams?: number;
}

export interface Product {
  id: number;
  slug: string;
  sku: string;
  hsnCode: string;
  name: string;
  brand: string;
  supplierName: string;
  supplierCost: number;
  price: number;
  mrp: number;
  gstRate: number;
  category: ProductCategory;
  application: DroneApplication;
  stock: number;
  weightGrams: number;
  rating: number;
  reviewCount: number;
  badge: string | null;
  featured: boolean;
  imageUrl: string;
  shortDesc: string;
  description: string;
  specs: Record<string, string>;
  builderSlot: BuilderSlot | null;
  builderMeta: BuilderMeta | null;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  productId: number;
  slug: string;
  sku: string;
  hsnCode: string;
  name: string;
  brand: string;
  price: number;
  mrp: number;
  gstRate: number;
  imageUrl: string;
  stock: number;
  quantity: number;
}

export type OrderStatus =
  | "confirmed"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface OrderItem {
  id: number;
  orderId: number;
  productId: number;
  productName: string;
  sku: string;
  hsnCode: string;
  unitPrice: number;
  supplierCost: number;
  gstRate: number;
  quantity: number;
  lineTotal: number;
}

export interface Order {
  id: number;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  companyName: string | null;
  gstin: string | null;
  shippingAddress: string;
  city: string;
  state: string;
  pincode: string;
  paymentMethod: string;
  status: OrderStatus;
  subtotal: number;
  gstAmount: number;
  shippingAmount: number;
  totalAmount: number;
  items: OrderItem[];
  createdAt: string;
}

export type RfqStatus = "new" | "quoted" | "approved" | "closed";

export interface RfqRequest {
  id: number;
  rfqNumber: string;
  companyName: string;
  contactName: string;
  email: string;
  phone: string;
  gstin: string | null;
  application: string;
  quantity: string;
  budgetRange: string;
  requirements: string;
  status: RfqStatus;
  createdAt: string;
}

export interface AdminStats {
  totalRevenue: number;
  estimatedProfit: number;
  totalOrders: number;
  totalProducts: number;
  lowStockCount: number;
  pendingRfqs: number;
  categoryCounts: Record<string, number>;
}
