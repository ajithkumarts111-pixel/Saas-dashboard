import { MetricCards } from "@/components/metric-cards"
import { EarningsChart } from "@/components/earnings-chart"
import { RecentActivity } from "@/components/recent-activity"

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-6 p-4 pt-16 lg:p-8 lg:pt-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">
          Welcome back, Arjun. Here&apos;s your freelance overview.
        </p>
      </div>

      <MetricCards />

      <div className="grid gap-6 lg:grid-cols-2">
        <EarningsChart />
        <RecentActivity />
      </div>
    </div>
  )
}
