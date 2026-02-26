'use client'

import { useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { AlertCircle, RefreshCcw } from 'lucide-react'
import Link from 'next/link'

export default function Error({
    error,
    reset,
}: {
    error: Error & { digest?: string }
    reset: () => void
}) {
    useEffect(() => {
        // Log the error to an error reporting service
        console.error('Dashboard error:', error)
    }, [error])

    return (
        <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center">
            <div className="rounded-full bg-red-500/10 p-4 mb-4">
                <AlertCircle className="h-10 w-10 text-red-500" />
            </div>
            <h2 className="text-2xl font-bold tracking-tight mb-2">Something went wrong!</h2>
            <p className="text-muted-foreground max-w-md mb-6">
                An error occurred while loading your dashboard. This might be due to a connection issue or a temporary server error.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-4">
                <Button onClick={() => reset()} className="gap-2">
                    <RefreshCcw className="h-4 w-4" /> Try again
                </Button>
                <Link href="/">
                    <Button variant="outline">Back to Home</Button>
                </Link>
            </div>
            {process.env.NODE_ENV === 'development' && (
                <div className="mt-8 p-4 rounded-md bg-muted/50 text-left overflow-auto max-w-full">
                    <p className="text-xs font-mono text-red-400 mb-2">Debug Info:</p>
                    <pre className="text-xs font-mono whitespace-pre-wrap">{error.message}</pre>
                </div>
            )}
        </div>
    )
}
