"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useStore } from "@/components/StoreProvider";
import { Badge, Button, Card, EmptyState, PageHeader, Stat, tableCell, tableHead, useNow } from "@/components/admin/ui";
import { formatInr, formatOrderDate, orderStatusLabel } from "@/lib/format";
import { codeStatus } from "@/lib/wholesale";
import type { Order } from "@/lib/types";

const isWholesaleOrder = (o: Order) => o.channel === "wholesale";
const counts = (o: Order) => o.status !== "CANCELLED" && o.paymentStatus !== "FAILED";

export default function AdminDashboardPage() {
  const { orders, allProducts, accessCodes, settings } = useStore();
  const now = useNow(5000);

  const stats = useMemo(() => {
    const valid = orders.filter(counts);
    const retail = valid.filter((o) => !isWholesaleOrder(o));
    const wholesale = valid.filter(isWholesaleOrder);
    const sum = (list: Order[]) => list.reduce((s, o) => s + o.totalAmount, 0);
    const lowStock = allProducts.flatMap((p) =>
      p.colors
        .filter((c) => c.stock <= 10)
        .map((c) => ({ product: p.name, colour: c.colorName, stock: c.stock }))
    );
    return {
      retailRevenue: sum(retail),
      wholesaleRevenue: sum(wholesale),
      retailOrders: retail.length,
      wholesaleOrders: wholesale.length,
      lowStock,
    };
  }, [orders, allProducts]);

  const activeCodes = accessCodes.filter((c) => codeStatus(c, now) === "ACTIVE").length;
  const total = stats.retailRevenue + stats.wholesaleRevenue || 1;

  // Last 7 order days, retail vs wholesale revenue.
  const days = useMemo(() => {
    const valid = orders.filter(counts);
    const keys = Array.from(new Set(valid.map((o) => o.createdAt.slice(0, 10)))).sort();
    return keys.slice(-7).map((day) => {
      const dayOrders = valid.filter((o) => o.createdAt.startsWith(day));
      return {
        day,
        retail: dayOrders.filter((o) => !isWholesaleOrder(o)).reduce((s, o) => s + o.totalAmount, 0),
        wholesale: dayOrders.filter(isWholesaleOrder).reduce((s, o) => s + o.totalAmount, 0),
      };
    });
  }, [orders]);
  const maxDay = Math.max(1, ...days.map((d) => d.retail + d.wholesale));

  const recent = [...orders]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 6);

  const wholesaleProducts = allProducts.filter((p) => p.channel && p.channel !== "retail").length;

  return (
    <div className="max-w-6xl">
      <PageHeader
        title="Dashboard"
        subtitle="Retail and wholesale on one catalogue and one stock count."
        actions={
          <>
            <Link href="/admin/codes">
              <Button>Generate wholesale code</Button>
            </Link>
            <Link href="/admin/products">
              <Button variant="outline">Manage products</Button>
            </Link>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Stat
          label="Retail revenue"
          value={formatInr(stats.retailRevenue)}
          hint={`${stats.retailOrders} orders`}
        />
        <Stat
          label="Wholesale revenue"
          value={formatInr(stats.wholesaleRevenue)}
          hint={`${stats.wholesaleOrders} orders`}
        />
        <Stat
          label="Active access codes"
          value={String(activeCodes)}
          hint={`Valid ${settings.wholesale.codeValidityMinutes} min, single use`}
        />
        <Stat
          label="Low-stock colours"
          value={String(stats.lowStock.length)}
          hint="10 pieces or fewer"
        />
      </div>

      <div className="mt-4 sm:mt-6 grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        <Card title="Revenue by day" className="lg:col-span-2">
          {days.length === 0 ? (
            <EmptyState>No orders yet.</EmptyState>
          ) : (
            <>
              <div className="flex items-end gap-3 h-44">
                {days.map((d) => {
                  const h = ((d.retail + d.wholesale) / maxDay) * 100;
                  const wShare = d.retail + d.wholesale ? (d.wholesale / (d.retail + d.wholesale)) * 100 : 0;
                  return (
                    <div key={d.day} className="flex-1 flex flex-col items-center justify-end h-full gap-1.5">
                      <div className="w-full max-w-[44px] flex flex-col-reverse" style={{ height: `${h}%` }} title={`${formatInr(d.retail)} retail, ${formatInr(d.wholesale)} wholesale`}>
                        <div className="bg-[#111111] w-full" style={{ height: `${100 - wShare}%` }} />
                        <div className="bg-[#F5C84C] w-full" style={{ height: `${wShare}%` }} />
                      </div>
                      <span className="text-[10px] text-[#71717A]">{formatOrderDate(d.day).slice(0, 6)}</span>
                    </div>
                  );
                })}
              </div>
              <div className="mt-4 flex items-center gap-4 text-xs text-[#555555]">
                <span className="inline-flex items-center gap-1.5"><i className="w-2.5 h-2.5 bg-[#111111] inline-block" />Retail</span>
                <span className="inline-flex items-center gap-1.5"><i className="w-2.5 h-2.5 bg-[#F5C84C] inline-block" />Wholesale</span>
              </div>
            </>
          )}
        </Card>

        <Card title="Channel split">
          <div className="h-3 flex overflow-hidden rounded-full bg-[#EEE]">
            <div className="bg-[#111111]" style={{ width: `${(stats.retailRevenue / total) * 100}%` }} />
            <div className="bg-[#F5C84C]" style={{ width: `${(stats.wholesaleRevenue / total) * 100}%` }} />
          </div>
          <dl className="mt-4 space-y-2.5 text-sm">
            <div className="flex justify-between"><dt className="text-[#555555]">Retail</dt><dd className="font-semibold tabular-nums">{Math.round((stats.retailRevenue / total) * 100)}%</dd></div>
            <div className="flex justify-between"><dt className="text-[#555555]">Wholesale</dt><dd className="font-semibold tabular-nums">{Math.round((stats.wholesaleRevenue / total) * 100)}%</dd></div>
            <div className="flex justify-between border-t border-[#EFEFF1] pt-2.5"><dt className="text-[#555555]">Products on wholesale</dt><dd className="font-semibold tabular-nums">{wholesaleProducts} of {allProducts.length}</dd></div>
            <div className="flex justify-between"><dt className="text-[#555555]">Wholesale minimum</dt><dd className="font-semibold tabular-nums">{formatInr(settings.wholesale.minOrderValue)}</dd></div>
          </dl>
        </Card>
      </div>

      <Card title="Recent orders" className="mt-4 sm:mt-6" padded={false} action={<Link href="/admin/orders" className="text-xs font-semibold underline underline-offset-4">View all</Link>}>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead>
              <tr>
                <th className={tableHead}>Order</th>
                <th className={tableHead}>Customer</th>
                <th className={tableHead}>Channel</th>
                <th className={tableHead}>Status</th>
                <th className={`${tableHead} text-right`}>Total</th>
              </tr>
            </thead>
            <tbody>
              {recent.map((o) => (
                <tr key={o.id}>
                  <td className={tableCell}>
                    <p className="font-medium">{o.orderNumber}</p>
                    <p className="text-xs text-[#71717A]">{formatOrderDate(o.createdAt)}</p>
                  </td>
                  <td className={tableCell}>{o.wholesaleBuyer ?? o.customerName}</td>
                  <td className={tableCell}>
                    {isWholesaleOrder(o) ? <Badge tone="amber">Wholesale</Badge> : <Badge>Retail</Badge>}
                  </td>
                  <td className={tableCell}><Badge tone={o.status === "CANCELLED" ? "red" : o.status === "DELIVERED" ? "green" : "blue"}>{orderStatusLabel(o.status)}</Badge></td>
                  <td className={`${tableCell} text-right tabular-nums font-medium`}>{formatInr(o.totalAmount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {stats.lowStock.length > 0 && (
        <Card title="Low stock" className="mt-4 sm:mt-6" action={<Link href="/admin/inventory" className="text-xs font-semibold underline underline-offset-4">Open inventory</Link>}>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 text-sm">
            {stats.lowStock.slice(0, 8).map((l) => (
              <li key={`${l.product}-${l.colour}`} className="flex justify-between gap-3">
                <span className="truncate">{l.product} · {l.colour}</span>
                <span className={`tabular-nums font-semibold ${l.stock === 0 ? "text-[#9F1D14]" : "text-[#7A5600]"}`}>{l.stock} left</span>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
