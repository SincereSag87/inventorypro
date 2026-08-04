import { useState } from 'react'
import { User, Bell, Users } from 'lucide-react'
import ProfileSection from './ProfileSection'
import NotificationsSection from './NotificationsSection'
import TeamSection from './TeamSection'
import './SettingsPage.css'

const TABS = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'team', label: 'Team', icon: Users },
] as const

type TabId = (typeof TABS)[number]['id']

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<TabId>('profile')

  return (
    <div className="settings-page">
      <nav className="settings-tabs">
        {TABS.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            className={activeTab === id ? 'settings-tab is-active' : 'settings-tab'}
            onClick={() => setActiveTab(id)}
          >
            <Icon size={16} strokeWidth={1.75} />
            {label}
          </button>
        ))}
      </nav>

      <div className="settings-content">
        {activeTab === 'profile' && <ProfileSection />}
        {activeTab === 'notifications' && <NotificationsSection />}
        {activeTab === 'team' && <TeamSection />}
      </div>
    </div>
  )
}
