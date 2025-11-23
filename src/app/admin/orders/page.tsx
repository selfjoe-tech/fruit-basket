// app/(admin)/orders/page.tsx  (your existing page)
import { listAllOrders } from "@/app/lib/actions/dashboard-info/orders";
import OrdersList from "@/app/components/admin/(dashboard)/orders/orders-list";
import { OrdersTableSkeleton } from "@/app/components/skeletons/OrdersTableSkeleton";
import { Suspense } from "react";
export const revalidate = 0;

export default async function AdminOrdersPage() {
  const { orders, total } = await listAllOrders({ page: 1, pageSize: 5 });

  return (
    <Suspense fallback={<OrdersTableSkeleton />}>
      {/* pass the initial batch so client loads instantly */}
      <OrdersList orders={orders} initialTotal={total} />
    </Suspense>
  );
}
