'use client'

import { useState } from 'react'
import { User, UserPlus } from 'lucide-react'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
    DropdownMenuSeparator
} from '@/components/ui/dropdown-menu'
import { updateIssueAssignee } from '@/app/(dashboard)/actions'
import { useRouter } from 'next/navigation'
import {
    Avatar,
    AvatarFallback,
    AvatarImage,
} from "@/components/ui/avatar"

interface IssueAssigneeSelectProps {
    issueId: string
    currentAssigneeId: string | null
    assigneeName: string | null
    teamMembers: { id: string; full_name: string | null; email: string }[]
    disabled?: boolean
}

export function IssueAssigneeSelect({
    issueId,
    currentAssigneeId,
    assigneeName,
    teamMembers,
    disabled = false
}: IssueAssigneeSelectProps) {
    const [isUpdating, setIsUpdating] = useState(false)
    const router = useRouter()

    async function handleAssignUser(userId: string | null) {
        if (userId === currentAssigneeId || disabled) return

        setIsUpdating(true)
        try {
            const result = await updateIssueAssignee(issueId, userId)
            if (result.error) {
                console.error(result.error)
            } else {
                router.refresh()
            }
        } catch (error) {
            console.error(error)
        } finally {
            setIsUpdating(false)
        }
    }

    const currentMember = teamMembers.find(m => m.id === currentAssigneeId)

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                className="flex items-center gap-2 text-sm font-medium hover:bg-accent/50 p-1 rounded transition-colors outline-none disabled:opacity-50 disabled:cursor-not-allowed w-full justify-start"
                disabled={isUpdating || disabled}
            >
                {currentAssigneeId ? (
                    <>
                        <Avatar className="h-6 w-6 border border-border/50">
                            <AvatarFallback className="text-[10px] bg-muted">
                                {(assigneeName || 'U').substring(0, 1).toUpperCase()}
                            </AvatarFallback>
                        </Avatar>
                        <span className="truncate">{assigneeName || 'Unknown User'}</span>
                    </>
                ) : (
                    <>
                        <div className="h-6 w-6 rounded-full border border-dashed border-border/50 flex items-center justify-center text-muted-foreground/30">
                            <User className="h-3 w-3" />
                        </div>
                        <span className="text-muted-foreground italic">Unassigned</span>
                    </>
                )}
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-[200px]">
                <DropdownMenuItem onClick={() => handleAssignUser(null)} className="cursor-pointer text-xs">
                    <UserPlus className="mr-2 h-3.5 w-3.5 text-muted-foreground" />
                    <span>Unassigned</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                {teamMembers.map((member) => (
                    <DropdownMenuItem
                        key={member.id}
                        onClick={() => handleAssignUser(member.id)}
                        className="flex items-center gap-2 cursor-pointer"
                    >
                        <Avatar className="h-5 w-5 border border-border/50">
                            <AvatarFallback className="text-[8px] bg-muted">
                                {(member.full_name || member.email || 'U').substring(0, 1).toUpperCase()}
                            </AvatarFallback>
                        </Avatar>
                        <span className="text-xs truncate">{member.full_name || member.email}</span>
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
