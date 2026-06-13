"use client"

import * as React from "react"
import { Calendar, Building2, FileText } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { invoices, type Invoice } from "@/lib/mock-data"
import { cn } from "@/lib/utils"

type FilterStatus = "all" | "paid" | "pending" | "overdue"

const statusStyles = {
  paid: "bg-emerald-100 text-emerald-700 border-emerald-200",
  pending: "bg-amber-100 text-amber-700 border-amber-200",
  overdue: "bg-red-100 text-red-700 border-red-200",
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount)
}

function formatDate(dateString: string) {
  return new Date(dateString).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
}

export default function InvoicesPage() {
  const [filter, setFilter] = React.useState<FilterStatus>("all")

  const filteredInvoices = invoices.filter((invoice) =>
    filter === "all" ? true : invoice.status === filter
  )

  const counts = {
    all: invoices.length,
    paid: invoices.filter((i) => i.status === "paid").length,
    pending: invoices.filter((i) => i.status === "pending").length,
    overdue: invoices.filter((i) => i.status === "overdue").length,
  }

  return (
    <div className="flex flex-col gap-6 p-4 pt-16 lg:p-8 lg:pt-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Invoices</h1>
        <p className="text-muted-foreground">
          Track and manage your client invoices.
        </p>
      </div>

      <Tabs
        value={filter}
        onValueChange={(value) => setFilter(value as FilterStatus)}
      >
        <TabsList className="bg-muted/50">
          <TabsTrigger value="all" className="gap-2">
            All
            <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
              {counts.all}
            </span>
          </TabsTrigger>
          <TabsTrigger value="paid" className="gap-2">
            Paid
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-medium text-emerald-700">
              {counts.paid}
            </span>
          </TabsTrigger>
          <TabsTrigger value="pending" className="gap-2">
            Pending
            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-medium text-amber-700">
              {counts.pending}
            </span>
          </TabsTrigger>
          <TabsTrigger value="overdue" className="gap-2">
            Overdue
            <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-medium text-red-700">
              {counts.overdue}
            </span>
          </TabsTrigger>
        </TabsList>
      </Tabs>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredInvoices.map((invoice) => (
          <InvoiceCard key={invoice.id} invoice={invoice} />
        ))}
      </div>

      {filteredInvoices.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border bg-card p-12">
          <FileText className="h-12 w-12 text-muted-foreground/50" />
          <h3 className="mt-4 text-lg font-semibold">No invoices found</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            No invoices match the selected filter.
          </p>
        </div>
      )}
    </div>
  )
}

function InvoiceCard({ invoice }: { invoice: Invoice }) {
  return (
    <Card className="overflow-hidden transition-all hover:shadow-md hover:border-primary/20">
      <CardContent className="p-0">
        <div className="flex items-center justify-between border-b border-border bg-muted/30 px-5 py-3">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-primary" />
            <span className="font-semibold text-foreground">{invoice.id}</span>
          </div>
          <Badge
            variant="outline"
            className={cn(
              "capitalize font-medium",
              statusStyles[invoice.status]
            )}
          >
            {invoice.status}
          </Badge>
        </div>
        <div className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1 space-y-1">
              <h3 className="font-semibold text-foreground">
                {invoice.clientName}
              </h3>
              <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <Building2 className="h-3.5 w-3.5" />
                <span>{invoice.company}</span>
              </div>
            </div>
            <div className="text-right">
              <p className="text-xl font-bold text-foreground">
                {formatCurrency(invoice.amount)}
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-4 border-t border-border pt-4">
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <Calendar className="h-3.5 w-3.5" />
              <span>Issued: {formatDate(invoice.issuedDate)}</span>
            </div>
            <div
              className={cn(
                "flex items-center gap-1.5 text-xs font-medium",
                invoice.status === "overdue"
                  ? "text-red-600"
                  : "text-muted-foreground"
              )}
            >
              <Calendar className="h-3.5 w-3.5" />
              <span>Due: {formatDate(invoice.dueDate)}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
