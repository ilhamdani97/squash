'use client'

import { useState, useMemo } from 'react'
import Link from 'next/link'
import {
    Bug,
    Lightbulb,
    CheckCircle2,
    CircleDashed,
    Circle,
    Search,
    X,
    User
} from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/components/ui/avatar"
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip"
import { BacklogRowActions } from './backlog-row-actions'

interface IssueListWithFiltersProps {
    initialIssues: any[]
    teamMembers: any[]
    sprints: any[]
    userRole: string
    currentUserId: string
}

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

export function IssueListWithFilters({ 
    initialIssues, 
    teamMembers, 
    sprints, 
    userRole, 
    currentUserId 
}: IssueListWithFiltersProps) {
    const [searchQuery, setSearchQuery] = useState('')
    const [statusFilter, setStatusFilter] = useState<string>('all')
    const [assigneeFilter, setAssigneeFilter] = useState<string>('all')
    const [cycleFilter, setCycleFilter] = useState<string>('all')
    const [platformFilter, setPlatformFilter] = useState<string>('all')

    const platforms = useMemo(() => {
        const all = initialIssues.map(i => i.platform).filter(Boolean) as string[]
        return Array.from(new Set(all)).sort()
    }, [initialIssues])

    const filteredIssues = useMemo(() => {
        return initialIssues.filter(issue => {
            const matchesSearch = issue.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                issue.id.toLowerCase().includes(searchQuery.toLowerCase())

            const matchesStatus = statusFilter === 'all' || issue.status === statusFilter
            const matchesAssignee = assigneeFilter === 'all' || issue.assignee_id === assigneeFilter
            const matchesCycle = cycleFilter === 'all' || issue.sprint_id === cycleFilter
            const matchesPlatform = platformFilter === 'all' || issue.platform === platformFilter

            return matchesSearch && matchesStatus && matchesAssignee && matchesCycle && matchesPlatform
        })
    }, [initialIssues, searchQuery, statusFilter, assigneeFilter, cycleFilter, platformFilter])

    const clearFilters = () => {
        setSearchQuery('')
        setStatusFilter('all')
        setAssigneeFilter('all')
        setCycleFilter('all')
        setPlatformFilter('all')
    }

    const hasActiveFilters = searchQuery !== '' || statusFilter !== 'all' || assigneeFilter !== 'all' || cycleFilter !== 'all' || platformFilter !== 'all'

    return (
        <div className="flex flex-col h-full overflow-hidden">
            {/* Filter Bar */}
            <div className="flex items-center gap-4 px-4 py-2 border-b border-border/50 bg-muted/5 overflow-x-auto no-scrollbar">
                <div className="flex items-center gap-1.5 shrink-0">
                    <span className="text-[10px] font-bold tracking-wider text-muted-foreground uppercase">Filters</span>
                </div>

                <div className="relative w-64 shrink-0">
                    <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                    <Input
                        placeholder="Search keywords..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="h-8 pl-8 text-xs bg-background border-border/50 focus-visible:ring-1 focus-visible:ring-primary/20 shadow-none"
                    />
                </div>

                <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="h-8 w-[130px] text-xs bg-background border-border/50 shadow-none">
                        <SelectValue placeholder="All Status" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Status</SelectItem>
                        <SelectItem value="todo">To Do</SelectItem>
                        <SelectItem value="in-progress">In Progress</SelectItem>
                        <SelectItem value="done">Done</SelectItem>
                    </SelectContent>
                </Select>

                <Select value={assigneeFilter} onValueChange={setAssigneeFilter}>
                    <SelectTrigger className="h-8 w-[150px] text-xs bg-background border-border/50 shadow-none">
                        <SelectValue placeholder="All Assignees" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Assignees</SelectItem>
                        {teamMembers.map(member => (
                            <SelectItem key={member.id} value={member.id}>
                                {member.full_name || member.email}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                <Select value={cycleFilter} onValueChange={setCycleFilter}>
                    <SelectTrigger className="h-8 w-[130px] text-xs bg-background border-border/50 shadow-none">
                        <SelectValue placeholder="All Cycles" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Cycles</SelectItem>
                        {sprints.map(sprint => (
                            <SelectItem key={sprint.id} value={sprint.id}>
                                {sprint.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                <Select value={platformFilter} onValueChange={setPlatformFilter}>
                    <SelectTrigger className="h-8 w-[130px] text-xs bg-background border-border/50 shadow-none">
                        <SelectValue placeholder="All Platforms" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Platforms</SelectItem>
                        {platforms.map(p => (
                            <SelectItem key={p} value={p}>{p}</SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                {hasActiveFilters && (
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={clearFilters}
                        className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground shrink-0"
                    >
                        <X className="h-3.5 w-3.5 mr-1" />
                        Clear
                    </Button>
                )}
            </div>

            {/* List */}
            <div className="flex-1 w-full overflow-auto">
                {filteredIssues.length === 0 ? (
                    <div className="flex h-40 flex-col items-center justify-center text-sm text-muted-foreground gap-2">
                        <span>No issues match your filters.</span>
                        {hasActiveFilters && (
                            <Button variant="link" size="sm" onClick={clearFilters} className="text-xs h-auto p-0">
                                Reset filters
                            </Button>
                        )}
                    </div>
                ) : (
                    <div className="divide-y divide-border/50">
                        {filteredIssues.map((issue) => (
                            <div
                                key={issue.id}
                                className="group flex items-center gap-3 px-4 py-2 hover:bg-muted/50 transition-colors cursor-pointer text-sm relative"
                            >
                                <Link
                                    href={`/issues/${issue.id}`}
                                    className="absolute inset-0 z-0"
                                    aria-label={`View issue ${issue.title}`}
                                />

                                <div className="shrink-0 flex items-center justify-center w-5 z-10 pointer-events-none">
                                    {getKindIcon(issue.kind || 'task')}
                                </div>

                                <span className="text-muted-foreground w-20 shrink-0 font-medium truncate z-10 pointer-events-none">
                                    {issue.id.substring(0, 8)}
                                </span>

                                <span className="font-medium text-foreground truncate flex-1 z-10 pointer-events-none">
                                    {issue.title}
                                </span>

                                {issue.platform && (
                                    <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-5 bg-accent text-muted-foreground font-normal shrink-0 z-10 pointer-events-none">
                                        {issue.platform}
                                    </Badge>
                                )}

                                <div className="flex items-center gap-2 shrink-0 w-28 text-muted-foreground z-10 pointer-events-none">
                                    {getStatusIcon(issue.status || 'todo')}
                                    <span className="text-xs">{getStatusText(issue.status || 'todo')}</span>
                                </div>

                                {/* Assignee */}
                                <div className="hidden md:flex items-center shrink-0 w-8 z-10">
                                    {issue.profiles ? (
                                        <TooltipProvider>
                                            <Tooltip>
                                                <TooltipTrigger asChild slicer-safe="true">
                                                    <Avatar className="h-6 w-6 border border-border/50">
                                                        <AvatarImage src={issue.profiles.avatar_url || ''} />
                                                        <AvatarFallback className="text-[10px] bg-muted">
                                                            {(issue.profiles.full_name || issue.profiles.email || 'U').substring(0, 1).toUpperCase()}
                                                        </AvatarFallback>
                                                    </Avatar>
                                                </TooltipTrigger>
                                                <TooltipContent>
                                                    <p className="text-xs">{issue.profiles.full_name || issue.profiles.email}</p>
                                                </TooltipContent>
                                            </Tooltip>
                                        </TooltipProvider>
                                    ) : (
                                        <div className="h-6 w-6 rounded-full border border-dashed border-border/50 flex items-center justify-center text-muted-foreground/30">
                                            <User className="h-3 w-3" />
                                        </div>
                                    )}
                                </div>

                                <div className="opacity-0 group-hover:opacity-100 transition-opacity shrink-0 z-10 ml-2">
                                    <BacklogRowActions
                                        issueId={issue.id}
                                        activeSprints={sprints}
                                        role={userRole}
                                        teamMembers={teamMembers}
                                        currentUserId={currentUserId}
                                        assigneeId={issue.assignee_id}
                                        currentSprintId={issue.sprint_id}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
