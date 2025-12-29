import React from 'react'

export default function Logo({ className = '' }: { className?: string }) {
    return (
        <div className={`flex items-center gap-2.5 ${className}`}>
            {/* Simple Leaf Icon */}
            <div className="flex-shrink-0">
                <svg
                    className="w-10 h-10 text-main"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z" />
                    <path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12" />
                </svg>
            </div>
            {/* Text Logo */}
            <div className="flex flex-col leading-tight">
                <span className="text-white font-nunito font-black text-3xl">
                    Dron<span className="text-main">IA</span>
                </span>
                <span className="text-white/70 text-[0.6rem] uppercase tracking-[0.35em]">
                    Agronomie de précision
                </span>
            </div>
        </div>
    )
}
