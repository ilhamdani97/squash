'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
    CircleDot,
    KanbanSquare,
    ListTodo,
    Settings,
    Plus,
    LogOut
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { signOut } from '@/app/(dashboard)/actions'

const navigation = [
    { name: 'Issues', href: '/issues', icon: CircleDot },
    { name: 'Active Sprint', href: '/sprints', icon: KanbanSquare },
    { name: 'Backlog', href: '/backlog', icon: ListTodo },
    { name: 'Settings', href: '/settings', icon: Settings },
]

export function Sidebar({ role }: { role?: string }) {
    const pathname = usePathname()
    const isAdmin = ['admin', 'lead', 'pm'].includes(role || '')

    return (
        <div className="flex h-full w-full flex-col bg-background">
            <div className="flex h-12 items-center px-4 mb-2 mt-4">
                <span className="text-sm font-semibold tracking-tight text-foreground">Durioo+ Squash</span>
            </div>
            {isAdmin && (
                <div className="px-3 mb-4">
                    <Link href="/issues/new" className="w-full">
                        <Button variant="outline" className="w-full justify-start text-muted-foreground shadow-none border-border/50 hover:bg-accent/50 hover:text-foreground transition-colors">
                            <Plus className="mr-2 h-4 w-4" />
                            New Issue
                        </Button>
                    </Link>
                </div>
            )}
            <div className="flex-1 overflow-auto px-3">
                <nav className="space-y-0.5">
                    {navigation.map((item) => {
                        const isActive = pathname === item.href
                        return (
                            <Link
                                key={item.name}
                                href={item.href}
                                className={`flex items-center gap-3 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${isActive
                                    ? 'bg-accent/50 text-foreground'
                                    : 'text-muted-foreground hover:bg-accent/50 hover:text-foreground'
                                    }`}
                            >
                                <item.icon className="h-4 w-4" />
                                {item.name}
                            </Link>
                        )
                    })}
                </nav>
            </div>

            <div className="mt-auto border-t border-border/50 p-3">
                <Button 
                    variant="ghost" 
                    className="w-full justify-start text-muted-foreground hover:bg-accent/50 hover:text-foreground h-9 px-3"
                    onClick={() => signOut()}
                >
                    <LogOut className="mr-3 h-4 w-4" />
                    Logout
                </Button>
            </div>
        </div>
    )
}
