'use client'

import { useEffect, useState, useRef } from 'react'
import { createIssue } from '@/app/(dashboard)/actions'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

export function CreateIssueModal({ role }: { role?: string }) {
    const [open, setOpen] = useState(false)
    const isAdmin = role === 'admin'
    const [isPending, setIsPending] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const formRef = useRef<HTMLFormElement>(null)

    useEffect(() => {
        const down = (e: KeyboardEvent) => {
            // Prevent triggering 'C' if user is typing in an input or textarea
            if (
                isAdmin &&
                e.key.toLowerCase() === 'c' &&
                !(e.target instanceof HTMLInputElement) &&
                !(e.target instanceof HTMLTextAreaElement)
            ) {
                e.preventDefault()
                setOpen((open) => !open)
            }
        }

        document.addEventListener('keydown', down)
        return () => document.removeEventListener('keydown', down)
    }, [])

    async function handleSubmit(formData: FormData) {
        setIsPending(true)
        setError(null)

        // Default values if select components don't populate formData correctly depending on their standard behavior
        // Shadcn selects use hidden inputs implicitly, but let's be safe

        const result = await createIssue(formData)

        setIsPending(false)

        if (result?.error) {
            setError(result.error)
        } else {
            setOpen(false)
            formRef.current?.reset()
        }
    }

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle>Create Issue</DialogTitle>
                    <DialogDescription>
                        Press <kbd className="pointer-events-none inline-flex h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium text-muted-foreground opacity-100">C</kbd> anywhere to open this dialog.
                    </DialogDescription>
                </DialogHeader>

                <form ref={formRef} action={handleSubmit} className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Input
                            id="title"
                            name="title"
                            placeholder="Issue title"
                            className="text-lg font-medium shadow-none border-x-0 border-t-0 rounded-none focus-visible:ring-0 px-0 h-10"
                            required
                            autoFocus
                        />
                    </div>
                    <div className="space-y-2">
                        <Textarea
                            id="description"
                            name="description"
                            placeholder="Add description..."
                            className="min-h-[100px] shadow-none border-0 rounded-none focus-visible:ring-0 px-0 resize-none"
                        />
                    </div>

                    <div className="flex flex-wrap gap-4 pt-4 border-t border-border/50">
                        <div className="space-y-1 w-[120px]">
                            <label className="text-xs text-muted-foreground">Kind</label>
                            <Select name="kind" defaultValue="task">
                                <SelectTrigger className="h-8 text-xs">
                                    <SelectValue placeholder="Select kind" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="bug">Bug</SelectItem>
                                    <SelectItem value="feature">Feature</SelectItem>
                                    <SelectItem value="task">Task</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1 w-[120px]">
                            <label className="text-xs text-muted-foreground">Platform</label>
                            <Select name="platform" defaultValue="web">
                                <SelectTrigger className="h-8 text-xs">
                                    <SelectValue placeholder="Select platform" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="web">Web</SelectItem>
                                    <SelectItem value="mobile">Mobile</SelectItem>
                                    <SelectItem value="tv_android">Android TV</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1 w-[120px]">
                            <label className="text-xs text-muted-foreground">Priority</label>
                            <Select name="priority_level" defaultValue="medium">
                                <SelectTrigger className="h-8 text-xs">
                                    <SelectValue placeholder="Priority" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="urgent">Urgent</SelectItem>
                                    <SelectItem value="high">High</SelectItem>
                                    <SelectItem value="medium">Medium</SelectItem>
                                    <SelectItem value="low">Low</SelectItem>
                                    <SelectItem value="none">No Priority</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-1 w-[120px]">
                            <label className="text-xs text-muted-foreground">Status</label>
                            <Select name="status" defaultValue="backlog">
                                <SelectTrigger className="h-8 text-xs">
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="backlog">Backlog</SelectItem>
                                    <SelectItem value="todo">Todo</SelectItem>
                                    <SelectItem value="in-progress">In Progress</SelectItem>
                                    <SelectItem value="done">Done</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                    </div>

                    {error && <p className="text-sm text-red-500 font-medium">{error}</p>}

                    <DialogFooter className="pt-4 border-t border-border/50 mt-4">
                        <Button type="button" variant="ghost" onClick={() => setOpen(false)} disabled={isPending}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={isPending}>
                            {isPending ? 'Saving...' : 'Create issue'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    )
}
