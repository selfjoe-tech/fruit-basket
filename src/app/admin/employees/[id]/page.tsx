import EmployeeDetailClient from "@/app/components/admin/(dashboard)/employees/[id]/EmployeeDetailClient";
import { getEmployeeWithOrdersPaged } from "@/app/lib/actions/dashboard-info/employees";
import { Suspense } from "react";
import UserDetailSkeleton from "@/app/components/skeletons/UserDetailSkeleton";

type Props = { params: Promise<{ id: string }>; searchParams?: any };

export default async function EmployeeDetailPage({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = searchParams && typeof searchParams.then === "function" ? await searchParams : searchParams ?? {};

  const pageParam = Array.isArray(sp?.page) ? sp.page[0] : sp?.page;
  const pageSizeParam = Array.isArray(sp?.pageSize) ? sp.pageSize[0] : sp?.pageSize;
  const searchQuery = Array.isArray(sp?.search) ? sp.search[0] : sp?.search;

  const page = Math.max(1, Number(pageParam ?? 1));
  const pageSize = Math.max(1, Number(pageSizeParam ?? 10));

  const { employee, orders, totalOrdersCount } = await getEmployeeWithOrdersPaged(
    id,
    page,
    pageSize,
    typeof searchQuery === "string" ? searchQuery : undefined
);

  const clientEmployee = {
    id: employee.id,
    name: employee.name,
    email: employee.email,
    createdAt: employee.created_at,
    orders,
    totalOrdersCount,
  };

  return (
    <Suspense fallback={<UserDetailSkeleton />}>
      <EmployeeDetailClient
        employee={clientEmployee}
        initialPage={page}
        initialPageSize={pageSize}
        initialSearch={typeof searchQuery === "string" ? searchQuery : ""}
      />
    </Suspense>
  );
}
