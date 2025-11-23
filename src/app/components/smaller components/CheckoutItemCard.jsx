import Image from "next/image";
import { FiMinus, FiPlus, FiTrash2 } from "react-icons/fi";
import { useMemo } from "react";


export function CheckoutItemCard({ item, onQtyChange, onRemove }) {
  const priceFmt = useMemo(() => {
    return new Intl.NumberFormat(undefined, { style: "currency", currency: "USD" }).format(item.price);
  }, [item.price]);

  return (
    <div className="flex gap-4 bg-gray-50 rounded-xl p-3 items-start shadow-sm">
      <div className="relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-white">
        <Image src={item.image || "/products/placeholder.png"} alt={item.name} width={160} height={160} className="object-cover" />
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h4 className="text-base font-semibold text-gray-900 line-clamp-2">{item.name}</h4>
            <p className="text-sm text-gray-500 mt-1">{item.weight}</p>
          </div>

          <div className="text-base font-bold text-gray-900">{priceFmt}</div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => onQtyChange(item.id, Math.max(1, (item.quantity || 1) - 1))}
              aria-label={`Decrease quantity for ${item.name}`}
              className="p-2 rounded-md bg-white border hover:bg-gray-100 transition"
            >
              <FiMinus className="w-4 h-4" />
            </button>

            <div className="px-4 py-2 border rounded-md text-base font-medium bg-white">{item.quantity || 1}</div>

            <button
              onClick={() => onQtyChange(item.id, (item.quantity || 1) + 1)}
              aria-label={`Increase quantity for ${item.name}`}
              className="p-2 rounded-md bg-white border hover:bg-gray-100 transition"
            >
              <FiPlus className="w-4 h-4" />
            </button>
          </div>

          <div className="flex items-center gap-3">
            <button onClick={() => onRemove(item.id)} aria-label={`Remove ${item.name}`} className="text-sm text-rose-600 hover:underline flex items-center gap-2">
              <FiTrash2 className="w-4 h-4" /> Remove
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}