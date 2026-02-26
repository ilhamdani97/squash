import { createClient } from '@/lib/supabase/server'
import { BacklogListWithFilters } from '@/components/issues/backlog-list-with-filters'

export default async function BacklogPage() {
    const supabase = await createClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) return null

    const { data: teamMemberRaw } = await supabase
        .from('team_members')
        .select('team_id, role')
        .eq('user_id', user.id)
        .limit(1)
        .single()

    const teamMember = teamMemberRaw as any
    if (!teamMember) return <div>No team found.</div>

    const { data: issuesFromDb } = await supabase
        .from('issues')
        .select('*, profiles:assignee_id(id, full_name, avatar_url, email)')
        .is('sprint_id', null)
        .eq('team_id', teamMember.team_id)
        .order('created_at', { ascending: false })

    const { data: activeSprintsRaw } = await supabase
        .from('sprints')
        .select('id, name')
        .eq('team_id', teamMember.team_id)
        .eq('status', 'active')

    const { data: teamMembersRaw } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .in('id', (
            await supabase
                .from('team_members')
                .select('user_id')
                .eq('team_id', teamMember.team_id)
        ).data?.map((m: any) => m.user_id) || [])

    return (
        <div className="flex flex-col h-full bg-background rounded-md border border-border/50">
            <div className="flex items-center justify-between border-b border-border/50 px-4 py-3">
                <h2 className="text-sm font-semibold tracking-tight">Backlog</h2>
            </div>

            <BacklogListWithFilters
                initialIssues={(issuesFromDb || []) as any[]}
                teamMembers={teamMembersRaw || []}
                activeSprints={activeSprintsRaw || []}
                userRole={teamMember.role}
                currentUserId={user.id}
            />
        </div>
    )
}
