import { LOW_STOCK_THRESHOLD } from "@/lib/constants";
import {
  lastWeekRange,
  thisWeekRange,
  todayRange,
  yesterdayRange,
  type DateRange,
} from "@/lib/date-ranges";
import { connectToDatabase } from "@/lib/mongodb";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/order-status";
import { getRecentOrders, type OrderRecord } from "@/lib/services/order.service";
import Order from "@/models/Order";
import Product from "@/models/Product";
import RevenueEntry from "@/models/RevenueEntry";
import User from "@/models/User";

export interface RevenueSummary {
  today: number;
  yesterday: number;
  thisWeek: number;
  lastWeek: number;
  total: number;
}

export interface LowStockProduct {
  id: string;
  name: string;
  image: string;
  stock: number;
}

export interface DashboardStats {
  orderCounts: Record<OrderStatus, number>;
  totalOrders: number;
  revenue: RevenueSummary;
  recentOrders: OrderRecord[];
  lowStockProducts: LowStockProduct[];
  totalProducts: number;
  totalUsers: number;
}

// Revenue never comes from counting orders - it is the sum of ledger rows so
// refunds are netted out automatically.
async function sumRevenue(range?: DateRange): Promise<number> {
  const match: Record<string, unknown> = {};
  if (range) {
    match.createdAt = { $gte: range.from, $lt: range.to };
  }

  const [row] = await RevenueEntry.aggregate<{ total: number }>([
    { $match: match },
    { $group: { _id: null, total: { $sum: "$amount" } } },
  ]);

  return row?.total ?? 0;
}

export async function getRevenueSummary(): Promise<RevenueSummary> {
  await connectToDatabase();
  const [today, yesterday, thisWeek, lastWeek, total] = await Promise.all([
    sumRevenue(todayRange()),
    sumRevenue(yesterdayRange()),
    sumRevenue(thisWeekRange()),
    sumRevenue(lastWeekRange()),
    sumRevenue(),
  ]);
  return { today, yesterday, thisWeek, lastWeek, total };
}

export async function getOrderStatusCounts(): Promise<Record<OrderStatus, number>> {
  await connectToDatabase();

  const rows = await Order.aggregate<{ _id: OrderStatus; count: number }>([
    { $group: { _id: "$status", count: { $sum: 1 } } },
  ]);

  const counts = Object.fromEntries(ORDER_STATUSES.map((status) => [status, 0])) as Record<
    OrderStatus,
    number
  >;
  for (const row of rows) {
    if (row._id in counts) {
      counts[row._id] = row.count;
    }
  }
  return counts;
}

export async function getLowStockProducts(limit = 5): Promise<LowStockProduct[]> {
  await connectToDatabase();
  const docs = await Product.find({ isActive: true, stock: { $lte: LOW_STOCK_THRESHOLD } })
    .sort({ stock: 1 })
    .limit(limit)
    .select("name image stock")
    .lean<Array<{ _id: unknown; name: string; image?: string; stock: number }>>();

  return docs.map((doc) => ({
    id: String(doc._id),
    name: doc.name,
    image: doc.image ?? "",
    stock: doc.stock,
  }));
}

export async function getDashboardStats(): Promise<DashboardStats> {
  await connectToDatabase();

  const [orderCounts, revenue, recentOrders, lowStockProducts, totalProducts, totalUsers] =
    await Promise.all([
      getOrderStatusCounts(),
      getRevenueSummary(),
      getRecentOrders(6),
      getLowStockProducts(),
      Product.countDocuments({ isActive: true }),
      User.countDocuments({}),
    ]);

  const totalOrders = Object.values(orderCounts).reduce((sum, count) => sum + count, 0);

  return {
    orderCounts,
    totalOrders,
    revenue,
    recentOrders,
    lowStockProducts,
    totalProducts,
    totalUsers,
  };
}
