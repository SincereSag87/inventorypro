import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import toast from 'react-hot-toast'
import './SettingsPage.css'
import './ProfileSection.css'

const profileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email address'),
})

type ProfileFormValues = z.infer<typeof profileSchema>

const DEFAULT_PROFILE: ProfileFormValues = {
  name: 'Raymond Wannamaker',
  email: 'raymond@inventorypro.com',
}

function getInitials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

export default function ProfileSection() {
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: DEFAULT_PROFILE,
  })

  const name = watch('name')

  function onSubmit() {
    toast.success('Profile updated.')
  }

  return (
    <div>
      <div className="settings-section-header">
        <h2>Profile</h2>
        <p>Update your account name and email address.</p>
      </div>

      <form className="profile-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="profile-avatar">{getInitials(name || '')}</div>

        <div className="form-field">
          <label htmlFor="profileName">Full name</label>
          <input
            id="profileName"
            type="text"
            autoComplete="off"
            {...register('name')}
            aria-invalid={!!errors.name}
          />
          {errors.name && <span className="form-error">{errors.name.message}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="profileEmail">Email</label>
          <input
            id="profileEmail"
            type="email"
            autoComplete="off"
            {...register('email')}
            aria-invalid={!!errors.email}
          />
          {errors.email && <span className="form-error">{errors.email.message}</span>}
        </div>

        <div className="form-field">
          <label htmlFor="profileRole">Role</label>
          <input id="profileRole" type="text" value="Admin" disabled />
        </div>

        <button type="submit" className="btn-primary profile-save-btn" disabled={isSubmitting}>
          Save changes
        </button>
      </form>
    </div>
  )
}
