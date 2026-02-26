'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { RichTextEditor } from '@/components/issues/rich-text-editor'
import { useRouter } from 'next/navigation'
import { updateIssueDescription } from '@/app/(dashboard)/actions'
import ReactMarkdown from 'react-markdown'

export function IssueDescriptionEditor({
    issueId,
    initialDescription,
    disabled = false
}: {
    issueId: string
    initialDescription: string | null
    disabled?: boolean
}) {
    const [isEditing, setIsEditing] = useState(false)
    const [description, setDescription] = useState(initialDescription || '')
    const [isSaving, setIsSaving] = useState(false)
    const router = useRouter()

    async function handleSave() {
        setIsSaving(true)
        try {
            const result = await updateIssueDescription(issueId, description)
            if (result.error) {
                console.error(result.error)
            } else {
                setIsEditing(false)
                router.refresh()
            }
        } catch (error) {
            console.error(error)
        } finally {
            setIsSaving(false)
        }
    }

    if (isEditing) {
        return (
            <div className="space-y-4">
                <RichTextEditor
                    value={description}
                    onChange={setDescription}
                    placeholder="Add a description..."
                    className="min-h-[300px]"
                />
                <div className="flex gap-2 justify-end">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                            setIsEditing(false)
                            setDescription(initialDescription || '')
                        }}
                        disabled={isSaving}
                    >
                        Cancel
                    </Button>
                    <Button
                        variant="default"
                        size="sm"
                        onClick={handleSave}
                        disabled={isSaving}
                    >
                        {isSaving ? 'Saving...' : 'Save Changes'}
                    </Button>
                </div>
            </div>
        )
    }

    return (
        <div
            onClick={() => !disabled && setIsEditing(true)}
            className={`group relative min-h-[300px] p-2 -m-2 rounded transition-colors ${disabled ? 'cursor-default' : 'cursor-text hover:bg-accent/10'}`}
        >
            <div className="text-sm prose prose-neutral dark:prose-invert max-w-none prose-img:rounded-md prose-img:border prose-img:border-border/50">
                {description ? (
                    <ReactMarkdown>{description}</ReactMarkdown>
                ) : (
                    <p className="italic text-muted-foreground">Click to add description...</p>
                )}
            </div>
            {!disabled && (
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity text-xs text-muted-foreground font-medium bg-background/80 px-2 py-1 rounded border border-border shadow-sm">
                    Edit
                </div>
            )}
        </div>
    )
}
