import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Sidebar } from '@/components/layout/sidebar'
import { Header } from '@/components/layout/header'
import { CreateIssueModal } from '@/components/issues/create-issue-modal'

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const supabase = await createClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .maybeSingle()

    // Get the user's first team and role
    const { data: teamMemberRaw, error: teamError } = await supabase
        .from('team_members')
        .select('team_id, role, teams(*)')
        .eq('user_id', user.id)
        .maybeSingle()

    if (teamError) {
        console.log('Error or no team found for user:', user.email, teamError.message)
    }

    const teamMember = teamMemberRaw as any;
    let activeTeam = null;
    let userRole = 'member';

    if (teamMember) {
        // Handle both single object and array cases for safety
        activeTeam = Array.isArray(teamMember.teams) ? teamMember.teams[0] : teamMember.teams;
        userRole = teamMember.role;
        console.log('User role detected:', userRole, 'Team:', activeTeam?.name)
    } else {
        console.log('No team_member record found for user:', user.email)
    }

    const isAdmin = ['admin', 'lead', 'pm', 'PM'].includes(userRole)

    return (
        <div className="flex h-screen w-full bg-background overflow-hidden text-foreground">
            <div className="hidden md:block w-60 border-r border-border/50 shrink-0">
                <Sidebar role={userRole} />
            </div>
            <div className="flex flex-1 flex-col min-w-0">
                <Header user={user} profile={profile} team={activeTeam} />
                <main className="flex-1 overflow-auto p-4 md:p-6 lg:p-8">
                    {children}
                </main>
            </div>
            <CreateIssueModal role={userRole} />
        </div>
    )
}
