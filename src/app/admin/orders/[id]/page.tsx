// app/(admin)/orders/[id]/page.tsx  (server component)
import { getOrderDetails } from "@/app/lib/actions/dashboard-info/orders";
import UpdateOrderStatus from "@/app/components/UpdateOrderStatus";
import MarkSeenOnView from "@/app/components/markSeenOnView";
import Link from "next/link";
import { OrderChecklist } from "@/app/components/admin/(dashboard)/orders/order-table";

type MaybePromiseParams = { id?: string } | Promise<{ id?: string }>;

export default async function OrderPage({ params }: { params: MaybePromiseParams }) {
  // handle either plain object or Promise
  const resolvedParams = await Promise.resolve(params);
  const id = resolvedParams?.id;

  if (!id) {
    return <div className="p-6 text-red-600">Invalid order id</div>;
  }

  let order;
  try {
    // IMPORTANT: await the data fetching function
    order = await getOrderDetails(id);
        
  } catch (err) {
    console.error("getOrderDetails error:", err);
    return <div className="p-6 text-red-600">Failed to load order</div>;
  }

  if (!order) {
    return <div className="p-6">Order not found</div>;
  }

  return (
    <div className="max-w-5xl mx-auto p-6">
      {/* MarkSeenOnView is client-side and will POST to the mark-seen API */}
      <MarkSeenOnView orderId={order.id} />

      <div className="mb-6">
        <Link href="/orders" className="text-sm text-gray-600 hover:underline">
          ← Back to orders
        </Link>
      </div>

      <div className="bg-white p-6 rounded-lg shadow">
        <div className="flex items-start justify-between mb-4">
          
          <div>
            <h1 className="text-xl font-bold">Order #{order.order_number}</h1>
            <div className="text-sm text-gray-600">{order.date}</div>
            <div className="mt-1 text-sm">Customer: {order.customer}</div>
            <div className="mt-1 text-sm">Address: {order.address}</div>

          </div>

          <div className="text-right">
            <div className="text-sm text-gray-600">Status</div>
            <div className="font-medium mt-1">{order.status}</div>
          </div>
        </div>

        <div className="mb-6">
          <UpdateOrderStatus orderId={order.id} currentStatus={order.status} />
        </div>

        <OrderChecklist order={order}/>
      </div>
    </div>
  );
}
