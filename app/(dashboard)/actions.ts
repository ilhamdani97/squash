'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function createIssue(formData: FormData) {
    const supabase = await createClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        return { error: 'Not authenticated' }
    }

    // Get user's team directly since team_id is required
    const { data: teamMemberRaw } = await supabase
        .from('team_members')
        .select('team_id')
        .eq('user_id', user.id)
        .maybeSingle()

    const teamMember = teamMemberRaw as any;

    if (!teamMember) {
        return { error: 'User does not belong to a team' }
    }

    const title = formData.get('title') as string
    const description = formData.get('description') as string
    const kind = formData.get('kind') as string
    const platform = formData.get('platform') as string
    const status = formData.get('status') as string
    const priority_level = formData.get('priority_level') as string
    const assignee_id = formData.get('assignee_id') as string
    const sprint_id = formData.get('sprint_id') as string

    if (!title || !kind || !status) {
        return { error: 'Title, Kind, and Status are required' }
    }

    const { error } = await supabase.from('issues').insert({
        title,
        description: description || null,
        status,
        priority: kind,
        priority_level: priority_level || 'medium',
        platform,
        creator_id: user.id,
        team_id: teamMember.team_id,
        assignee_id: assignee_id === 'none' ? null : assignee_id,
        sprint_id: sprint_id === 'none' ? null : sprint_id,
    } as any)

    if (error) {
        return { error: error.message }
    }

    revalidatePath('/', 'layout')
    return { success: true }
}

export async function assignToSprint(issueId: string, sprintId: string | null) {
    const supabase = await createClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        return { error: 'Not authenticated' }
    }

    const { error } = await supabase
        .from('issues')
        // @ts-ignore
        .update({ sprint_id: sprintId === 'none' ? null : sprintId })
        .eq('id', issueId)

    if (error) {
        return { error: error.message }
    }

    revalidatePath('/', 'layout')
    return { success: true }
}

export async function updateIssueStatus(issueId: string, status: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: 'Not authenticated' }

    const { error } = await supabase
        .from('issues')
        // @ts-ignore
        .update({ status })
        .eq('id', issueId)

    if (error) return { error: error.message }
    revalidatePath('/', 'layout')
    return { success: true }
}

export async function updateIssueDescription(issueId: string, description: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: 'Not authenticated' }

    const { error } = await supabase
        .from('issues')
        // @ts-ignore
        .update({ description })
        .eq('id', issueId)

    if (error) return { error: error.message }
    revalidatePath('/', 'layout')
    return { success: true }
}

export async function updateIssuePriority(issueId: string, priority_level: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: 'Not authenticated' }

    const { error } = await supabase
        .from('issues')
        // @ts-ignore
        .update({ priority_level })
        .eq('id', issueId)

    if (error) return { error: error.message }
    revalidatePath('/', 'layout')
    return { success: true }
}

export async function addIssueComment(issueId: string, content: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: 'Not authenticated' }

    const { error } = await supabase
        .from('issue_comments')
        .insert({
            issue_id: issueId,
            user_id: user.id,
            content
        } as any)

    if (error) return { error: error.message }
    revalidatePath('/', 'layout')
    return { success: true }
}


export async function createSprint(formData: FormData) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: 'Not authenticated' }

    const name = formData.get('name') as string
    const startDate = formData.get('startDate') as string
    const endDate = formData.get('endDate') as string

    if (!name) return { error: 'Sprint name is required' }

    // Get user's team
    const { data: teamMemberRaw } = await supabase
        .from('team_members')
        .select('team_id')
        .eq('user_id', user.id)
        .maybeSingle()

    const teamMember = teamMemberRaw as any
    if (!teamMember) return { error: 'User does not belong to a team' }

    const { error } = await supabase.from('sprints').insert({
        name,
        start_date: startDate || null,
        end_date: endDate || null,
        status: 'active', // Default to active for simple implementation
        team_id: teamMember.team_id
    } as any)

    if (error) return { error: error.message }
    revalidatePath('/', 'layout')
    return { success: true }
}

export async function uploadAttachment(formData: FormData) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: 'Not authenticated' }

    const file = formData.get('file') as File
    if (!file) return { error: 'No file provided' }

    const fileExt = file.name.split('.').pop()
    const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`
    const filePath = `${user.id}/${fileName}`

    const { data, error } = await supabase.storage
        .from('issue-attachments')
        .upload(filePath, file)

    if (error) return { error: error.message }

    const { data: { publicUrl } } = supabase.storage
        .from('issue-attachments')
        .getPublicUrl(filePath)

    return { url: publicUrl }
}

export async function updateIssueAssignee(issueId: string, assigneeId: string | null) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: 'Not authenticated' }

    const { error } = await supabase
        .from('issues')
        // @ts-ignore
        .update({ assignee_id: assigneeId })
        .eq('id', issueId)

    if (error) return { error: error.message }
    revalidatePath('/', 'layout')
    return { success: true }
}

export async function addTeamMember(email: string, role: string) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: 'Not authenticated' }

    // Check if current user is admin
    const { data: currentMember } = await supabase
        .from('team_members')
        .select('team_id, role')
        .eq('user_id', user.id)
        .maybeSingle()

    if (!currentMember || !['admin', 'lead', 'pm'].includes((currentMember as any).role)) {
        return { error: 'Only admins, leads, and PMs can add members' }
    }

    const teamId = (currentMember as any).team_id

    // Find target user by email
    const { data: targetProfile, error: profileError } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', email)
        .maybeSingle() as { data: { id: string } | null, error: any }

    if (profileError || !targetProfile) {
        return { error: 'User with this email not found. They must sign up first.' }
    }

    // Check if already in team
    const { data: existingMember } = await supabase
        .from('team_members')
        .select('id')
        .eq('team_id', teamId)
        .eq('user_id', targetProfile.id)
        .maybeSingle()

    if (existingMember) {
        return { error: 'User is already a member of this team' }
    }

    // Add to team
    const { error: insertError } = await supabase
        .from('team_members')
        .insert({
            team_id: teamId,
            user_id: targetProfile.id,
            role: role
        } as any)

    if (insertError) {
        return { error: insertError.message }
    }

    revalidatePath('/', 'layout')
    return { success: true }
}

export async function signOut() {
    const supabase = await createClient()
    await supabase.auth.signOut()
    redirect('/login')
}

export async function updatePassword(formData: FormData) {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return { error: 'Not authenticated' }

    const currentPassword = formData.get('currentPassword') as string
    const newPassword = formData.get('newPassword') as string
    const confirmPassword = formData.get('confirmPassword') as string

    if (!currentPassword || !newPassword || !confirmPassword) {
        return { error: 'All fields are required' }
    }
    if (newPassword.length < 8) {
        return { error: 'New password must be at least 8 characters' }
    }
    if (newPassword !== confirmPassword) {
        return { error: 'New passwords do not match' }
    }

    // Re-authenticate to verify current password
    const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user.email!,
        password: currentPassword,
    })

    if (signInError) {
        return { error: 'Current password is incorrect' }
    }

    const { error } = await supabase.auth.updateUser({ password: newPassword })
    if (error) return { error: error.message }

    return { success: true }
}
