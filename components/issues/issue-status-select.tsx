'use client'

import { useState } from 'react'
import { CheckCircle2, CircleDashed, Circle } from 'lucide-react'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { updateIssueStatus } from '@/app/(dashboard)/actions'
import { useRouter } from 'next/navigation'

const statuses = [
    { value: 'todo', label: 'To Do', icon: Circle, color: 'text-muted-foreground' },
    { value: 'in-progress', label: 'In Progress', icon: CircleDashed, color: 'text-yellow-500' },
    { value: 'done', label: 'Done', icon: CheckCircle2, color: 'text-green-500' },
]

export function IssueStatusSelect({
    issueId,
    currentStatus,
    disabled = false
}: {
    issueId: string
    currentStatus: string
    disabled?: boolean
}) {
    const [status, setStatus] = useState(currentStatus)
    const [isUpdating, setIsUpdating] = useState(false)
    const router = useRouter()

    const currentStatusObj = statuses.find(s => s.value === status) || statuses[0]
    const StatusIcon = currentStatusObj.icon

    async function handleStatusChange(newStatus: string) {
        if (newStatus === status || disabled) return

        setIsUpdating(true)
        setStatus(newStatus)
        try {
            const result = await updateIssueStatus(issueId, newStatus)
            if (result.error) {
                console.error(result.error)
                setStatus(status) // Rollback
            } else {
                router.refresh()
            }
        } catch (error) {
            console.error(error)
            setStatus(status) // Rollback
        } finally {
            setIsUpdating(false)
        }
    }

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                className="flex items-center gap-2 text-sm font-medium hover:bg-accent/50 p-1 rounded transition-colors outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isUpdating || disabled}
            >
                <StatusIcon className={`h-4 w-4 ${currentStatusObj.color}`} />
                <span>{currentStatusObj.label}</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-[180px]">
                {statuses.map((s) => {
                    const Icon = s.icon
                    return (
                        <DropdownMenuItem
                            key={s.value}
                            onClick={() => handleStatusChange(s.value)}
                            className="flex items-center gap-2 cursor-pointer"
                        >
                            <Icon className={`h-4 w-4 ${s.color}`} />
                            <span>{s.label}</span>
                        </DropdownMenuItem>
                    )
                })}
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
