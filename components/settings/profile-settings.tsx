'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function ProfileSettings({ profile }: { profile: any }) {
    const [isSaving, setIsSaving] = useState(false)

    return (
        <div className="bg-card border border-border/50 rounded-lg p-6 space-y-6 shadow-sm">
            <div>
                <h3 className="text-lg font-medium text-foreground">Personal Information</h3>
                <p className="text-sm text-muted-foreground mt-1">This information is visible to other team members.</p>
            </div>

            <div className="grid gap-4 max-w-md">
                <div className="space-y-2">
                    <Label htmlFor="email">Email address</Label>
                    <Input id="email" value={profile?.email || ''} disabled className="bg-muted/50 border-border/50 cursor-not-allowed" />
                    <p className="text-[10px] text-muted-foreground">Email cannot be changed directly.</p>
                </div>

                <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input id="name" defaultValue={profile?.full_name || ''} className="border-border/50 focus-visible:ring-primary/20" />
                </div>
            </div>

            <div className="pt-2">
                <Button disabled={isSaving} className="font-medium">
                    {isSaving ? 'Saving...' : 'Update profile'}
                </Button>
            </div>
        </div>
    )
}
