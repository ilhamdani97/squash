'use client'

import { useState } from 'react'
import { MoreHorizontal, Plus, User, ArrowRight, Inbox } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { assignToSprint, updateIssueAssignee, updateIssueStatus } from '@/app/(dashboard)/actions'
import { useRouter } from 'next/navigation'

interface BacklogRowActionsProps {
    issueId: string
    activeSprints: { id: string; name: string }[]
    role: string
    teamMembers: { id: string; full_name: string | null; email: string }[]
    currentUserId: string
    assigneeId: string | null
    currentSprintId?: string | null
}

export function BacklogRowActions({ 
    issueId, 
    activeSprints, 
    role, 
    teamMembers, 
    currentUserId, 
    assigneeId,
    currentSprintId = null
}: BacklogRowActionsProps) {
    const [isPending, setIsPending] = useState(false)
    const router = useRouter()
    const isAdmin = ['admin', 'lead', 'pm', 'PM'].includes(role || '')
    const isPIC = currentUserId === assigneeId

    // Only Admin or PIC can see the actions
    if (!isAdmin && !isPIC) return null

    async function handleAssignSprint(sprintId: string | 'backlog') {
        setIsPending(true)
        await assignToSprint(issueId, sprintId === 'backlog' ? 'none' : sprintId)
        setIsPending(false)
        router.refresh()
    }

    async function handleAssignUser(userId: string) {
        setIsPending(true)
        await updateIssueAssignee(issueId, userId)
        setIsPending(false)
        router.refresh()
    }

    async function handleMoveToTodo() {
        setIsPending(true)
        await updateIssueStatus(issueId, 'todo')
        setIsPending(false)
        router.refresh()
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="h-8 w-8 p-0" disabled={isPending}>
                    <span className="sr-only">Open menu</span>
                    <MoreHorizontal className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[200px]">
                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                <DropdownMenuSeparator />

                <DropdownMenuItem onClick={handleMoveToTodo} className="cursor-pointer">
                    <ArrowRight className="mr-2 h-4 w-4" />
                    <span>Move to Todo</span>
                </DropdownMenuItem>

                {isAdmin && (
                    <>
                        <DropdownMenuSeparator />

                        <DropdownMenuLabel className="text-xs text-muted-foreground font-normal">
                            Assign to Cycle
                        </DropdownMenuLabel>
                        
                        {currentSprintId && (
                            <DropdownMenuItem
                                onClick={() => handleAssignSprint('backlog')}
                                className="cursor-pointer text-xs"
                            >
                                <Inbox className="mr-2 h-3.5 w-3.5" />
                                <span>Move to Backlog</span>
                            </DropdownMenuItem>
                        )}

                        {activeSprints.filter(s => s.id !== currentSprintId).map((sprint) => (
                            <DropdownMenuItem
                                key={sprint.id}
                                onClick={() => handleAssignSprint(sprint.id)}
                                className="cursor-pointer text-xs"
                            >
                                <Plus className="mr-2 h-3.5 w-3.5" />
                                <span>{sprint.name}</span>
                            </DropdownMenuItem>
                        ))}

                        {activeSprints.length === 0 && !currentSprintId && (
                            <div className="px-2 py-1.5 text-[10px] text-muted-foreground italic">
                                No active cycles
                            </div>
                        )}

                        <DropdownMenuSeparator />

                        <DropdownMenuLabel className="text-xs text-muted-foreground font-normal">
                            Assign PIC
                        </DropdownMenuLabel>
                        {teamMembers.map((member) => (
                            <DropdownMenuItem
                                key={member.id}
                                onClick={() => handleAssignUser(member.id)}
                                className="cursor-pointer text-xs"
                            >
                                <User className="mr-2 h-3.5 w-3.5" />
                                <span>{member.full_name || member.email}</span>
                            </DropdownMenuItem>
                        ))}
                    </>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
