export type Json =
    | string
    | number
    | boolean
    | null
    | { [key: string]: Json | undefined }
    | Json[]

export interface Database {
    public: {
        Tables: {
            issues: {
                Row: {
                    id: string
                    created_at: string
                    title: string
                    description: string | null
                    status: string
                    priority: string
                    sprint_id: string | null
                    assignee_id: string | null
                    creator_id: string
                    team_id: string
                }
                Insert: {
                    id?: string
                    created_at?: string
                    title: string
                    description?: string | null
                    status?: string
                    priority?: string
                    sprint_id?: string | null
                    assignee_id?: string | null
                    creator_id?: string
                    team_id: string
                }
                Update: {
                    id?: string
                    created_at?: string
                    title?: string
                    description?: string | null
                    status?: string
                    priority?: string
                    sprint_id?: string | null
                    assignee_id?: string | null
                    creator_id?: string
                    team_id?: string
                }
            }
            profiles: {
                Row: {
                    id: string
                    created_at: string
                    email: string
                    full_name: string | null
                    avatar_url: string | null
                }
                Insert: {
                    id: string
                    created_at?: string
                    email: string
                    full_name?: string | null
                    avatar_url?: string | null
                }
                Update: {
                    id?: string
                    created_at?: string
                    email?: string
                    full_name?: string | null
                    avatar_url?: string | null
                }
            }
            sprints: {
                Row: {
                    id: string
                    created_at: string
                    name: string
                    start_date: string | null
                    end_date: string | null
                    status: string
                    team_id: string
                }
                Insert: {
                    id?: string
                    created_at?: string
                    name: string
                    start_date?: string | null
                    end_date?: string | null
                    status?: string
                    team_id: string
                }
                Update: {
                    id?: string
                    created_at?: string
                    name?: string
                    start_date?: string | null
                    end_date?: string | null
                    status?: string
                    team_id?: string
                }
            }
            team_members: {
                Row: {
                    id: string
                    created_at: string
                    team_id: string
                    user_id: string
                    role: string
                }
                Insert: {
                    id?: string
                    created_at?: string
                    team_id: string
                    user_id: string
                    role?: string
                }
                Update: {
                    id?: string
                    created_at?: string
                    team_id?: string
                    user_id?: string
                    role?: string
                }
            }
            teams: {
                Row: {
                    id: string
                    created_at: string
                    name: string
                    description: string | null
                    creator_id: string
                }
                Insert: {
                    id?: string
                    created_at?: string
                    name: string
                    description?: string | null
                    creator_id?: string
                }
                Update: {
                    id?: string
                    created_at?: string
                    name?: string
                    description?: string | null
                    creator_id?: string
                }
            }
        }
    }
}
