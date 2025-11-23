// app/admin/categories/page.tsx
import Categories from "@/app/components/admin/(dashboard)/categories/categories";
import { listCategoriesPaged } from "@/app/lib/actions/dashboard-info/category";
import CategoriesSkeleton from "@/app/components/skeletons/CategoriesSkeleton"; // skeleton fallback
import { Suspense } from "react";

type Props = {
  // searchParams might actually be a Promise in some Next setups,
  // so keep the typing loose and handle both cases at runtime.
  searchParams?: any;
};

export default async function CategoriesPage({ searchParams }: Props) {
  // unwrap searchParams if it's a Promise (safe for both shapes)
  const sp = searchParams && typeof (searchParams as any).then === "function"
    ? await searchParams
    : searchParams ?? {};

  // now read values from the unwrapped object
  const pageParam = Array.isArray(sp?.page) ? sp?.page[0] : sp?.page;
  const pageSizeParam = Array.isArray(sp?.pageSize) ? sp?.pageSize[0] : sp?.pageSize;
  const searchQuery = Array.isArray(sp?.search) ? sp?.search[0] : sp?.search;

  const page = Math.max(1, Number(pageParam ?? 1));
  const pageSize = Math.max(1, Number(pageSizeParam ?? 10)); // default 10 per page

  // server-side fetch (paged)
  const { items, total } = await listCategoriesPaged(
    page,
    pageSize,
    typeof searchQuery === "string" ? searchQuery : undefined
  );

  return (
    <Suspense fallback={<CategoriesSkeleton />}>
      <Categories
        initialItems={items}
        total={total}
        initialPage={page}
        initialPageSize={pageSize}
        initialSearch={typeof searchQuery === "string" ? searchQuery : ""}
      />
    </Suspense>
  );
}
