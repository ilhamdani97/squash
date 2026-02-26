import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import {
    Bug,
    Lightbulb,
    CheckCircle2,
    CircleDashed,
    Circle,
    ArrowRight,
    Plus
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { IssueListWithFilters } from '@/components/issues/issue-list-with-filters'

function getKindIcon(kind: string) {
    switch (kind) {
        case 'bug': return <Bug className="h-4 w-4 text-red-500" />
        case 'feature': return <Lightbulb className="h-4 w-4 text-blue-500" />
        default: return <CheckCircle2 className="h-4 w-4 text-gray-400" />
    }
}

function getStatusIcon(status: string) {
    switch (status) {
        case 'todo': return <Circle className="h-4 w-4 text-muted-foreground" />
        case 'in-progress': return <CircleDashed className="h-4 w-4 text-yellow-500" />
        case 'done': return <CheckCircle2 className="h-4 w-4 text-green-500" />
        default: return <Circle className="h-4 w-4 text-muted-foreground" />
    }
}

function getStatusText(status: string) {
    switch (status) {
        case 'todo': return 'To Do'
        case 'in-progress': return 'In Progress'
        case 'done': return 'Done'
        default: return status
    }
}

export default async function IssuesPage() {
    const supabase = await createClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()

    // Fetch user team AND role
    const { data: teamMember } = user ? await supabase
        .from('team_members')
        .select('team_id, role')
        .eq('user_id', user.id)
        .limit(1)
        .single() : { data: null }

    const userRole = (teamMember as any)?.role || 'member'
    const isAdmin = ['admin', 'lead', 'pm', 'PM'].includes(userRole)
    const teamId = (teamMember as any)?.team_id

    // Fetch from DB
    const { data: issuesFromDb } = await supabase
        .from('issues')
        .select(`
            *,
            profiles:assignee_id(id, full_name, avatar_url, email),
            sprint:sprints(id, name)
        `)
        .order('created_at', { ascending: false })

    const issues = (issuesFromDb || []) as any[]

    if (!teamId) {
        return <div className="p-8 text-center text-muted-foreground border border-dashed rounded-lg">You are not part of any team.</div>
    }

    const { data: teamMembers } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .in('id', (
            await supabase
                .from('team_members')
                .select('user_id')
                .eq('team_id', teamId)
        ).data?.map((m: any) => m.user_id) || [])

    // Fetch sprints for the cycle filter
    const { data: sprints } = await supabase
        .from('sprints')
        .select('id, name')
        .eq('team_id', teamId)
        .order('created_at', { ascending: false })

    return (
        <div className="flex flex-col h-full bg-background rounded-md border border-border/50">
            <div className="flex items-center justify-between border-b border-border/50 px-4 py-3">
                <h2 className="text-sm font-semibold tracking-tight">All Issues</h2>
                <div className="flex gap-2">
                    {isAdmin && (
                        <Link href="/issues/new">
                            <Button variant="default" size="sm" className="h-8 shadow-none font-medium gap-1 text-xs px-3">
                                <Plus className="w-3.5 h-3.5" />
                                New Issue
                            </Button>
                        </Link>
                    )}
                </div>
            </div>

            <IssueListWithFilters
                initialIssues={issues}
                teamMembers={teamMembers || []}
                sprints={sprints || []}
                userRole={userRole}
                currentUserId={user?.id || ''}
            />
        </div>
    )
}

