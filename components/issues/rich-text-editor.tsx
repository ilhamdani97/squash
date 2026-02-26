'use client'

import { useState, useRef, ChangeEvent } from 'react'
import { Bold, Italic, Link as LinkIcon, Image as ImageIcon, List, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { uploadAttachment } from '@/app/(dashboard)/actions'
import { cn } from '@/lib/utils'

interface RichTextEditorProps {
    value: string
    onChange: (value: string) => void
    placeholder?: string
    className?: string
}

export function RichTextEditor({ value, onChange, placeholder, className }: RichTextEditorProps) {
    const [isUploading, setIsUploading] = useState(false)
    const textareaRef = useRef<HTMLTextAreaElement>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)

    const insertText = (before: string, after: string = '') => {
        const textarea = textareaRef.current
        if (!textarea) return

        const start = textarea.selectionStart
        const end = textarea.selectionEnd
        const selectedText = value.substring(start, end)
        const newValue = value.substring(0, start) + before + selectedText + after + value.substring(end)

        onChange(newValue)

        // Restore focus and selection
        setTimeout(() => {
            textarea.focus()
            textarea.setSelectionRange(start + before.length, end + before.length)
        }, 0)
    }

    const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return

        setIsUploading(true)
        const formData = new FormData()
        formData.append('file', file)

        try {
            const result = await uploadAttachment(formData)
            if (result.url) {
                insertText(`![${file.name}](${result.url})`, '')
            } else if (result.error) {
                alert(result.error)
            }
        } catch (error) {
            console.error('Upload failed:', error)
            alert('Failed to upload image')
        } finally {
            setIsUploading(false)
            if (fileInputRef.current) fileInputRef.current.value = ''
        }
    }

    return (
        <div className={cn("flex flex-col border border-border/50 rounded-md bg-background focus-within:ring-1 focus-within:ring-primary/20 transition-all", className)}>
            {/* Toolbar */}
            <div className="flex items-center gap-1 p-1.5 border-b border-border/50 bg-muted/5">
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={() => insertText('**', '**')}
                    title="Bold"
                >
                    <Bold className="h-4 w-4" />
                </Button>
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={() => insertText('_', '_')}
                    title="Italic"
                >
                    <Italic className="h-4 w-4" />
                </Button>
                <div className="w-px h-4 bg-border/50 mx-1" />
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={() => insertText('[', '](url)')}
                    title="Link"
                >
                    <LinkIcon className="h-4 w-4" />
                </Button>
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                    title="Upload Image"
                >
                    {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImageIcon className="h-4 w-4" />}
                </Button>
                <div className="w-px h-4 bg-border/50 mx-1" />
                <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0"
                    onClick={() => insertText('- ', '')}
                    title="List"
                >
                    <List className="h-4 w-4" />
                </Button>
            </div>

            {/* Hidden File Input */}
            <input
                type="file"
                ref={fileInputRef}
                className="hidden"
                accept="image/*"
                onChange={handleImageUpload}
            />

            {/* Textarea */}
            <Textarea
                ref={textareaRef}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder || "Add description..."}
                className="min-h-[200px] border-0 focus-visible:ring-0 shadow-none resize-none pt-3 text-sm"
            />

            <div className="px-3 py-1.5 text-[10px] text-muted-foreground bg-muted/5 border-t border-border/50 flex justify-between items-center">
                <span>Markdown supported</span>
                {isUploading && <span className="flex items-center gap-1.5 animate-pulse"><Loader2 className="h-3 w-3 animate-spin" /> Uploading...</span>}
            </div>
        </div>
    )
}
