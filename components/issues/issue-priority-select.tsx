'use client'

import { useState } from 'react'
import { ArrowUpToLine, ArrowUp, Equal, ArrowDown, Minus } from 'lucide-react'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { updateIssuePriority } from '@/app/(dashboard)/actions'
import { useRouter } from 'next/navigation'

const priorities = [
    { value: 'urgent', label: 'Urgent', icon: ArrowUpToLine, color: 'text-red-500' },
    { value: 'high', label: 'High', icon: ArrowUp, color: 'text-orange-500' },
    { value: 'medium', label: 'Medium', icon: Equal, color: 'text-yellow-500' },
    { value: 'low', label: 'Low', icon: ArrowDown, color: 'text-blue-500' },
    { value: 'none', label: 'No Priority', icon: Minus, color: 'text-muted-foreground' },
]

export function IssuePrioritySelect({
    issueId,
    currentPriority,
    disabled = false
}: {
    issueId: string
    currentPriority: string
    disabled?: boolean
}) {
    const [priority, setPriority] = useState(currentPriority || 'medium')
    const [isUpdating, setIsUpdating] = useState(false)
    const router = useRouter()

    const currentPriorityObj = priorities.find(p => p.value === priority) || priorities[2]
    const PriorityIcon = currentPriorityObj.icon

    async function handlePriorityChange(newPriority: string) {
        if (newPriority === priority || disabled) return

        setIsUpdating(true)
        setStatus(newPriority)
        try {
            const result = await updateIssuePriority(issueId, newPriority)
            if (result.error) {
                console.error(result.error)
                setStatus(priority) // Rollback
            } else {
                router.refresh()
            }
        } catch (error) {
            console.error(error)
            setStatus(priority) // Rollback
        } finally {
            setIsUpdating(false)
        }
    }

    // Helper to set state without conflict
    const setStatus = setPriority

    return (
        <DropdownMenu>
            <DropdownMenuTrigger
                className="flex items-center gap-2 text-sm font-medium hover:bg-accent/50 p-1 rounded transition-colors outline-none disabled:opacity-50 disabled:cursor-not-allowed"
                disabled={isUpdating || disabled}
            >
                <PriorityIcon className={`h-4 w-4 ${currentPriorityObj.color}`} />
                <span>{currentPriorityObj.label}</span>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-[180px]">
                {priorities.map((p) => {
                    const Icon = p.icon
                    return (
                        <DropdownMenuItem
                            key={p.value}
                            onClick={() => handlePriorityChange(p.value)}
                            className="flex items-center gap-2 cursor-pointer"
                        >
                            <Icon className={`h-4 w-4 ${p.color}`} />
                            <span>{p.label}</span>
                        </DropdownMenuItem>
                    )
                })}
            </DropdownMenuContent>
        </DropdownMenu>
    )
}
