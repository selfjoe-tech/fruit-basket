// server component
import EmployeesClient from "@/app/components/admin/(dashboard)/employees/EmployeesListClient";
import { listEmployeesPaged } from "@/app/lib/actions/dashboard-info/employees";
import EmployeesListSkeleton from "@/app/components/skeletons/UsersListSkeleton"; // re-use skeleton
import { Suspense } from "react";


type Props = { searchParams?: any };


export default async function EmployeesPage({ searchParams }: Props) {
const sp = searchParams && typeof searchParams.then === "function" ? await searchParams : searchParams ?? {};


const pageParam = Array.isArray(sp?.page) ? sp.page[0] : sp?.page;
const pageSizeParam = Array.isArray(sp?.pageSize) ? sp.pageSize[0] : sp?.pageSize;
const searchQuery = Array.isArray(sp?.search) ? sp.search[0] : sp?.search;


const page = Math.max(1, Number(pageParam ?? 1));
const pageSize = Math.max(1, Number(pageSizeParam ?? 10));


const { items, total } = await listEmployeesPaged(page, pageSize, typeof searchQuery === "string" ? searchQuery : undefined);


return (
        <Suspense fallback={<EmployeesListSkeleton />}>
            <EmployeesClient
                initialItems={items}
                total={total}
                initialPage={page}
                initialPageSize={pageSize}
                initialSearch={typeof searchQuery === "string" ? searchQuery : ""}
            />
        </Suspense>
    );
}