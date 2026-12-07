import { ArrowRight, Printer } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { PageHeader } from '@/components/shared/page-header'
import { StickyFooter } from '@/components/shared/sticky-footer'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { href } from '@/config/routes'
import { ErrorState } from '@/components/shared/states'
import { formatDate } from '@/lib/format'
import { InvoiceDocument } from '../components/invoice-document'
import { PaymentPanel } from '../components/payment-panel'
import { PrintPortal } from '../components/print-portal'
import { useInvoice } from '../hooks'

/** M8: tax invoice, Razorpay status, payment link and PDF (browser print → Save as PDF). */
export default function InvoiceDetailPage() {
  const { invoiceId = '' } = useParams()
  const { data: invoice, isPending, isError, refetch } = useInvoice(invoiceId)

  if (isPending) {
    return (
      <div role="status" aria-busy="true" aria-label="Loading invoice" className="space-y-4">
        <Skeleton className="h-8 w-56" />
        <Skeleton className="h-4 w-72" />
        <Skeleton className="h-96" />
      </div>
    )
  }
  if (isError || !invoice) {
    return (
      <>
        <PageHeader title="Invoice" />
        <ErrorState message="Could not load this invoice." onRetry={() => refetch()} />
      </>
    )
  }

  const print = () => window.print()

  return (
    <div className="pb-16 md:pb-0">
      <PageHeader
        title={`Invoice ${invoice.number}`}
        description={`${invoice.customerName} · issued ${formatDate(invoice.createdAt)}`}
        actions={
          <Button variant="outline" className="hidden md:inline-flex" onClick={print}>
            <Printer /> Download PDF
          </Button>
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem] xl:items-start">
        <div className="min-w-0 space-y-3">
          <InvoiceDocument invoice={invoice} />
          <div className="flex flex-wrap gap-x-4 text-sm">
            {invoice.estimateId && (
              <Link
                to={href.estimate(invoice.estimateId)}
                className="text-muted-foreground hover:text-foreground inline-flex min-h-11 items-center gap-1 underline-offset-4 hover:underline"
              >
                From estimate <ArrowRight className="size-3.5" />
              </Link>
            )}
            <Link
              to={href.job(invoice.jobId)}
              className="text-muted-foreground hover:text-foreground inline-flex min-h-11 items-center gap-1 underline-offset-4 hover:underline"
            >
              View job <ArrowRight className="size-3.5" />
            </Link>
          </div>
        </div>
        <PaymentPanel invoice={invoice} />
      </div>

      <StickyFooter className="md:hidden">
        <Button variant="outline" size="xl" className="flex-1" onClick={print}>
          <Printer /> Download PDF
        </Button>
      </StickyFooter>

      <PrintPortal>
        <InvoiceDocument invoice={invoice} />
      </PrintPortal>
    </div>
  )
}
