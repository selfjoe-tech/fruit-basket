// app/(dashboard)/users/page.tsx
import UsersClient from "@/app/components/admin/(dashboard)/users/users-list";
import { listUsersPaged } from "@/app/lib/actions/dashboard-info/users";
import UsersListSkeleton from "@/app/components/skeletons/UsersListSkeleton";
import { Suspense } from "react";

type Props = { searchParams?: any };

export default async function UsersPage({ searchParams }: Props) {
  const sp = searchParams && typeof searchParams.then === "function" ? await searchParams : searchParams ?? {};

  const pageParam = Array.isArray(sp?.page) ? sp.page[0] : sp?.page;
  const pageSizeParam = Array.isArray(sp?.pageSize) ? sp.pageSize[0] : sp?.pageSize;
  const searchQuery = Array.isArray(sp?.search) ? sp.search[0] : sp?.search;

  const page = Math.max(1, Number(pageParam ?? 1));
  const pageSize = Math.max(1, Number(pageSizeParam ?? 10));

  const { items, total } = await listUsersPaged(page, pageSize, typeof searchQuery === "string" ? searchQuery : undefined);

  return (
    <Suspense fallback={<UsersListSkeleton />}>
      <UsersClient
        initialItems={items}
        total={total}
        initialPage={page}
        initialPageSize={pageSize}
        initialSearch={typeof searchQuery === "string" ? searchQuery : ""}
      />
    </Suspense>
  );
}
