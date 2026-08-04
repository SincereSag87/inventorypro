import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { teamMemberSchema, type TeamMemberFormValues } from './teamMemberSchema'
import type { TeamMember } from '../../types/settings'
import './ProductForm.css'

interface TeamMemberFormProps {
  initialMember?: TeamMember
  onSubmit: (values: TeamMemberFormValues) => void
  onCancel: () => void
}

export default function TeamMemberForm({ initialMember, onSubmit, onCancel }: TeamMemberFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<TeamMemberFormValues>({
    resolver: zodResolver(teamMemberSchema),
    defaultValues: {
      name: initialMember?.name ?? '',
      email: initialMember?.email ?? '',
      role: initialMember?.role ?? 'Staff',
      status: initialMember?.status ?? 'invited',
    },
  })

  return (
    <form className="product-form" onSubmit={handleSubmit(onSubmit)} noValidate>
      <div className="product-form-grid">
        <div className="form-field form-field-span2">
          <label htmlFor="name">Full name</label>
          <input id="name" type="text" autoComplete="off" {...register('name')} aria-invalid={!!errors.name} />
          {errors.name && <span className="form-error">{errors.name.message}</span>}
        </div>

        <div className="form-field form-field-span2">
          <label htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="off" {...register('email')} aria-invalid={!!errors.email} />
          {errors.email && <span className="form-error">{errors.email.message}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="role">Role</label>
          <select id="role" {...register('role')} aria-invalid={!!errors.role}>
            <option value="Admin">Admin</option>
            <option value="Manager">Manager</option>
            <option value="Staff">Staff</option>
          </select>
          {errors.role && <span className="form-error">{errors.role.message}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="status">Status</label>
          <select id="status" {...register('status')} aria-invalid={!!errors.status}>
            <option value="active">Active</option>
            <option value="invited">Invited</option>
            <option value="suspended">Suspended</option>
          </select>
          {errors.status && <span className="form-error">{errors.status.message}</span>}
        </div>
      </div>

      <div className="product-form-actions">
        <button type="button" className="btn-secondary" onClick={onCancel}>
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={isSubmitting}>
          {initialMember ? 'Save changes' : 'Send invite'}
        </button>
      </div>
    </form>
  )
}
