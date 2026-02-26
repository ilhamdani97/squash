import { NextResponse } from 'next/server'
import { createClient } from '@supabase/supabase-js'

export async function POST(req: Request) {
    try {
        const payload = await req.json()
        const text = payload.message?.text || ''

        // Parse `@Squash title: [Judul] description: [Detail]`
        const titleMatch = text.match(/title:\s*(.*?)(?=\s*description:|$)/i)
        const descMatch = text.match(/description:\s*(.*)/i)

        let title = titleMatch ? titleMatch[1].trim() : ''
        let description = descMatch ? descMatch[1].trim() : ''

        // Fallback if the regex doesn't match perfectly
        if (!title && !description) {
            title = 'Laporan dari Google Chat'
            description = text
        } else if (!title) {
            title = 'Untitled Issue'
        }

        const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
        const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY

        if (!supabaseUrl || !supabaseServiceKey) {
            console.error('Missing Supabase Environment Variables')
            return NextResponse.json({ text: '❌ Server belum dikonfigurasi dengan Supabase Service Role Key.' })
        }

        // Initialize Supabase Admin Client to bypass RLS
        const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

        // Issues table requires a team_id. 
        // For this webhook, we'll fetch the first available team as a robust fallback.
        const { data: team } = await supabaseAdmin.from('teams').select('id, creator_id').limit(1).single()

        if (!team) {
            return NextResponse.json({ text: '❌ Gagal: Tidak ada tim yang ditemukan di database.' })
        }

        const { data: issue, error } = await supabaseAdmin.from('issues').insert({
            title,
            description: description || null,
            status: 'backlog',
            priority: 'bug',
            team_id: team.id,
            creator_id: team.creator_id, // Fallback to assigning the team's creator
        } as any).select().single()

        if (error) {
            console.error('Supabase Insert Error:', error)
            return NextResponse.json({ text: `❌ Gagal membuat tiket: ${error.message}` })
        }

        return NextResponse.json({
            text: `✅ Tiket berhasil dibuat.\n\n*ID:* ${issue.id}\n*Judul:* ${issue.title}`
        })

    } catch (error: any) {
        console.error('Webhook Error:', error)
        return NextResponse.json({ text: `❌ Terjadi kesalahan internal: ${error.message}` })
    }
}
