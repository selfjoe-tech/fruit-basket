// app/orders/[order_number]/page.tsx
import React from "react";
import { supabase } from "@/app/lib/supabaseClient";
import type { Metadata } from "next";
import Link from "next/link";

type Props = { params: Promise<{ orders_number: number }> };



/**
 * Ensure image_url is always returned as an array (even if DB returns a string)
 */
function ensureImageArray(imageField: any): string[] {
  if (!imageField) return [];
  if (Array.isArray(imageField)) return imageField;
  // if supabase sometimes returns JSON string
  try {
    const parsed = JSON.parse(imageField);
    if (Array.isArray(parsed)) return parsed;
  } catch (e) {
    // ignore parse errors
  }
  return [String(imageField)];
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { orders_number } = await params;
  const orderNumber = orders_number
      console.log("orderNumber in page----->", orderNumber)


  try {
    const { data: order } = await supabase
      .from("orders")
      .select("id, order_number, status, total, name")
      .eq("id", orderNumber)
      .maybeSingle();

    return {
      title: order ? `Order ${order.order_number} — Success` : "Order not found",
      description: order ? `Order ${order.order_number} for ${order.name}` : "Order not found",
    };
  } catch {
    return { title: "Order", description: "Order details" };
  }
}

export default async function OrderPage({ params }: Props) {
  const { orders_number } = await params;
     // defensive, but the router will supply order_number
  // prefer params.order_number
  const onumber = orders_number;

  
    console.log("onumber in page----->", onumber)


  // fetch order
  const { data: order, error: orderError } = await supabase
    .from("orders")
    .select("id, order_number, status, total, name, phoneNumber, alternate_number, address, created_at")
    .eq("id", onumber)
    .maybeSingle();

  if (orderError) {
    console.error("Error fetching order:", orderError);
    return (
      <main className="max-w-3xl mx-auto p-8">
        <h1 className="text-xl font-semibold">Order lookup failed</h1>
        <p className="mt-2 text-sm text-red-600">Unable to fetch order. Try again later.</p>
      </main>
    );
  }

  if (!order) {
    return (
      <main className="max-w-3xl mx-auto p-8">
        <h1 className="text-xl font-semibold">Order not found</h1>
        <p className="mt-2 text-sm text-gray-600">We couldn't find an order with number <strong>{onumber}</strong>.</p>
        <div className="mt-4">
          <Link href="/" className="text-sm text-emerald-600 hover:underline">Return to shop</Link>
        </div>
      </main>
    );
  }

  // fetch items for this order
  const { data: orderItems, error: itemsError } = await supabase
    .from("orders_items")
    .select("id, product_id, quantity")
    .eq("order_id", order.id);

    console.log(order.id, "<----------- order.id")

    console.log(orderItems, "<--------------orderItems")
    

  if (itemsError) {
    console.error("Error fetching order items:", itemsError);
  }

  const productIds = (orderItems || [])
  .map((it: any) => it.product_id ?? it.productId)
  .filter(Boolean)
  .map((id: any) => String(id)); // <-- important: force to string

console.log(productIds, "<------------ productIds");

// unique string IDs (avoid duplicates)
const uniqueIds = Array.from(new Set(productIds));

const productsMap = new Map<string, any>();

if (uniqueIds.length > 0) {
  const { data: products, error } = await supabase
    .from("products")
    .select("id, name, price, image_url")
    .in("id", uniqueIds);

  if (error) {
    console.error("Failed fetching products:", error);
    // handle error if needed
  } else {
    (products || []).forEach((p: any) => {
      // key as string (works for both UUIDs and numeric ids)
      productsMap.set(String(p.id), {
        ...p,
        images: ensureImageArray(p.image_url),
      });
    });
  }
}

// Now build items for render — use string keys for lookup
const itemsForRender = (orderItems || []).map((it: any) => {
  const pid = String(it.product_id ?? it.productId); // string product id
  const prod = productsMap.get(pid);

  return {
    id: it.id,
    productId: pid,
    name: prod?.name ?? it.name ?? "Unknown",
    unitPrice: prod?.price ?? it.unitPrice ?? 0,
    quantity: it.quantity ?? 0,
    subtotal: (prod?.price ?? it.unitPrice ?? 0) * (it.quantity ?? 0),
    images: prod?.images ?? ensureImageArray(it.image_url ?? it.image),
  };
});

console.log(itemsForRender, "<------------ itemsForRender");
console.log(productsMap, "<---------- productsMap");


  const formattedTotal = new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "ZAR",
    minimumFractionDigits: 2,
  }).format(Number(order.total || 0));

  // try to parse address if stored as JSON string
  let parsedAddress: any = null;
  if (order.address) {
    try {
      parsedAddress = typeof order.address === "string" ? JSON.parse(order.address) : order.address;
    } catch {
      parsedAddress = order.address;
    }
  }

  return (
    <main className="max-w-4xl mx-auto p-8">
      <div className="bg-white rounded-xl shadow-sm p-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold">Order successful</h1>
            <p className="text-sm text-gray-600 mt-1">Order <span className="font-mono text-sm">{order.order_number}</span> was created successfully.</p>
            <p className="mt-3 text-sm text-gray-700">We have sent a confirmation — check WhatsApp at <strong>{order.phoneNumber}</strong> for next steps.</p>
          </div>

          <div className="text-right">
            <div className="text-xs text-gray-500">Placed</div>
            <div className="text-sm font-medium">{new Date(order.created_at).toLocaleString()}</div>
            <div className="mt-2 inline-flex items-center gap-2 px-3 py-1 rounded-full text-sm font-medium"
                 style={{ background: order.status === "pending" ? "#FEF3C7" : order.status === "completed" ? "#D1FAE5" : "#E6E6E6" }}>
              {order.status}
            </div>
          </div>
        </div>

        {/* Order summary */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2">
            <h2 className="text-lg font-semibold">Items</h2>
            <div className="mt-3 divide-y divide-gray-100">
              {itemsForRender.length === 0 ? (
                <p className="text-sm text-gray-500 py-4">No items found for this order.</p>
              ) : (
                itemsForRender.map((it) => (
                  <div key={it.id} className="flex items-center justify-between py-3">
                    <div className="flex items-center gap-3">
                      {it.images[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={it.images[0]} alt={it.name} className="w-16 h-16 object-cover rounded-md border" />
                      ) : (
                        <div className="w-16 h-16 flex items-center justify-center bg-gray-100 rounded-md border text-sm text-gray-500">
                          Img
                        </div>
                      )}
                      <div>
                        <div className="font-medium">{it.name}</div>
                        <div className="text-xs text-gray-600">Qty: {it.quantity}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">{new Intl.NumberFormat(undefined, { style: "currency", currency: "ZAR" }).format(it.subtotal)}</div>
                      <div className="text-xs text-gray-500">Unit: {new Intl.NumberFormat(undefined, { style: "currency", currency: "ZAR" }).format(it.unitPrice)}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <aside className="bg-gray-50 rounded-md p-4">
            <h3 className="text-sm text-gray-600">Order details</h3>
            <div className="mt-3 space-y-2 text-sm text-gray-800">
              <div><span className="text-gray-500">Order #</span> <div className="font-medium">{order.order_number}</div></div>
              <div><span className="text-gray-500">Name</span> <div className="font-medium">{order.name}</div></div>
              <div><span className="text-gray-500">Phone</span> <div className="font-medium">{order.phoneNumber}</div></div>
              {parsedAddress && (
                <div>
                  <span className="text-gray-500">Address</span>
                  <div className="font-medium">
                    {parsedAddress.line1 ?? parsedAddress.street ?? JSON.stringify(parsedAddress)}
                    {parsedAddress.city ? `, ${parsedAddress.city}` : ""}
                  </div>
                </div>
              )}
              <div>
                <span className="text-gray-500">Total</span>
                <div className="font-semibold text-lg">{formattedTotal}</div>
              </div>
            </div>

            <div className="mt-4">
              <Link href="/" className="inline-block w-full text-center rounded-md px-4 py-2 bg-emerald-600 text-white">
                Continue shopping
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </main>
  );
}
