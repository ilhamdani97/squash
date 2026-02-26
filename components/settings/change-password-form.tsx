'use client'

import { useState } from 'react'
import { updatePassword } from '@/app/(dashboard)/actions'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { CheckCircle2, AlertCircle, Eye, EyeOff } from 'lucide-react'

export function ChangePasswordForm() {
    const [pending, setPending] = useState(false)
    const [result, setResult] = useState<{ error?: string; success?: boolean } | null>(null)
    const [showCurrent, setShowCurrent] = useState(false)
    const [showNew, setShowNew] = useState(false)
    const [showConfirm, setShowConfirm] = useState(false)

    async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
        e.preventDefault()
        setPending(true)
        setResult(null)
        const formData = new FormData(e.currentTarget)
        const res = await updatePassword(formData)
        setResult(res)
        setPending(false)
        if (res?.success) {
            (e.target as HTMLFormElement).reset()
        }
    }

    return (
        <div className="rounded-lg border border-border/50 bg-card p-6 max-w-md">
            <div className="mb-5">
                <h2 className="text-sm font-semibold text-foreground">Change Password</h2>
                <p className="text-xs text-muted-foreground mt-0.5">Update the password you use to log in.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Current Password */}
                <div className="space-y-1.5">
                    <Label htmlFor="currentPassword" className="text-xs font-medium">Current Password</Label>
                    <div className="relative">
                        <Input
                            id="currentPassword"
                            name="currentPassword"
                            type={showCurrent ? 'text' : 'password'}
                            placeholder="••••••••"
                            required
                            className="h-8 text-xs pr-9 bg-background border-border/50 shadow-none"
                        />
                        <button
                            type="button"
                            onClick={() => setShowCurrent(v => !v)}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        >
                            {showCurrent ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        </button>
                    </div>
                </div>

                {/* New Password */}
                <div className="space-y-1.5">
                    <Label htmlFor="newPassword" className="text-xs font-medium">New Password</Label>
                    <div className="relative">
                        <Input
                            id="newPassword"
                            name="newPassword"
                            type={showNew ? 'text' : 'password'}
                            placeholder="••••••••"
                            required
                            minLength={8}
                            className="h-8 text-xs pr-9 bg-background border-border/50 shadow-none"
                        />
                        <button
                            type="button"
                            onClick={() => setShowNew(v => !v)}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        >
                            {showNew ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        </button>
                    </div>
                    <p className="text-[10px] text-muted-foreground">Minimum 8 characters.</p>
                </div>

                {/* Confirm Password */}
                <div className="space-y-1.5">
                    <Label htmlFor="confirmPassword" className="text-xs font-medium">Confirm New Password</Label>
                    <div className="relative">
                        <Input
                            id="confirmPassword"
                            name="confirmPassword"
                            type={showConfirm ? 'text' : 'password'}
                            placeholder="••••••••"
                            required
                            className="h-8 text-xs pr-9 bg-background border-border/50 shadow-none"
                        />
                        <button
                            type="button"
                            onClick={() => setShowConfirm(v => !v)}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                        >
                            {showConfirm ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        </button>
                    </div>
                </div>

                {/* Result feedback */}
                {result?.error && (
                    <div className="flex items-center gap-2 text-xs text-red-500 bg-red-500/10 border border-red-500/20 rounded-md px-3 py-2">
                        <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                        {result.error}
                    </div>
                )}
                {result?.success && (
                    <div className="flex items-center gap-2 text-xs text-green-600 bg-green-500/10 border border-green-500/20 rounded-md px-3 py-2">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                        Password updated successfully!
                    </div>
                )}

                <Button
                    type="submit"
                    disabled={pending}
                    size="sm"
                    className="h-8 text-xs font-medium shadow-none"
                >
                    {pending ? 'Updating...' : 'Update Password'}
                </Button>
            </form>
        </div>
    )
}
