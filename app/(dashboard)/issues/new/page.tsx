import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { NewIssueForm } from '@/components/issues/new-issue-form'

export default async function NewIssuePage() {
    const supabase = await createClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    // Fetch user role
    const { data: teamMember } = await supabase
        .from('team_members')
        .select('role')
        .eq('user_id', user.id)
        .single()

    const isAdmin = (teamMember as any)?.role === 'admin'

    if (!isAdmin) {
        redirect('/issues')
    }

    // Fetch user's team_id
    const { data: userTeam } = await supabase
        .from('team_members')
        .select('team_id')
        .eq('user_id', user.id)
        .single()

    const teamId = (userTeam as any)?.team_id

    // Fetch team members
    const { data: teamMembersRaw } = await supabase
        .from('team_members')
        .select('user_id')
        .eq('team_id', teamId) as { data: { user_id: string }[] | null }

    const userIds = (teamMembersRaw || []).map(m => m.user_id)

    const { data: teamMembers } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .in('id', userIds)

    // Fetch active sprints
    const { data: sprints } = await supabase
        .from('sprints')
        .select('id, name')
        .eq('team_id', teamId)
        .order('created_at', { ascending: false })

    return <NewIssueForm teamMembers={teamMembers || []} sprints={sprints || []} />
}
