import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ProfileSettings } from '@/components/settings/profile-settings'
import { UserManagement } from '@/components/settings/user-management'
import { ChangePasswordForm } from '@/components/settings/change-password-form'

export default async function SettingsPage() {
    const supabase = await createClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) redirect('/login')

    const { data: profile } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single()

    const { data: teamMemberRaw } = await supabase
        .from('team_members')
        .select('team_id, role')
        .eq('user_id', user.id)
        .single()

    const teamMember = teamMemberRaw as any
    const isAdmin = ['admin', 'lead', 'pm'].includes(teamMember?.role || '')
    const teamId = teamMember?.team_id

    let teamMembers: any[] = []
    if (isAdmin && teamId) {
        const { data: members } = await supabase
            .from('team_members')
            .select(`role, profiles (id, full_name, email, avatar_url)`)
            .eq('team_id', teamId)
        teamMembers = members || []
    }

    return (
        <div className="flex flex-col h-full bg-background max-w-4xl mx-auto w-full pt-8 px-6">
            <div className="mb-8">
                <h1 className="text-3xl font-semibold tracking-tight text-foreground">Settings</h1>
                <p className="text-muted-foreground mt-1 text-sm">Manage your account settings.</p>
            </div>

            <Tabs defaultValue="password" className="space-y-6">
                <TabsList className="bg-muted/50 p-1 border border-border/50">
                    {isAdmin && <TabsTrigger value="profile">Profile</TabsTrigger>}
                    <TabsTrigger value="password">Change Password</TabsTrigger>
                    {isAdmin && <TabsTrigger value="team">Team Management</TabsTrigger>}
                </TabsList>

                {isAdmin && (
                    <TabsContent value="profile" className="space-y-4 focus-visible:outline-none">
                        <ProfileSettings profile={profile} />
                    </TabsContent>
                )}

                <TabsContent value="password" className="space-y-4 focus-visible:outline-none">
                    <ChangePasswordForm />
                </TabsContent>

                {isAdmin && (
                    <TabsContent value="team" className="space-y-4 focus-visible:outline-none">
                        <UserManagement members={teamMembers} />
                    </TabsContent>
                )}
            </Tabs>
        </div>
    )
}
