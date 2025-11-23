// app/admin/products/page.tsx
import ProductListPage from "@/app/components/admin/(dashboard)/products/product-list";
import {
  listCategories,
  listProductsPaged,
} from "@/app/lib/actions/dashboard-info/product";
import { Category, Product } from "@/app/definitions/product";
import { Suspense } from "react";
import ProductListSkeleton from "@/app/components/skeletons/ProductListSkeleton";

type Props = {
  // searchParams may be a Promise in some Next.js runtimes so we'll accept either
  searchParams?: Record<string, any> | Promise<Record<string, any> | undefined>;
};

export default async function ProductsPage({ searchParams }: Props) {
  // IMPORTANT: unwrap searchParams which can be a Promise in Next.js
  const sp = await Promise.resolve(searchParams);

  // read page & pageSize from URL, defaults:
  const pageParam = Array.isArray(sp?.page) ? sp.page[0] : sp?.page;
  const pageSizeParam = Array.isArray(sp?.pageSize) ? sp.pageSize[0] : sp?.pageSize;

  const page = Number(pageParam) > 0 ? Number(pageParam) : 1;
  const pageSize = Number(pageSizeParam) > 0 ? Number(pageSizeParam) : 10;

  // fetch page from DB + categories
  const [productsPaged, categories]: [{ items: Product[]; total: number }, Category[]] =
    await Promise.all([listProductsPaged(page, pageSize), listCategories()]);

  const categoriesMap = categories.map((c) => ({
    label: c.name,
    value: c.id,
  }));

  return (
    <Suspense fallback={<ProductListSkeleton />}>
      <ProductListPage
        cats={categoriesMap}
        initialItems={productsPaged.items}
        total={productsPaged.total}
        initialPage={page}
        initialPageSize={pageSize}
      />
    </Suspense>
  );
}
