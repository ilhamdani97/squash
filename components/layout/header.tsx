import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { Menu } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet'
import { Sidebar } from './sidebar'

interface HeaderProps {
    user: any
    profile: any
    team: any
}

export function Header({ user, profile, team }: HeaderProps) {
    const activeTeamName = team?.name || 'Workspace'
    const userInitials = profile?.full_name?.substring(0, 2).toUpperCase() || user.email.substring(0, 2).toUpperCase()

    return (
        <header className="flex h-14 items-center gap-4 border-b border-border/50 bg-background px-4 lg:px-6">
            <div className="md:hidden">
                <Sheet>
                    <SheetTrigger asChild>
                        <Button variant="ghost" size="icon" className="shrink-0 text-muted-foreground">
                            <Menu className="h-5 w-5" />
                            <span className="sr-only">Toggle navigation menu</span>
                        </Button>
                    </SheetTrigger>
                    {/* Use side left to act as mobile drawer sidebar */}
                    <SheetContent side="left" className="w-60 p-0 border-border/50 [&>button]:hidden">
                        <Sidebar />
                    </SheetContent>
                </Sheet>
            </div>

            <div className="flex flex-1 items-center justify-between">
                <div className="flex items-center gap-2">
                    <span className="text-sm font-medium text-foreground">{activeTeamName}</span>
                    <span className="text-muted-foreground text-sm">/ My Issues</span>
                </div>

                <Avatar className="h-8 w-8 border border-border/50">
                    <AvatarImage src={profile?.avatar_url} alt={profile?.full_name || user.email} />
                    <AvatarFallback className="text-xs bg-muted text-muted-foreground">{userInitials}</AvatarFallback>
                </Avatar>
            </div>
        </header>
    )
}
