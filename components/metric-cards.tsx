"use client"

import {
  IndianRupee,
  FolderKanban,
  FileText,
  Users,
  TrendingUp,
  TrendingDown,
} from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { metrics } from "@/lib/mock-data"
import { cn } from "@/lib/utils"

const metricCards = [
  {
    title: "Total Earned",
    value: metrics.totalEarned,
    trend: metrics.earningsTrend,
    icon: IndianRupee,
    format: "currency",
  },
  {
    title: "Active Projects",
    value: metrics.activeProjects,
    trend: metrics.projectsTrend,
    icon: FolderKanban,
    format: "number",
  },
  {
    title: "Pending Invoices",
    value: metrics.pendingInvoices,
    trend: metrics.invoicesTrend,
    icon: FileText,
    format: "number",
  },
  {
    title: "Clients",
    value: metrics.totalClients,
    trend: metrics.clientsTrend,
    icon: Users,
    format: "number",
  },
]

function formatValue(value: number, format: string) {
  if (format === "currency") {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(value)
  }
  return value.toString()
}

export function MetricCards() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {metricCards.map((metric) => (
        <Card
          key={metric.title}
          className="overflow-hidden transition-shadow hover:shadow-md"
        >
          <CardContent className="p-6">
            <div className="flex items-start justify-between">
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">
                  {metric.title}
                </p>
                <p className="text-2xl font-bold tracking-tight">
                  {formatValue(metric.value, metric.format)}
                </p>
                <div
                  className={cn(
                    "flex items-center gap-1 text-xs font-medium",
                    metric.trend >= 0 ? "text-emerald-600" : "text-red-500"
                  )}
                >
                  {metric.trend >= 0 ? (
                    <TrendingUp className="h-3.5 w-3.5" />
                  ) : (
                    <TrendingDown className="h-3.5 w-3.5" />
                  )}
                  <span>
                    {metric.trend >= 0 ? "+" : ""}
                    {metric.trend}% from last month
                  </span>
                </div>
              </div>
              <div className="rounded-lg bg-primary/10 p-2.5">
                <metric.icon className="h-5 w-5 text-primary" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}
