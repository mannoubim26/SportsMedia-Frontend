import { cn } from '@/lib/utils'
import { CATEGORIES } from '@/lib/constants'

interface CategoryFilterProps {
    selected: string
    onChange: (category: string) => void
}

export function CategoryFilter({ selected, onChange }: CategoryFilterProps) {
    return (
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {CATEGORIES.map((cat) => (
                <button
                    key={cat}
                    onClick={() => onChange(cat)}
                    className={cn(
                        'shrink-0 px-4 py-1.5 rounded-full text-sm font-medium border transition-colors',
                        selected === cat
                            ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                            : 'bg-white text-gray-600 border-gray-200 hover:border-blue-300 hover:text-blue-600'
                    )}
                >
                    {cat}
                </button>
            ))}
        </div>
    )
}
