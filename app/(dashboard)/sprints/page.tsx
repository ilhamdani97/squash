import { createClient } from '@/lib/supabase/server'
import {
    Bug,
    Lightbulb,
    CheckCircle2,
    CircleDashed,
    Circle,
    MoreHorizontal
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { CreateSprintModal } from '@/components/issues/create-sprint-modal'
import { BacklogRowActions } from '@/components/issues/backlog-row-actions'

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

export default async function SprintsPage() {
    const supabase = await createClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        return null
    }

    // Get user's team AND role
    const { data: teamMemberRaw } = await supabase
        .from('team_members')
        .select('team_id, role')
        .eq('user_id', user.id)
        .single()

    const teamMember = teamMemberRaw as any;
    if (!teamMember) return <div>No team found.</div>

    const userRole = teamMember.role;
    const isDevOrQA = userRole === 'developer' || userRole === 'qa'

    // Fetch active sprints and their associated issues
    const { data: activeSprintsRaw } = await supabase
        .from('sprints')
        .select('*, issues(*)')
        .eq('team_id', teamMember.team_id)
        .eq('status', 'active')
        .order('created_at', { ascending: false })

    const activeSprints = (activeSprintsRaw || []) as any[]

    // Fetch team members for the dropdown actions
    const { data: teamMembersRaw } = await supabase
        .from('profiles')
        .select('id, full_name, email')
        .in('id', (
            await supabase
                .from('team_members')
                .select('user_id')
                .eq('team_id', teamMember.team_id)
        ).data?.map((m: any) => m.user_id) || [])

    const teamMembers = teamMembersRaw || []

    return (
        <div className="flex flex-col gap-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold tracking-tight">Active Sprints</h1>
                <div className="flex gap-2">
                    {/* Only admin/lead/pm see create button */}
                    {['admin', 'lead', 'pm', 'PM'].includes(userRole) && (
                        <CreateSprintModal />
                    )}
                </div>
            </div>

            {activeSprints.length === 0 ? (
                <div className="flex h-40 flex-col items-center justify-center text-sm text-muted-foreground border border-border/50 border-dashed rounded-md">
                    <p>No active sprints found.</p>
                    <p className="mt-1">Create a sprint to start organizing your work.</p>
                </div>
            ) : (
                <div className="space-y-6">
                    {activeSprints.map((sprint) => {
                        const issues = sprint.issues || []
                        return (
                            <div key={sprint.id} className="flex flex-col bg-background rounded-md border border-border/50 overflow-hidden">
                                <div className="flex items-center justify-between border-b border-border/50 bg-muted/20 px-4 py-3">
                                    <div className="flex items-center gap-3">
                                        <h2 className="font-semibold tracking-tight">{sprint.name}</h2>
                                        {sprint.start_date && sprint.end_date && (
                                            <Badge variant="outline" className="text-xs font-normal text-muted-foreground border-border/50">
                                                {new Date(sprint.start_date).toLocaleDateString()} - {new Date(sprint.end_date).toLocaleDateString()}
                                            </Badge>
                                        )}
                                    </div>
                                    <Badge className="bg-green-500/10 text-green-500 hover:bg-green-500/20 shadow-none border-0">
                                        Active
                                    </Badge>
                                </div>

                                <div className="w-full overflow-auto">
                                    {issues.length === 0 ? (
                                        <div className="flex h-24 items-center justify-center text-sm text-muted-foreground">
                                            No issues in this sprint. Assign issues from the backlog.
                                        </div>
                                    ) : (
                                        <div className="divide-y divide-border/50">
                                            {issues.map((issue: any) => (
                                                <div
                                                    key={issue.id}
                                                    className="group flex items-center gap-3 px-4 py-2 hover:bg-muted/50 transition-colors cursor-pointer text-sm"
                                                >
                                                    <div className="shrink-0 flex items-center justify-center w-5">
                                                        {getKindIcon(issue.priority || 'task')}
                                                    </div>

                                                    <span className="text-muted-foreground w-20 shrink-0 font-medium truncate">
                                                        {issue.id.substring(0, 8)}...
                                                    </span>

                                                    <span className="font-medium text-foreground truncate flex-1">
                                                        {issue.title}
                                                    </span>

                                                    <div className="flex items-center gap-2 shrink-0 w-28 text-muted-foreground">
                                                        {getStatusIcon(issue.status || 'todo')}
                                                        <span className="text-xs">{getStatusText(issue.status || 'todo')}</span>
                                                    </div>

                                                    <div className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                                                        <BacklogRowActions
                                                            issueId={issue.id}
                                                            activeSprints={activeSprints.map(s => ({ id: s.id, name: s.name }))}
                                                            role={userRole}
                                                            teamMembers={teamMembers}
                                                            currentUserId={user.id}
                                                            assigneeId={issue.assignee_id}
                                                            currentSprintId={sprint.id}
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}
