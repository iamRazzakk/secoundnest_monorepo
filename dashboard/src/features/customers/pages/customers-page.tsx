import { Plus, Search, Users, X } from 'lucide-react'
import { useDeferredValue, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { PageHeader } from '@/components/shared/page-header'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { href } from '@/config/routes'
import { errorMessage } from '@/lib/errors'
import { searchable } from '@/lib/format'
import { CustomerFormDialog } from '../components/customer-form-dialog'
import { CustomerList } from '../components/customer-list'
import { useCreateCustomer, useCustomers } from '../hooks'
import type { CustomerSummary } from '../types'

function matches(c: CustomerSummary, term: string) {
  const digits = term.replace(/\D/g, '')
  return (
    searchable(c.name).includes(term) ||
    (digits.length >= 3 && c.phone.includes(digits.replace(/^91(?=\d{10}$)/, ''))) ||
    c.vehicles.some((v) => searchable(v.regNumber).includes(term))
  )
}

/** M4: customers, vehicles and service history. */
export default function CustomersPage() {
  const navigate = useNavigate()
  const { data: customers = [], isPending, isError, refetch } = useCustomers()
  const create = useCreateCustomer()
  const [query, setQuery] = useState('')
  const [adding, setAdding] = useState(false)
  const term = searchable(useDeferredValue(query))

  const visible = useMemo(
    () => (term ? customers.filter((c) => matches(c, term)) : customers),
    [customers, term],
  )

  const addButton = (
    <Button onClick={() => setAdding(true)}>
      <Plus /> Add customer
    </Button>
  )

  return (
    <>
      <PageHeader
        title="Customers"
        description="Everyone who has brought a vehicle in, with their service history."
        actions={addButton}
      />

      <div className="relative mb-4 md:max-w-md">
        <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, phone or registration"
          aria-label="Search customers"
          className="h-11 pr-11 pl-9"
        />
        {query && (
          <Button
            variant="ghost"
            size="icon"
            className="absolute top-1/2 right-1 -translate-y-1/2"
            onClick={() => setQuery('')}
            aria-label="Clear search"
          >
            <X />
          </Button>
        )}
      </div>

      {isPending ? (
        <div className="bg-card space-y-3 rounded-lg border p-4" aria-busy="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-10" />
          ))}
        </div>
      ) : isError ? (
        <div className="bg-card rounded-lg border p-6">
          <p className="font-medium">Couldn't load customers</p>
          <p className="text-muted-foreground mt-1 text-sm">Check your connection and try again.</p>
          <Button variant="outline" className="mt-4" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : customers.length === 0 ? (
        <div className="bg-card rounded-lg border p-6">
          <Users className="text-muted-foreground size-5" />
          <p className="mt-3 font-medium">No customers yet</p>
          <p className="text-muted-foreground mt-1 text-sm">
            Customers are added automatically at check-in. You can also add one now.
          </p>
          <Button variant="outline" className="mt-4" onClick={() => setAdding(true)}>
            <Plus /> Add customer
          </Button>
        </div>
      ) : visible.length === 0 ? (
        <div className="bg-card rounded-lg border p-6">
          <p className="font-medium">No customer matches “{query}”</p>
          <p className="text-muted-foreground mt-1 text-sm">
            Try part of the name, the last digits of the phone, or the plate number.
          </p>
          <Button variant="outline" className="mt-4" onClick={() => setQuery('')}>
            Clear search
          </Button>
        </div>
      ) : (
        <>
          <p className="text-muted-foreground tabular mb-2 text-sm" aria-live="polite">
            {term
              ? `${visible.length} of ${customers.length} customers`
              : `${customers.length} customers`}
          </p>
          <CustomerList customers={visible} />
        </>
      )}

      <CustomerFormDialog
        open={adding}
        onOpenChange={setAdding}
        title="Add customer"
        description="Name and mobile number. Vehicles can be added next."
        submitLabel="Add customer"
        pending={create.isPending}
        onSubmit={(values) =>
          create.mutate(values, {
            onSuccess: (customer) => {
              toast.success(`${customer.name} added`)
              setAdding(false)
              navigate(href.customer(customer.id))
            },
            onError: (error) => toast.error(errorMessage(error, 'Could not add the customer')),
          })
        }
      />
    </>
  )
}
