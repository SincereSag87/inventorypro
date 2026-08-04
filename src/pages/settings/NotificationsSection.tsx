import { useState } from 'react'
import toast from 'react-hot-toast'
import Toggle from '../../components/ui/Toggle'
import type { NotificationPreferences } from '../../types/settings'
import './SettingsPage.css'
import './NotificationsSection.css'

const DEFAULT_PREFS: NotificationPreferences = {
  lowStockAlerts: true,
  orderUpdates: true,
  weeklySummary: false,
  supplierUpdates: false,
}

const TOGGLE_META: { key: keyof NotificationPreferences; label: string; description: string }[] = [
  {
    key: 'lowStockAlerts',
    label: 'Low stock alerts',
    description: 'Email me when a product drops below its reorder point.',
  },
  {
    key: 'orderUpdates',
    label: 'Order updates',
    description: 'Notify me when an order status changes.',
  },
  {
    key: 'weeklySummary',
    label: 'Weekly summary',
    description: 'A digest of inventory and sales activity every Monday.',
  },
  {
    key: 'supplierUpdates',
    label: 'Supplier updates',
    description: 'Alerts when a supplier is marked pending or inactive.',
  },
]

export default function NotificationsSection() {
  const [prefs, setPrefs] = useState<NotificationPreferences>(DEFAULT_PREFS)

  function updatePref(key: keyof NotificationPreferences, value: boolean) {
    setPrefs((current) => ({ ...current, [key]: value }))
    toast.success('Notification preferences updated.')
  }

  return (
    <div>
      <div className="settings-section-header">
        <h2>Notifications</h2>
        <p>Choose what you want to be notified about.</p>
      </div>

      <div className="notifications-list">
        {TOGGLE_META.map((item) => (
          <Toggle
            key={item.key}
            label={item.label}
            description={item.description}
            checked={prefs[item.key]}
            onChange={(value) => updatePref(item.key, value)}
          />
        ))}
      </div>
    </div>
  )
}
