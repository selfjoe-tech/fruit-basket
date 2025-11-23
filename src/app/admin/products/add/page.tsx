// app/admin/products/add/page.tsx
import ProductBatchForm from "@/app/components/admin/(dashboard)/products/ProductBatchForm";
import { listCategories } from "@/app/lib/actions/dashboard-info/product";

export default async function AddProductPage() {
  const categories = await listCategories();
  const categoriesMap = categories.map((c: any) => ({ label: c.name, value: c.id }));

  return (
    <div className="p-4 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">Add multiple products</h1>
      <ProductBatchForm categories={categoriesMap} />
    </div>
  );
}
