import { createClient } from '@/lib/supabase/server'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Calendar, Bug, Lightbulb, CheckCircle2, CircleDashed, Circle } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { IssueStatusSelect } from '@/components/issues/issue-status-select'
import { IssuePrioritySelect } from '@/components/issues/issue-priority-select'
import { IssueDescriptionEditor } from '@/components/issues/issue-description-editor'
import { IssueAssigneeSelect } from '@/components/issues/issue-assignee-select'
import { IssueActivity } from '@/components/issues/issue-activity'

export const revalidate = 0 // Opt out of caching so view is always fresh

function getKindIcon(kind: string) {
    switch (kind) {
        case 'bug': return <Bug className="h-4 w-4 text-red-500" />
        case 'feature': return <Lightbulb className="h-4 w-4 text-blue-500" />
        default: return <CheckCircle2 className="h-4 w-4 text-gray-400" />
    }
}

// ... existing helper functions ...

// @ts-ignore
export default async function IssueDetailPage({ params }: { params: { id: string } }) {
    const supabase = await createClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        return null // Middleware handles redirect
    }

    // In Next.js 15+, params is a Promise that must be awaited
    const { id: issueId } = await params
    console.log('Fetching issue with ID:', issueId)

    const { data: issueRaw, error } = await supabase
        .from('issues')
        .select(`
            *,
            sprints(name),
            creator:profiles!creator_id(full_name, email),
            assignee:profiles!assignee_id(id, full_name, email),
            issue_comments(
              id, content, created_at, user:profiles!user_id(full_name, email)
            )
        `)
        .eq('id', issueId)
        .single()

    if (error || !issueRaw) {
        // ... (error handling remains similar or simplified)
        if (error) console.error('Supabase error fetching issue:', error)
        notFound()
    }

    const issue = issueRaw as any

    // Fetch user role for permissions
    const { data: teamMember } = await supabase
        .from('team_members')
        .select('role, team_id')
        .eq('user_id', user.id)
        .single()

    const userRole = (teamMember as any)?.role || 'member'
    const isAdmin = ['admin', 'lead', 'pm', 'PM'].includes(userRole)
    const isPIC = user.id === issue.assignee_id
    const teamId = (teamMember as any)?.team_id

    // Fetch team members for the assignee dropdown (only for admins)
    let teamMembers: any[] = []
    if (isAdmin) {
        const { data: members } = await supabase
            .from('profiles')
            .select('id, full_name, email')
            .in('id', (
                await supabase
                    .from('team_members')
                    .select('user_id')
                    .eq('team_id', teamId)
            ).data?.map((m: any) => m.user_id) || [])
        teamMembers = members || []
    }

    return (
        <div className="flex flex-col h-full bg-background max-w-4xl mx-auto w-full pt-8 px-6">
            <div className="mb-6">
                <Link href="/issues" className="text-muted-foreground hover:text-foreground flex items-center gap-2 text-sm max-w-fit mb-4">
                    <ArrowLeft className="w-4 h-4" />
                    Back to Issues
                </Link>

                <div className="flex items-center gap-3 mb-2 text-muted-foreground text-sm font-medium">
                    <span>{issue.id.substring(0, 8)}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                        {getKindIcon(issue.priority)} {issue.priority ? (issue.priority.charAt(0).toUpperCase() + issue.priority.slice(1)) : 'Task'}
                    </span>
                </div>

                <h1 className="text-3xl font-semibold tracking-tight text-foreground">{issue.title}</h1>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-6">
                {/* Main Content: Description */}
                <div className="md:col-span-2 space-y-6">
                    <div className="bg-card border border-border/50 rounded-lg p-6 min-h-[300px]">
                        <h3 className="text-sm font-medium text-muted-foreground mb-4">Description</h3>
                        <IssueDescriptionEditor
                            issueId={issue.id}
                            initialDescription={issue.description}
                            disabled={!isAdmin && !isPIC}
                        />
                    </div>

                    {/* Activity Section */}
                    {issue.issue_comments && (
                        <IssueActivity
                            issueId={issue.id}
                            comments={issue.issue_comments.sort((a: any, b: any) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())}
                        />
                    )}
                </div>

                {/* Sidebar: Metadata */}
                <div className="space-y-6">
                    <div className="bg-card border border-border/50 rounded-lg p-6 space-y-6">
                        {/* Status */}
                        <div>
                            <h3 className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Status</h3>
                            <IssueStatusSelect
                                issueId={issue.id}
                                currentStatus={issue.status}
                                disabled={!isAdmin && !isPIC}
                            />
                        </div>

                        {/* Priority */}
                        <div>
                            <h3 className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Priority</h3>
                            <IssuePrioritySelect
                                issueId={issue.id}
                                currentPriority={issue.priority_level}
                                disabled={!isAdmin && !isPIC}
                            />
                        </div>

                        {/* Sprint */}
                        <div>
                            <h3 className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Sprint</h3>
                            <div className="text-sm">
                                {issue.sprints?.name ? (
                                    <Badge variant="secondary" className="font-normal text-xs">{issue.sprints.name}</Badge>
                                ) : (
                                    <span className="text-muted-foreground italic">No sprint</span>
                                )}
                            </div>
                        </div>

                        {/* Assignee */}
                        <div>
                            <h3 className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Assignee</h3>
                            <IssueAssigneeSelect
                                issueId={issue.id}
                                currentAssigneeId={issue.assignee_id}
                                assigneeName={issue.assignee?.full_name || issue.assignee?.email}
                                teamMembers={teamMembers}
                                disabled={!isAdmin}
                            />
                        </div>

                        {/* Reporter */}
                        <div>
                            <h3 className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Reporter</h3>
                            <div className="text-sm">
                                {issue.creator?.full_name || issue.creator?.email || 'Unknown'}
                            </div>
                        </div>

                        {/* Created At */}
                        <div>
                            <h3 className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">Created</h3>
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Calendar className="w-4 h-4" />
                                {new Date(issue.created_at).toLocaleDateString()}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
