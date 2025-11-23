// app/admin/products/[id]/page.tsx
import ProductEditForm from "@/app/components/admin/(dashboard)/products/product-edit-form";
import { BackButton } from "@/app/components/admin/ui/buttons";
import { listCategories, getProductById } from "@/app/lib/actions/dashboard-info/product";
import { Suspense } from "react";
import ProductFormSkeleton from "@/app/components/skeletons/ProductFormSkeleton";

type Props = {
  params: Promise<{ id: string }>; // Next may pass params as a Promise
};

export default async function EditProductPage({ params }: Props) {
  // IMPORTANT: await params before using
  const { id } = await params;

  // server-side fetch product & categories
  const [product, categories] = await Promise.all([getProductById(id), listCategories()]);

  
  if (!product) {
    // handle not found (simple)
    return <div className="p-4">Product not found</div>;
  }

  const categoriesMap = categories.map((c: any) => ({ label: c.name, value: c.id }));

  return (
    <div className="p-4 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <BackButton name="Edit Product" />
      </div>

      <Suspense fallback={<ProductFormSkeleton />}>
        {/* ProductEditForm is the client component that you already have */}
        <ProductEditForm product={product} categories={categoriesMap} />
      </Suspense>
    </div>
  );
}
