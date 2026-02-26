import { Loader2 } from "lucide-react"

export default function Loading() {
    return (
        <div className="flex h-[calc(100vh-12rem)] w-full items-center justify-center">
            <div className="flex flex-col items-center gap-3">
                <Loader2 className="h-10 w-10 animate-spin text-muted-foreground/50" />
                <p className="text-sm font-medium text-muted-foreground animate-pulse">
                    Loading workspace...
                </p>
            </div>
        </div>
    )
}
