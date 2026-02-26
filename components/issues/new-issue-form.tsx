'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { createIssue } from '@/app/(dashboard)/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { RichTextEditor } from '@/components/issues/rich-text-editor'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export function NewIssueForm({
    teamMembers,
    sprints
}: {
    teamMembers: any[],
    sprints: any[]
}) {
    const router = useRouter()
    const [isPending, setIsPending] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const [description, setDescription] = useState('')
    const formRef = useRef<HTMLFormElement>(null)

    async function handleSubmit(formData: FormData) {
        setIsPending(true)
        setError(null)

        // Make sure description is included in formData
        formData.set('description', description)

        const result = await createIssue(formData)

        setIsPending(false)

        if (result?.error) {
            setError(result.error)
        } else {
            router.push('/issues')
            router.refresh()
        }
    }

    return (
        <div className="flex flex-col h-full bg-background max-w-3xl mx-auto w-full pt-8 px-6">
            <div className="mb-6 flex flex-col gap-4">
                <Link href="/issues" className="text-muted-foreground hover:text-foreground flex items-center gap-2 text-sm max-w-fit">
                    <ArrowLeft className="w-4 h-4" />
                    Back to Issues
                </Link>
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold tracking-tight">Create New Issue</h2>
                </div>
            </div>

            <form ref={formRef} action={handleSubmit} className="space-y-6">
                <div className="bg-card border border-border/50 rounded-lg p-6 shadow-sm">
                    <div className="space-y-4">
                        <Input
                            id="title"
                            name="title"
                            placeholder="Issue title"
                            className="text-2xl font-semibold shadow-none border-x-0 border-t-0 border-b-border rounded-none focus-visible:ring-0 px-0 h-12"
                            required
                            autoFocus
                        />
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-muted-foreground">Description</label>
                            <RichTextEditor
                                value={description}
                                onChange={setDescription}
                                placeholder="Add issue description, screenshots, or links..."
                                className="min-h-[250px]"
                            />
                        </div>
                    </div>

                    <div className="flex flex-wrap gap-6 pt-6 mt-6 border-t border-border/50">
                        <div className="space-y-2 w-[140px]">
                            <label className="text-sm font-medium text-muted-foreground">Kind</label>
                            <Select name="kind" defaultValue="task">
                                <SelectTrigger className="h-9">
                                    <SelectValue placeholder="Select kind" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="bug">Bug</SelectItem>
                                    <SelectItem value="feature">Feature</SelectItem>
                                    <SelectItem value="task">Task</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2 w-[140px]">
                            <label className="text-sm font-medium text-muted-foreground">Platform</label>
                            <Select name="platform" defaultValue="web">
                                <SelectTrigger className="h-9">
                                    <SelectValue placeholder="Select platform" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="web">Web</SelectItem>
                                    <SelectItem value="mobile">Mobile</SelectItem>
                                    <SelectItem value="tv_android">Android TV</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2 w-[140px]">
                            <label className="text-sm font-medium text-muted-foreground">Priority</label>
                            <Select name="priority_level" defaultValue="medium">
                                <SelectTrigger className="h-9">
                                    <SelectValue placeholder="Select priority" />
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

                        <div className="space-y-2 w-[140px]">
                            <label className="text-sm font-medium text-muted-foreground">Status</label>
                            <Select name="status" defaultValue="backlog">
                                <SelectTrigger className="h-9">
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

                        <div className="space-y-2 w-[180px]">
                            <label className="text-sm font-medium text-muted-foreground">Assignee</label>
                            <Select name="assignee_id">
                                <SelectTrigger className="h-9">
                                    <SelectValue placeholder="Unassigned" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">Unassigned</SelectItem>
                                    {teamMembers.map(member => (
                                        <SelectItem key={member.id} value={member.id}>
                                            {member.full_name || member.email}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2 w-[180px]">
                            <label className="text-sm font-medium text-muted-foreground">Sprint</label>
                            <Select name="sprint_id">
                                <SelectTrigger className="h-9">
                                    <SelectValue placeholder="No sprint" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="none">No sprint</SelectItem>
                                    {sprints.map(sprint => (
                                        <SelectItem key={sprint.id} value={sprint.id}>
                                            {sprint.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </div>

                {error && <p className="text-sm text-red-500 font-medium">{error}</p>}

                <div className="flex justify-end gap-3 pt-4">
                    <Button type="button" variant="outline" onClick={() => router.back()} disabled={isPending}>
                        Cancel
                    </Button>
                    <Button type="submit" disabled={isPending} className="min-w-[120px]">
                        {isPending ? 'Saving...' : 'Create issue'}
                    </Button>
                </div>
            </form>
        </div>
    )
}
