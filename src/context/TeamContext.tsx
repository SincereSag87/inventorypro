import { createContext, useContext, useState, useMemo, useCallback, useEffect, type ReactNode } from 'react'
import type { TeamMember } from '../types/settings'
import { api } from '../lib/api'

type TeamMemberInput = Omit<TeamMember, 'id'>

interface TeamContextValue {
  teamMembers: TeamMember[]
  loading: boolean
  error: string | null
  addTeamMember: (data: TeamMemberInput) => Promise<TeamMember>
  updateTeamMember: (id: string, data: TeamMemberInput) => Promise<void>
  removeTeamMember: (id: string) => Promise<void>
}

const TeamContext = createContext<TeamContextValue | null>(null)

export function TeamProvider({ children }: { children: ReactNode }) {
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    api
      .get<TeamMember[]>('/team')
      .then(setTeamMembers)
      .catch((err: Error) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  const addTeamMember = useCallback(async (data: TeamMemberInput) => {
    const newMember = await api.post<TeamMember>('/team', data)
    setTeamMembers((list) => [newMember, ...list])
    return newMember
  }, [])

  const updateTeamMember = useCallback(async (id: string, data: TeamMemberInput) => {
    const updated = await api.put<TeamMember>(`/team/${id}`, data)
    setTeamMembers((list) => list.map((member) => (member.id === id ? updated : member)))
  }, [])

  const removeTeamMember = useCallback(async (id: string) => {
    await api.del(`/team/${id}`)
    setTeamMembers((list) => list.filter((member) => member.id !== id))
  }, [])

  const value = useMemo(
    () => ({ teamMembers, loading, error, addTeamMember, updateTeamMember, removeTeamMember }),
    [teamMembers, loading, error, addTeamMember, updateTeamMember, removeTeamMember],
  )

  return <TeamContext.Provider value={value}>{children}</TeamContext.Provider>
}

// eslint-disable-next-line react-refresh/only-export-components
export function useTeam() {
  const ctx = useContext(TeamContext)
  if (!ctx) throw new Error('useTeam must be used within TeamProvider')
  return ctx
}
