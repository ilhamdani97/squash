'use client'

import { Badge } from '@/components/ui/badge'
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table'
import { User, Mail, ShieldCheck, Shield, Plus, Loader2 } from 'lucide-react'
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
import { Label } from '@/components/ui/label'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { useState } from 'react'
import { addTeamMember } from '@/app/(dashboard)/actions'
import { useRouter } from 'next/navigation'

export function UserManagement({ members }: { members: any[] }) {
    const [isAddModalOpen, setIsAddModalOpen] = useState(false)
    const [isPending, setIsPending] = useState(false)
    const [error, setError] = useState<string | null>(null)
    const router = useRouter()

    async function handleAddMember(formData: FormData) {
        setIsPending(true)
        setError(null)

        const email = formData.get('email') as string
        const role = formData.get('role') as string

        const result = await addTeamMember(email, role)

        setIsPending(false)

        if (result.error) {
            setError(result.error)
        } else {
            setIsAddModalOpen(false)
            router.refresh()
        }
    }

    return (
        <div className="bg-card border border-border/50 rounded-lg shadow-sm overflow-hidden">
            <div className="p-6 border-b border-border/50 flex items-center justify-between">
                <div>
                    <h3 className="text-lg font-medium text-foreground">Team Members</h3>
                    <p className="text-sm text-muted-foreground mt-1">Manage users and their roles within your team.</p>
                </div>

                <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
                    <DialogTrigger asChild>
                        <Button size="sm" className="h-9 gap-2 shadow-none font-medium">
                            <Plus className="w-4 h-4" />
                            Add Member
                        </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                            <DialogTitle>Add Team Member</DialogTitle>
                            <DialogDescription>
                                Enter the email address of the user you want to add to your team.
                            </DialogDescription>
                        </DialogHeader>
                        <form action={handleAddMember} className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label htmlFor="email">Email Address</Label>
                                <Input
                                    id="email"
                                    name="email"
                                    type="email"
                                    placeholder="user@example.com"
                                    required
                                    className="border-border/50"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="role">Role</Label>
                                <Select name="role" defaultValue="member">
                                    <SelectTrigger className="border-border/50 font-medium">
                                        <SelectValue placeholder="Select role" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="admin">Admin</SelectItem>
                                        <SelectItem value="developer">Developer</SelectItem>
                                        <SelectItem value="qa">QA</SelectItem>
                                        <SelectItem value="member">Member</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                            {error && <p className="text-sm text-red-500 font-medium">{error}</p>}
                            <DialogFooter className="pt-4">
                                <Button type="submit" disabled={isPending} className="min-w-[100px]">
                                    {isPending ? (
                                        <>
                                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                            Adding...
                                        </>
                                    ) : (
                                        'Add Member'
                                    )}
                                </Button>
                            </DialogFooter>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <div className="overflow-x-auto">
                <Table>
                    <TableHeader className="bg-muted/30">
                        <TableRow className="border-border/50 hover:bg-transparent">
                            <TableHead className="w-[300px] font-medium text-muted-foreground">Member</TableHead>
                            <TableHead className="font-medium text-muted-foreground">Email</TableHead>
                            <TableHead className="font-medium text-muted-foreground">Role</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {members.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={3} className="h-24 text-center text-muted-foreground italic">
                                    No members found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            members.map((member) => (
                                <TableRow key={member.profiles?.id || Math.random()} className="border-border/50 hover:bg-muted/30 transition-colors">
                                    <TableCell className="font-medium">
                                        <div className="flex items-center gap-3">
                                            <div className="h-8 w-8 rounded-full bg-accent/50 flex items-center justify-center text-accent-foreground border border-border/50 overflow-hidden">
                                                {member.profiles?.avatar_url ? (
                                                    <img src={member.profiles.avatar_url} alt="" className="h-full w-full object-cover" />
                                                ) : (
                                                    <User className="h-4 w-4" />
                                                )}
                                            </div>
                                            <span>{member.profiles?.full_name || 'No name'}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className="text-muted-foreground">
                                        <div className="flex items-center gap-2">
                                            <Mail className="h-3.5 w-3.5" />
                                            {member.profiles?.email || 'No email'}
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className="flex items-center gap-2">
                                            {member.role === 'admin' ? (
                                                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                                                    <ShieldCheck className="h-3 w-3" />
                                                    <span className="text-[10px] font-bold uppercase tracking-wider">Admin</span>
                                                </div>
                                            ) : member.role === 'developer' ? (
                                                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-500 border border-blue-500/20">
                                                    <Shield className="h-3 w-3" />
                                                    <span className="text-[10px] font-bold uppercase tracking-wider">Developer</span>
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-muted text-muted-foreground border border-border/50">
                                                    <User className="h-3 w-3" />
                                                    <span className="text-[10px] font-bold uppercase tracking-wider">{member.role}</span>
                                                </div>
                                            )}
                                        </div>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>
        </div>
    )
}
