// app/(dashboard)/users/[id]/page.tsx
import UserDetailClient from "@/app/components/admin/(dashboard)/users/user-detail-client";
import { getUserWithOrdersPaged } from "@/app/lib/actions/dashboard-info/users";
import { Suspense } from "react";
import UserDetailSkeleton from "@/app/components/skeletons/UserDetailSkeleton";

type Props = { params: Promise <{ id: string }>; searchParams?: any };

export default async function UserDetailPage({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = searchParams && typeof searchParams.then === "function" ? await searchParams : searchParams ?? {};

  const pageParam = Array.isArray(sp?.page) ? sp.page[0] : sp?.page;
  const pageSizeParam = Array.isArray(sp?.pageSize) ? sp.pageSize[0] : sp?.pageSize;
  const searchQuery = Array.isArray(sp?.search) ? sp.search[0] : sp?.search;

  const page = Math.max(1, Number(pageParam ?? 1));
  const pageSize = Math.max(1, Number(pageSizeParam ?? 10));

  const { user, orders, totalOrdersCount, totalSpend } = await getUserWithOrdersPaged(
    id,
    page,
    pageSize,
    typeof searchQuery === "string" ? searchQuery : undefined
  );

  // user + orders shape matches client expectation with some renames
  const clientUser = {
    id: user.id,
    name: user.name,
    phoneNumber: user.phoneNumber,
    createdAt: user.createdAt,
    orders,
    totalOrdersCount,
    totalSpend,
  };

  return (
    <Suspense fallback={<UserDetailSkeleton />}>
      <UserDetailClient
        user={clientUser}
        initialPage={page}
        initialPageSize={pageSize}
        initialSearch={typeof searchQuery === "string" ? searchQuery : ""}
      />
    </Suspense>
  );
}
