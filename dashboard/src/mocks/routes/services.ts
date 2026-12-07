import type { Service, ServiceInput } from '@/features/services/types'
import { services } from '../data/services'
import { badRequest, json, notFound, type MockRoute } from '../router'
import { newId } from '../table'

// Owner: services feature.
export const routes: MockRoute[] = [
  {
    method: 'GET',
    path: 'services',
    handler: ({ query }) => {
      const category = query.get('category')
      const activeOnly = query.get('active') === 'true'
      return services
        .all()
        .filter((s) => (!category || s.category === category) && (!activeOnly || s.active))
    },
  },
  {
    method: 'POST',
    path: 'services',
    requires: 'services.manage',
    handler: async ({ body }) => {
      const input = await body<ServiceInput>()
      if (!input.name?.trim() || !Number.isInteger(input.price) || input.price < 0) {
        return badRequest('Name and a valid price are required')
      }
      const row: Service = {
        id: newId(input.category === 'addon' ? 'a' : 's'),
        category: input.category === 'addon' ? 'addon' : 'service',
        name: input.name.trim(),
        description: input.description?.trim() ?? '',
        price: input.price,
        durationMinutes: input.durationMinutes ?? null,
        active: input.active ?? true,
        updatedAt: new Date().toISOString(),
      }
      // insert() puts the row first, so a new entry shows at the top of its group.
      services.insert(row)
      return json(row, 201)
    },
  },
  {
    method: 'PATCH',
    path: 'services/:serviceId',
    requires: 'services.manage',
    handler: async ({ params, body }) => {
      const patch = await body<Partial<ServiceInput>>()
      const updated = services.update(params.serviceId, {
        ...patch,
        updatedAt: new Date().toISOString(),
      })
      return updated ?? notFound('Service not found')
    },
  },
  {
    method: 'DELETE',
    path: 'services/:serviceId',
    requires: 'services.manage',
    handler: ({ params }) =>
      services.remove(params.serviceId) ? json(null, 200) : notFound('Service not found'),
  },
]
