'use client'

import { useState, useRef } from 'react'
import { Plus, Calendar } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { createSprint } from '@/app/(dashboard)/actions'
import { useRouter } from 'next/navigation'

export function CreateSprintModal() {
    const [open, setOpen] = useState(false)
    const [isPending, setIsPending] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const formRef = useRef<HTMLFormElement>(null)
    const router = useRouter()

    async function handleSubmit(formData: FormData) {
        setIsPending(true)
        setError(null)

        const result = await createSprint(formData)

        setIsPending(false)

        if (result?.error) {
            setError(result.error)
        } else {
            setOpen(false)
            router.refresh()
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="default" size="sm" className="h-8 shadow-none font-medium gap-1 text-xs px-3">
                    <Plus className="w-3.5 h-3.5" />
                    New Sprint
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <form ref={formRef} action={handleSubmit}>
                    <DialogHeader>
                        <DialogTitle>Create New Sprint</DialogTitle>
                        <DialogDescription>
                            Define the name and timeframe for the new sprint.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <label htmlFor="name" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Sprint Name</label>
                            <Input
                                id="name"
                                name="name"
                                placeholder="Sprint 2: Beta Work"
                                required
                                autoFocus
                            />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <label htmlFor="startDate" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Start Date</label>
                                <Input
                                    id="startDate"
                                    name="startDate"
                                    type="date"
                                />
                            </div>
                            <div className="grid gap-2">
                                <label htmlFor="endDate" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">End Date</label>
                                <Input
                                    id="endDate"
                                    name="endDate"
                                    type="date"
                                />
                            </div>
                        </div>
                    </div>
                    {error && <p className="text-sm text-red-500 mb-4">{error}</p>}
                    <DialogFooter>
                        <Button type="button" variant="ghost" onClick={() => setOpen(false)} disabled={isPending}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isPending}>
                            {isPending ? 'Creating...' : 'Create Sprint'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
