// app/shop/[product_name]/page.tsx  (server component)
import { ProductDetail } from "@/app/components/ProductDetail"; // client component
import { getProductByName } from "@/app/lib/actions/dashboard-info/product";
import type { Metadata } from "next";

type ParamsPromise = Promise<{ product_name: string }>;
type Props = { params: ParamsPromise };

// generateMetadata must also unwrap params if it uses them
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { product_name } = await params; // <-- unwrap here
  const product = await getProductByName(product_name);
  return {
    title: `The Fruit Basket | ${product?.name}` || "Product",
    description: product?.description ?? undefined,
    // add open graph etc if you want
  };
}

export default async function ProductPage({ params }: Props) {
  const { product_name } = await params; // <-- unwrap here

  const product = await getProductByName(product_name);

  if (!product) {
    return <div className="p-8">Product not found.</div>;
  }

  // Pass product as plain data to client component
  return (
    <main className="py-8 px-4">
      <div className="py-8 px-4">
        <ProductDetail product={product} />
      </div>
    </main>
  );
}

