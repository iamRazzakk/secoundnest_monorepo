/** Common API response envelope. Adjust once the backend contract is decided. */
export interface ApiResponse<T> {
  data: T
  message?: string
}

export interface Paginated<T> {
  items: T[]
  page: number
  pageSize: number
  total: number
}
