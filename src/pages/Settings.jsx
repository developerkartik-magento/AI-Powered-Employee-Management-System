import { PageHeader } from '@/components/ui'
import ProfileSettings from '@/components/settings/ProfileSettings'
import PasswordSettings from '@/components/settings/PasswordSettings'
import AppearanceSettings from '@/components/settings/AppearanceSettings'
import DataSettings from '@/components/settings/DataSettings'

export default function Settings() {
  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Settings" description="Manage your account, appearance and workspace data." />
      <div className="space-y-6">
        <ProfileSettings />
        <PasswordSettings />
        <AppearanceSettings />
        <DataSettings />
      </div>
    </div>
  )
}
