import { useLocation } from 'react-router-dom'
import { Bell, UserCircle } from 'lucide-react'
import './Header.css'

const titles: Record<string, string> = {
  '/': 'Dashboard',
  '/inventory': 'Inventory',
  '/products': 'Products',
  '/orders': 'Orders',
  '/customers': 'Customers',
  '/suppliers': 'Suppliers',
  '/warehouses': 'Warehouses',
  '/reports': 'Reports',
  '/settings': 'Settings',
}

export default function Header() {
  const { pathname } = useLocation()
  const title = titles[pathname] ?? 'InventoryPro'

  return (
    <header className="header">
      <h1 className="header-title">{title}</h1>

      <div className="header-actions">
        <button type="button" className="header-icon-btn" aria-label="Notifications">
          <Bell size={18} strokeWidth={1.75} />
        </button>
        <button type="button" className="header-icon-btn" aria-label="Account">
          <UserCircle size={22} strokeWidth={1.5} />
        </button>
      </div>
    </header>
  )
}
