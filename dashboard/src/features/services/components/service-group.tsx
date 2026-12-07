import { Eye, EyeOff, MoreHorizontal, Pencil, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Switch } from '@/components/ui/switch'
import { cn } from '@/lib/utils'
import { errorMessage } from '@/lib/errors'
import { formatDuration, formatPrice } from '../format'
import { useUpdateService } from '../hooks'
import type { Service } from '../types'

interface ServiceGroupProps {
  id: string
  title: string
  description: string
  emptyText: string
  addLabel: string
  services: Service[]
  onAdd: () => void
  onEdit: (service: Service) => void
  onDelete: (service: Service) => void
  /** Owner only: add, edit, show/hide and delete. Staff see a read-only list. */
  canManage: boolean
}

export function ServiceGroup({
  id,
  title,
  description,
  emptyText,
  addLabel,
  services,
  onAdd,
  onEdit,
  onDelete,
  canManage,
}: ServiceGroupProps) {
  const update = useUpdateService()
  const visible = services.filter((s) => s.active).length

  const toggle = (service: Service, active: boolean) =>
    update.mutate(
      { id: service.id, patch: { active } },
      {
        onSuccess: () =>
          toast.success(
            active ? `${service.name} is visible to customers` : `${service.name} is hidden`,
          ),
        onError: (error) => toast.error(errorMessage(error, `Could not update ${service.name}`)),
      },
    )

  return (
    <section aria-labelledby={`${id}-heading`} className="bg-card rounded-lg border">
      <div className="flex items-start justify-between gap-3 border-b px-4 py-3">
        <div className="min-w-0">
          <h2 id={`${id}-heading`} className="font-medium">
            {title}{' '}
            <span className="text-muted-foreground tabular text-sm font-normal">
              {visible} of {services.length} visible
            </span>
          </h2>
          <p className="text-muted-foreground mt-0.5 text-sm">{description}</p>
        </div>
        {canManage && (
          <Button variant="outline" size="sm" className="shrink-0" onClick={onAdd}>
            <Plus /> <span className="sr-only sm:not-sr-only">{addLabel}</span>
          </Button>
        )}
      </div>

      {services.length === 0 ? (
        <div className="px-4 py-6">
          <p className="text-muted-foreground text-sm">{emptyText}</p>
          {canManage && (
            <Button variant="outline" className="mt-3" onClick={onAdd}>
              <Plus /> {addLabel}
            </Button>
          )}
        </div>
      ) : (
        <ul className="divide-y">
          {services.map((s) => (
            <li key={s.id} className="flex items-start gap-3 px-4 py-3 sm:items-center">
              {/* Dimmed with the muted text colour, not opacity, so hidden rows keep 4.5:1 contrast. */}
              <div className={cn('min-w-0 flex-1', !s.active && 'text-muted-foreground')}>
                {canManage ? (
                  <button
                    type="button"
                    onClick={() => onEdit(s)}
                    className="focus-visible:ring-ring rounded-sm text-left font-medium hover:underline focus-visible:ring-2 focus-visible:outline-none"
                  >
                    {s.name}
                  </button>
                ) : (
                  <p className="font-medium">{s.name}</p>
                )}
                {s.description && (
                  <p className="text-muted-foreground mt-0.5 line-clamp-2 text-sm">
                    {s.description}
                  </p>
                )}
                <p className="tabular mt-1 text-sm sm:hidden">
                  {formatPrice(s.price)}
                  {s.durationMinutes && (
                    <span className="text-muted-foreground">
                      {' '}
                      · {formatDuration(s.durationMinutes)}
                    </span>
                  )}
                </p>
              </div>

              <div className="hidden w-28 text-right sm:block">
                <p className="tabular text-sm font-medium">{formatPrice(s.price)}</p>
                <p className="text-muted-foreground tabular text-xs">
                  {s.durationMinutes ? formatDuration(s.durationMinutes) : 'Varies'}
                </p>
              </div>

              {canManage ? (
                <div className="flex shrink-0 items-center gap-1 sm:gap-2">
                  <Switch
                    checked={s.active}
                    onCheckedChange={(active) => toggle(s, active)}
                    aria-label={`Visible to customers: ${s.name}`}
                    className="relative mx-2 after:absolute after:-inset-3"
                  />
                  <DropdownMenu modal={false}>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        size="icon-lg"
                        aria-label={`More actions for ${s.name}`}
                      >
                        <MoreHorizontal />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem onSelect={() => onEdit(s)}>
                        <Pencil /> Edit
                      </DropdownMenuItem>
                      <DropdownMenuItem variant="destructive" onSelect={() => onDelete(s)}>
                        <Trash2 /> Delete
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
              ) : (
                <span className="text-muted-foreground flex shrink-0 items-center gap-1.5 text-xs">
                  {s.active ? (
                    <Eye className="size-3.5" aria-hidden />
                  ) : (
                    <EyeOff className="size-3.5" aria-hidden />
                  )}
                  {s.active ? 'Visible' : 'Hidden'}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
