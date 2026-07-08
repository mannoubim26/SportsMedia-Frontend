export function SkeletonCard() {
    return (
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden animate-pulse">
            <div className="p-4 pb-3 flex items-center gap-3">
                <div className="w-10 h-10 bg-gray-200 rounded-full" />
                <div className="space-y-2 flex-1">
                    <div className="h-3.5 bg-gray-200 rounded-full w-1/3" />
                    <div className="h-3 bg-gray-100 rounded-full w-1/5" />
                </div>
                <div className="h-6 bg-gray-100 rounded-full w-20" />
            </div>
            <div className="px-4 pb-3 space-y-2">
                <div className="h-4 bg-gray-200 rounded-full w-3/4" />
                <div className="h-3.5 bg-gray-100 rounded-full w-full" />
                <div className="h-3.5 bg-gray-100 rounded-full w-5/6" />
            </div>
            <div className="mx-4 mb-3 h-52 bg-gray-100 rounded-xl" />
            <div className="px-4 pb-3 flex gap-2">
                <div className="h-5 bg-gray-100 rounded-full w-12" />
                <div className="h-5 bg-gray-100 rounded-full w-12" />
                <div className="h-5 bg-gray-100 rounded-full w-12" />
            </div>
            <div className="px-4 py-3 border-t border-gray-100 flex gap-4">
                <div className="h-8 bg-gray-100 rounded-full w-16" />
                <div className="h-8 bg-gray-100 rounded-full w-16" />
                <div className="h-8 bg-gray-100 rounded-full w-16" />
            </div>
        </div>
    )
}

export function SkeletonProfile() {
    return (
        <div className="animate-pulse space-y-4">
            <div className="bg-white rounded-2xl border border-gray-200 p-6 flex flex-col items-center gap-4">
                <div className="w-24 h-24 bg-gray-200 rounded-full" />
                <div className="space-y-2 w-full text-center">
                    <div className="h-5 bg-gray-200 rounded-full w-1/2 mx-auto" />
                    <div className="h-4 bg-gray-100 rounded-full w-1/4 mx-auto" />
                    <div className="h-4 bg-gray-100 rounded-full w-3/4 mx-auto" />
                </div>
            </div>
            <div className="space-y-4">
                <SkeletonCard />
                <SkeletonCard />
            </div>
        </div>
    )
}

export function SkeletonComment() {
    return (
        <div className="flex gap-3 animate-pulse">
            <div className="w-8 h-8 bg-gray-200 rounded-full shrink-0" />
            <div className="flex-1 space-y-1.5">
                <div className="h-3.5 bg-gray-200 rounded-full w-1/4" />
                <div className="h-3 bg-gray-100 rounded-full w-3/4" />
            </div>
        </div>
    )
}
