export function AppLogo() {
    return (
        <div className='flex items-center gap-2'>
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shrink-0">
                <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white" xmlns="http://www.w3.org/2000/svg">
                    <circle cx="12" cy="12" r="10" stroke="white" strokeWidth="1.5" fill="none" />
                    <path d="M12 2C12 2 8 6 8 12C8 18 12 22 12 22" stroke="white" strokeWidth="1.5" />
                    <path d="M12 2C12 2 16 6 16 12C16 18 12 22 12 22" stroke="white" strokeWidth="1.5" />
                    <path d="M2 12H22" stroke="white" strokeWidth="1.5" />
                    <path d="M3.5 7H20.5" stroke="white" strokeWidth="1" />
                    <path d="M3.5 17H20.5" stroke="white" strokeWidth="1" />
                </svg>
            </div>
            <span className="font-bold text-gray-900 text-nowrap text-lg leading-none">
                Sports<span className="text-blue-600">Social</span>
            </span>
        </div>
    )
}