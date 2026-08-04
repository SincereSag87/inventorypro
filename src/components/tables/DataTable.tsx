import { useMemo, useState, type ReactNode } from 'react'
import { ChevronUp, ChevronDown, ChevronsUpDown } from 'lucide-react'
import './DataTable.css'

export interface DataTableColumn<T> {
  key: string
  header: string
  align?: 'left' | 'right' | 'center'
  width?: string
  sortable?: boolean
  render?: (row: T) => ReactNode
  sortValue?: (row: T) => string | number
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[]
  data: T[]
  rowKey: (row: T) => string
  emptyMessage?: string
}

type SortDirection = 'asc' | 'desc'

export default function DataTable<T>({
  columns,
  data,
  rowKey,
  emptyMessage = 'No results found.',
}: DataTableProps<T>) {
  const [sortKey, setSortKey] = useState<string | null>(null)
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc')

  const sorted = useMemo(() => {
    if (!sortKey) return data
    const column = columns.find((c) => c.key === sortKey)
    if (!column) return data
    const getValue =
      column.sortValue ?? ((row: T) => (row as Record<string, unknown>)[column.key] as string | number)

    const copy = [...data].sort((a, b) => {
      const va = getValue(a)
      const vb = getValue(b)
      if (typeof va === 'number' && typeof vb === 'number') return va - vb
      return String(va).localeCompare(String(vb))
    })
    return sortDirection === 'desc' ? copy.reverse() : copy
  }, [data, sortKey, sortDirection, columns])

  function handleSort(column: DataTableColumn<T>) {
    if (!column.sortable) return
    if (sortKey === column.key) {
      setSortDirection((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortKey(column.key)
      setSortDirection('asc')
    }
  }

  return (
    <div className="data-table-wrap">
      <table className="data-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                style={{ width: column.width, textAlign: column.align ?? 'left' }}
                className={column.sortable ? 'is-sortable' : undefined}
                onClick={() => handleSort(column)}
              >
                <span className="data-table-th-inner">
                  {column.header}
                  {column.sortable &&
                    (sortKey === column.key ? (
                      sortDirection === 'asc' ? (
                        <ChevronUp size={13} strokeWidth={2.25} />
                      ) : (
                        <ChevronDown size={13} strokeWidth={2.25} />
                      )
                    ) : (
                      <ChevronsUpDown size={13} strokeWidth={2} className="data-table-sort-idle" />
                    ))}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="data-table-empty">
                {emptyMessage}
              </td>
            </tr>
          ) : (
            sorted.map((row) => (
              <tr key={rowKey(row)}>
                {columns.map((column) => (
                  <td key={column.key} style={{ textAlign: column.align ?? 'left' }}>
                    {column.render
                      ? column.render(row)
                      : String((row as Record<string, unknown>)[column.key] ?? '')}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
