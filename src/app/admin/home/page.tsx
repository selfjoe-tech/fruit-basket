import { OrdersCards } from "@/app/components/admin/(dashboard)/home/dashboard-cards/orders-card";
import { ProductsCard } from "@/app/components/admin/(dashboard)/home/dashboard-cards/products-card";
import { RevenueCard } from "@/app/components/admin/(dashboard)/home/dashboard-cards/revenue-card";
import { UsersCards } from "@/app/components/admin/(dashboard)/home/dashboard-cards/users-card";
import { Chart } from "@/app/components/admin/(dashboard)/chart/Chart";

export default function DashboardHome() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
        <OrdersCards />
        <UsersCards />
        <ProductsCard />
        <RevenueCard />

        {/* Chart area spans full width below the four cards */}
        <div className="col-span-1 sm:col-span-2 lg:col-span-4">
          <Chart />
        </div>
      </div>
    </div>
  );
}
