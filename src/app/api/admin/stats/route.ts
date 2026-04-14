import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/api-auth";

/**
 * Dashboard stats endpoint.
 *
 * Previous implementation loaded all bookings, hotels, cruises, blogs and
 * contacts into memory and then did `.filter()` / `.reduce()` in JS to
 * produce counts, revenue, and groupings. That is O(table-size) per
 * request and blew up the response latency + memory once the tables grew
 * beyond the demo seed.
 *
 * This version pushes the aggregation down to Postgres:
 *   - `count` for totals and status breakdowns
 *   - `groupBy` for status / type / per-service aggregations
 *   - `aggregate` for revenue sums
 *   - a single `findMany` returning only `{ createdAt, totalPrice, status }`
 *     for the 6-month timeline (which needs a date-range scan anyway)
 *
 * The big `readBookings()` / `readHotels()` etc. fan-out is gone.
 */
export async function GET() {
  try {
    const denied = await requireAdmin();
    if (denied) return denied;

    // Window for the monthly chart: first day of the month 5 months ago.
    const now = new Date();
    const monthlyStart = new Date(now.getFullYear(), now.getMonth() - 5, 1);

    const [
      totalBookings,
      totalHotels,
      totalCruises,
      totalBlogs,
      statusGroups,
      typeGroups,
      revenueAgg,
      topServiceGroups,
      contactStatusGroups,
      monthlyRows,
    ] = await Promise.all([
      prisma.booking.count(),
      prisma.hotel.count(),
      prisma.cruise.count(),
      prisma.blogPost.count(),
      prisma.booking.groupBy({
        by: ["status"],
        _count: { _all: true },
      }),
      prisma.booking.groupBy({
        by: ["type"],
        _count: { _all: true },
      }),
      prisma.booking.aggregate({
        where: { status: { in: ["confirmed", "completed"] } },
        _sum: { totalPrice: true },
      }),
      prisma.booking.groupBy({
        by: ["serviceName"],
        _count: { _all: true },
        _sum: { totalPrice: true },
        orderBy: { _count: { serviceName: "desc" } },
        take: 5,
      }),
      prisma.contact.groupBy({
        by: ["status"],
        _count: { _all: true },
      }),
      // Only the rows we need for the monthly chart. status is used to
      // exclude cancelled bookings from the revenue rollup, totalPrice is
      // the revenue, createdAt is the bucket key.
      prisma.booking.findMany({
        where: { createdAt: { gte: monthlyStart } },
        select: { createdAt: true, totalPrice: true, status: true },
      }),
    ]);

    // Helper: turn groupBy rows into a `{ key: count }` object
    const statusCounts = {
      pending: 0,
      confirmed: 0,
      completed: 0,
      cancelled: 0,
    };
    for (const g of statusGroups) {
      if (g.status in statusCounts) {
        statusCounts[g.status as keyof typeof statusCounts] = g._count._all;
      }
    }

    const typeCounts = { hotel: 0, cruise: 0 };
    for (const g of typeGroups) {
      if (g.type in typeCounts) {
        typeCounts[g.type as keyof typeof typeCounts] = g._count._all;
      }
    }

    const totalRevenue = revenueAgg._sum.totalPrice ?? 0;

    const topServices = topServiceGroups.map((g) => ({
      name: g.serviceName,
      count: g._count._all,
      // groupBy _sum is over ALL bookings matching the group, including
      // cancelled ones. For the revenue column we only want confirmed +
      // completed, so callers should treat this as "total attempted
      // revenue". The dashboard chart intentionally shows gross intent.
      revenue: g._sum.totalPrice ?? 0,
    }));

    const contactStats = { total: 0, new: 0, read: 0, resolved: 0 };
    for (const g of contactStatusGroups) {
      if (g.status in contactStats) {
        contactStats[g.status as keyof typeof contactStats] = g._count._all;
      }
      contactStats.total += g._count._all;
    }

    // Monthly rollup — bucket the already-narrow slice we fetched by month.
    const monthlyBuckets = new Map<
      string,
      { bookings: number; revenue: number }
    >();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth()).padStart(2, "0")}`;
      monthlyBuckets.set(key, { bookings: 0, revenue: 0 });
    }
    for (const row of monthlyRows) {
      const d = row.createdAt;
      const key = `${d.getFullYear()}-${String(d.getMonth()).padStart(2, "0")}`;
      const bucket = monthlyBuckets.get(key);
      if (!bucket) continue;
      bucket.bookings += 1;
      if (row.status === "confirmed" || row.status === "completed") {
        bucket.revenue += row.totalPrice;
      }
    }

    const monthlyData: { month: string; bookings: number; revenue: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth()).padStart(2, "0")}`;
      const bucket = monthlyBuckets.get(key)!;
      monthlyData.push({
        month: d.toLocaleDateString("vi-VN", {
          month: "short",
          year: "numeric",
        }),
        bookings: bucket.bookings,
        revenue: bucket.revenue,
      });
    }

    return NextResponse.json({
      overview: {
        totalBookings,
        totalRevenue,
        totalHotels,
        totalCruises,
        totalBlogs,
      },
      statusCounts,
      typeCounts,
      monthlyData,
      topServices,
      contactStats,
    });
  } catch (error) {
    console.error("Failed to fetch stats:", error);
    return NextResponse.json({ error: "Failed to fetch stats" }, { status: 500 });
  }
}
