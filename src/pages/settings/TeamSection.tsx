import { useState } from 'react'
import { Plus, Pencil, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import DataTable, { type DataTableColumn } from '../../components/tables/DataTable'
import Badge, { type BadgeTone } from '../../components/ui/Badge'
import Modal from '../../components/ui/Modal'
import TeamMemberForm from '../../components/forms/TeamMemberForm'
import type { TeamMemberFormValues } from '../../components/forms/teamMemberSchema'
import { useTeam } from '../../context/TeamContext'
import type { TeamMember, TeamMemberStatus } from '../../types/settings'
import './SettingsPage.css'
import './TeamSection.css'

const STATUS_META: Record<TeamMemberStatus, { label: string; tone: BadgeTone }> = {
  active: { label: 'Active', tone: 'success' },
  invited: { label: 'Invited', tone: 'warning' },
  suspended: { label: 'Suspended', tone: 'danger' },
}

export default function TeamSection() {
  const { teamMembers: members, addTeamMember, updateTeamMember, removeTeamMember } = useTeam()
  const [editingMember, setEditingMember] = useState<TeamMember | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  function openAddModal() {
    setEditingMember(null)
    setIsModalOpen(true)
  }

  function openEditModal(member: TeamMember) {
    setEditingMember(member)
    setIsModalOpen(true)
  }

  function closeModal() {
    setIsModalOpen(false)
    setEditingMember(null)
  }

  async function handleDelete(member: TeamMember) {
    try {
      await removeTeamMember(member.id)
      toast.success(`${member.name} removed from the team.`)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to remove team member.')
    }
  }

  async function handleSubmit(values: TeamMemberFormValues) {
    try {
      if (editingMember) {
        await updateTeamMember(editingMember.id, values)
        toast.success(`${values.name} updated.`)
      } else {
        await addTeamMember(values)
        toast.success(`${values.name} invited.`)
      }
      closeModal()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to save team member.')
    }
  }

  const columns: DataTableColumn<TeamMember>[] = [
    { key: 'name', header: 'Name', sortable: true },
    { key: 'email', header: 'Email', sortable: true },
    { key: 'role', header: 'Role', sortable: true },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (row) => {
        const meta = STATUS_META[row.status]
        return <Badge tone={meta.tone}>{meta.label}</Badge>
      },
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      width: '80px',
      render: (row) => (
        <div className="team-cell-actions">
          <button
            type="button"
            className="team-action-btn"
            aria-label={`Edit ${row.name}`}
            onClick={() => openEditModal(row)}
          >
            <Pencil size={15} strokeWidth={1.75} />
          </button>
          <button
            type="button"
            className="team-action-btn team-action-btn-danger"
            aria-label={`Remove ${row.name}`}
            onClick={() => handleDelete(row)}
          >
            <Trash2 size={15} strokeWidth={1.75} />
          </button>
        </div>
      ),
    },
  ]

  return (
    <div>
      <div className="settings-section-header settings-section-header-row">
        <div>
          <h2>Team members</h2>
          <p>Manage who has access to InventoryPro.</p>
        </div>
        <button type="button" className="team-add-btn" onClick={openAddModal}>
          <Plus size={16} strokeWidth={2} />
          Invite member
        </button>
      </div>

      <DataTable columns={columns} data={members} rowKey={(row) => row.id} emptyMessage="No team members yet." />

      {isModalOpen && (
        <Modal title={editingMember ? 'Edit team member' : 'Invite team member'} onClose={closeModal}>
          <TeamMemberForm
            initialMember={editingMember ?? undefined}
            onSubmit={handleSubmit}
            onCancel={closeModal}
          />
        </Modal>
      )}
    </div>
  )
}
