'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { addIssueComment } from '@/app/(dashboard)/actions'
import { useRouter } from 'next/navigation'
import ReactMarkdown from 'react-markdown'
import { formatDistanceToNow } from 'date-fns'

export function IssueActivity({
    issueId,
    comments = []
}: {
    issueId: string
    comments: any[]
}) {
    const [content, setContent] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const router = useRouter()

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        if (!content.trim()) return

        setIsSubmitting(true)
        try {
            const result = await addIssueComment(issueId, content)
            if (result.error) {
                console.error(result.error)
            } else {
                setContent('')
                router.refresh()
            }
        } catch (error) {
            console.error(error)
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <div className="space-y-6 mt-8">
            <h3 className="text-sm font-medium text-muted-foreground border-b border-border/50 pb-2">Activity</h3>

            <div className="space-y-6">
                {comments.length === 0 ? (
                    <p className="text-sm text-muted-foreground italic">No comments yet.</p>
                ) : (
                    comments.map((comment) => (
                        <div key={comment.id} className="flex gap-4">
                            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-accent flex items-center justify-center text-xs font-medium uppercase mt-1">
                                {(comment.user?.full_name || comment.user?.email || '?').charAt(0)}
                            </div>
                            <div className="flex-1 space-y-1 bg-card border border-border/50 rounded-lg p-4 shadow-sm">
                                <div className="flex items-center justify-between">
                                    <div className="font-medium text-sm">
                                        {comment.user?.full_name || comment.user?.email || 'Unknown User'}
                                    </div>
                                    <div className="text-xs text-muted-foreground">
                                        {formatDistanceToNow(new Date(comment.created_at), { addSuffix: true })}
                                    </div>
                                </div>
                                <div className="text-sm prose prose-neutral dark:prose-invert max-w-none pt-2">
                                    <ReactMarkdown>{comment.content}</ReactMarkdown>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            <div className="flex gap-4 pt-4 border-t border-border/50">
                <div className="flex-shrink-0 w-8 h-8 rounded-full bg-accent flex items-center justify-center text-xs font-medium mt-1">
                    {/* Placeholder for current user avatar */}
                    U
                </div>
                <form onSubmit={handleSubmit} className="flex-1 relative">
                    <Textarea
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        placeholder="Leave a comment... (Markdown supported)"
                        className="min-h-[100px] resize-y pb-12 shadow-sm focus-visible:ring-1"
                        disabled={isSubmitting}
                    />
                    <div className="absolute right-2 bottom-2 flex justify-end">
                        <Button
                            type="submit"
                            size="sm"
                            disabled={isSubmitting || !content.trim()}
                        >
                            {isSubmitting ? 'Posting...' : 'Post Comment'}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    )
}
