import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'
import {
    Bug,
    Lightbulb,
    CheckCircle2,
    CircleDashed,
    Circle,
    ArrowRight,
    KanbanSquare,
    ListTodo
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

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

export default async function DashboardPage() {
    const supabase = await createClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) return null

    // Get user's team AND role
    const { data: teamMemberRaw, error: teamError } = await supabase
        .from('team_members')
        .select('team_id, role')
        .eq('user_id', user.id)
        .maybeSingle()

    if (teamError) {
        console.error('Error fetching team member:', teamError)
    }

    const teamMember = teamMemberRaw as { team_id: string; role: string } | null;

    if (!teamMember) {
        return (
            <div className="flex flex-col items-center justify-center h-[50vh] gap-4">
                <div className="p-8 text-center text-muted-foreground border border-dashed rounded-lg max-w-md">
                    <p className="font-medium text-foreground mb-1">No Team Found</p>
                    <p className="text-sm">You are not part of any team yet. Please contact your administrator or join a team to see your dashboard.</p>
                </div>
                <Link href="/login">
                    <Button variant="outline" size="sm">Back to Login</Button>
                </Link>
            </div>
        )
    }

    const userRole = teamMember.role;
    const isAdmin = ['admin', 'lead', 'pm', 'PM'].includes(userRole);
    const teamId = teamMember.team_id;

    if (isAdmin) {
        // --- ADMIN VIEW ---
        
        // Fetch Active Sprint
        const { data: activeSprint } = await (supabase as any)
            .from('sprints')
            .select('id, name')
            .eq('team_id', teamId)
            .eq('status', 'active')
            .maybeSingle();

        // Fetch Sprint Issues
        let sprintIssues: any[] = []
        if (activeSprint) {
            const { data } = await supabase
                .from('issues')
                .select('*, profiles:assignee_id(id, full_name, avatar_url, email)')
                .eq('sprint_id', activeSprint.id)
                .order('created_at', { ascending: false })
            sprintIssues = (data || []) as any[]
        }

        // Fetch Recent Backlog
        const { data: recentBacklog } = await supabase
            .from('issues')
            .select('id, title, status, priority, platform')
            .is('sprint_id', null)
            .eq('team_id', teamId)
            .order('created_at', { ascending: false })
            .limit(5)

        // Count backlog
        const { count: backlogCount } = await supabase
            .from('issues')
            .select('id', { count: 'exact', head: true })
            .is('sprint_id', null)
            .eq('team_id', teamId)

        return (
            <div className="flex flex-col gap-6">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight">Dashboard Overview</h1>
                    <p className="text-muted-foreground text-sm mt-1">Hello, here is the current status of your team.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="col-span-1 md:col-span-2 rounded-lg border border-border/50 bg-card flex flex-col h-[400px]">
                        <div className="flex items-center justify-between border-b border-border/50 px-4 py-3">
                            <div className="flex items-center gap-2">
                                <KanbanSquare className="h-4 w-4 text-muted-foreground" />
                                <h2 className="text-sm font-semibold tracking-tight">Active Sprint</h2>
                                {activeSprint && (
                                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-5 bg-accent font-normal">
                                        {activeSprint?.name}
                                    </Badge>
                                )}
                            </div>
                            <Link href="/sprints">
                                <Button variant="ghost" size="sm" className="h-7 text-xs px-2 text-muted-foreground hover:text-foreground">
                                    View Board <ArrowRight className="h-3 w-3 ml-1" />
                                </Button>
                            </Link>
                        </div>
                        <div className="flex-1 overflow-auto">
                            {sprintIssues.length === 0 ? (
                                <div className="flex h-full items-center justify-center text-sm text-muted-foreground bg-muted/5">
                                    No active sprint or no issues in the current sprint.
                                </div>
                            ) : (
                                <div className="divide-y divide-border/50">
                                    {sprintIssues.map((issue) => (
                                        <Link
                                            key={issue.id}
                                            href={`/issues/${issue.id}`}
                                            className="group flex flex-col gap-2 px-4 py-3 hover:bg-muted/50 transition-colors"
                                        >
                                            <div className="flex items-center gap-2">
                                                {getKindIcon(issue.priority || 'task')}
                                                <span className="text-sm font-medium text-foreground truncate">{issue.title}</span>
                                            </div>
                                            <div className="flex items-center gap-3 pl-6">
                                                <div className="flex items-center gap-1.5 text-muted-foreground">
                                                    {getStatusIcon(issue.status || 'todo')}
                                                    <span className="text-xs">{issue.status}</span>
                                                </div>
                                                <span className="text-xs text-muted-foreground">{issue.id.substring(0, 8)}</span>
                                                {issue.platform && (
                                                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-accent/50 text-muted-foreground">
                                                        {issue.platform}
                                                    </span>
                                                )}
                                                {issue.profiles && (
                                                    <span className="text-xs text-muted-foreground ml-auto">
                                                        {issue.profiles.full_name || issue.profiles.email}
                                                    </span>
                                                )}
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="col-span-1 rounded-lg border border-border/50 bg-card flex flex-col h-[400px]">
                        <div className="flex items-center justify-between border-b border-border/50 px-4 py-3">
                            <div className="flex items-center gap-2">
                                <ListTodo className="h-4 w-4 text-muted-foreground" />
                                <h2 className="text-sm font-semibold tracking-tight">Recent Backlog</h2>
                                <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-5 bg-accent font-normal">
                                    {backlogCount || 0}
                                </Badge>
                            </div>
                            <Link href="/backlog">
                                <Button variant="ghost" size="sm" className="h-7 text-xs px-2 text-muted-foreground hover:text-foreground">
                                    View All
                                </Button>
                            </Link>
                        </div>
                        <div className="flex-1 overflow-auto">
                            {((recentBacklog || []) as any[]).length === 0 ? (
                                <div className="flex h-full items-center justify-center text-sm text-muted-foreground bg-muted/5">
                                    Backlog is empty.
                                </div>
                            ) : (
                                <div className="divide-y divide-border/50">
                                    {((recentBacklog || []) as any[]).map((issue: any) => (
                                        <Link
                                            key={issue.id}
                                            href={`/issues/${issue.id}`}
                                            className="group flex flex-col gap-1.5 px-4 py-3 hover:bg-muted/50 transition-colors"
                                        >
                                            <div className="flex items-center gap-2">
                                                <div className="shrink-0">{getKindIcon(issue.priority || 'task')}</div>
                                                <span className="text-sm font-medium text-foreground truncate">{issue.title}</span>
                                            </div>
                                            <div className="flex items-center gap-2 pl-6">
                                                <span className="text-xs text-muted-foreground">{issue.id.substring(0, 8)}</span>
                                                {issue.platform && (
                                                    <span className="text-[10px] px-1 py-0 rounded bg-accent/50 text-muted-foreground">
                                                        {issue.platform}
                                                    </span>
                                                )}
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        )
    }

    // --- NORMAL MEMBER VIEW ---
    
    // Fetch only issues assigned to THIS user
    const { data: myIssues } = await supabase
        .from('issues')
        .select(`
            id, title, status, priority, platform, sprint_id,
            sprint:sprints(name)
        `)
        .eq('assignee_id', user.id)
        .order('created_at', { ascending: false })

    const issues = (myIssues || []) as any[]
    
    // Group by status
    const inProgressIssues = issues.filter(i => i.status === 'in-progress')
    const todoIssues = issues.filter(i => i.status === 'todo')
    
    return (
        <div className="flex flex-col gap-6">
            <div>
                <h1 className="text-2xl font-bold tracking-tight">My Work</h1>
                <p className="text-muted-foreground text-sm mt-1">Issues assigned to you.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-lg border border-border/50 bg-card flex flex-col">
                    <div className="flex items-center justify-between border-b border-border/50 px-4 py-3 bg-muted/5">
                        <div className="flex items-center gap-2">
                            <CircleDashed className="h-4 w-4 text-yellow-500" />
                            <h2 className="text-sm font-semibold tracking-tight">In Progress</h2>
                            <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-5 bg-accent font-normal">
                                {inProgressIssues.length}
                            </Badge>
                        </div>
                    </div>
                    <div className="flex-1 p-2">
                        {inProgressIssues.length === 0 ? (
                            <div className="flex h-32 items-center justify-center text-sm text-muted-foreground">
                                Nothing in progress.
                            </div>
                        ) : (
                            <div className="flex flex-col gap-1">
                                {inProgressIssues.map((issue) => (
                                    <Link
                                        key={issue.id}
                                        href={`/issues/${issue.id}`}
                                        className="group rounded-md border border-transparent hover:border-border/50 hover:bg-muted/30 p-2.5 transition-all"
                                    >
                                        <div className="flex items-start gap-2">
                                            <div className="mt-0.5 shrink-0">{getKindIcon(issue.priority || 'task')}</div>
                                            <div className="flex flex-col gap-1 min-w-0">
                                                <span className="text-sm font-medium text-foreground leading-tight">{issue.title}</span>
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <span className="text-xs text-muted-foreground">{issue.id.substring(0, 8)}</span>
                                                    {issue.sprint && (
                                                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/10 text-primary font-medium">
                                                            {(issue.sprint as any).name}
                                                        </span>
                                                    )}
                                                    {issue.platform && (
                                                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-accent text-muted-foreground">
                                                            {issue.platform}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <div className="rounded-lg border border-border/50 bg-card flex flex-col">
                    <div className="flex items-center justify-between border-b border-border/50 px-4 py-3 bg-muted/5">
                        <div className="flex items-center gap-2">
                            <Circle className="h-4 w-4 text-muted-foreground" />
                            <h2 className="text-sm font-semibold tracking-tight">To Do</h2>
                            <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-5 bg-accent font-normal">
                                {todoIssues.length}
                            </Badge>
                        </div>
                    </div>
                    <div className="flex-1 p-2">
                        {todoIssues.length === 0 ? (
                            <div className="flex h-32 items-center justify-center text-sm text-muted-foreground">
                                No pending tasks.
                            </div>
                        ) : (
                            <div className="flex flex-col gap-1">
                                {todoIssues.map((issue) => (
                                    <Link
                                        key={issue.id}
                                        href={`/issues/${issue.id}`}
                                        className="group rounded-md border border-transparent hover:border-border/50 hover:bg-muted/30 p-2.5 transition-all"
                                    >
                                        <div className="flex items-start gap-2">
                                            <div className="mt-0.5 shrink-0">{getKindIcon(issue.priority || 'task')}</div>
                                            <div className="flex flex-col gap-1 min-w-0">
                                                <span className="text-sm font-medium text-foreground leading-tight">{issue.title}</span>
                                                <div className="flex items-center gap-2 flex-wrap">
                                                    <span className="text-xs text-muted-foreground">{issue.id.substring(0, 8)}</span>
                                                    {issue.sprint ? (
                                                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-primary/10 text-primary font-medium">
                                                            {(issue.sprint as any).name}
                                                        </span>
                                                    ) : (
                                                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                                                            Backlog
                                                        </span>
                                                    )}
                                                    {issue.platform && (
                                                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-accent text-muted-foreground">
                                                            {issue.platform}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
            
            {(issues.length > 0 && issues.filter(i => i.status === 'done').length > 0) && (
                <div className="mt-4">
                    <div className="flex items-center gap-2 mb-3">
                        <CheckCircle2 className="h-4 w-4 text-green-500" />
                        <h2 className="text-sm font-semibold tracking-tight">Recently Completed</h2>
                    </div>
                    <div className="gap-2 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
                        {issues.filter(i => i.status === 'done').slice(0, 3).map(issue => (
                            <Link
                                key={issue.id}
                                href={`/issues/${issue.id}`}
                                className="group rounded-md border border-border/50 bg-card p-3 hover:bg-muted/50 transition-colors flex items-center gap-3"
                            >
                                <div className="shrink-0">{getKindIcon(issue.priority || 'task')}</div>
                                <span className="text-sm text-muted-foreground truncate line-through">{issue.title}</span>
                            </Link>
                        ))}
                    </div>
                </div>
            )}
        </div>
    )
}
