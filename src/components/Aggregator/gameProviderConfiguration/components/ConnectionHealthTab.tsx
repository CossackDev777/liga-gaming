'use client';

import React from 'react';

const ConnectionHealthTab: React.FC = () => {
    return (
        <div className="flex flex-col items-center justify-center py-16">
            <div className="mb-4">
                <div className="flex h-24 w-24 items-center justify-center rounded-full bg-gray-100">
                    <svg
                        className="h-12 w-12 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                    </svg>
                </div>
            </div>
            <h3 className="mb-2 text-lg font-medium text-[#222222]">Connection Health</h3>
            <p className="text-center text-sm text-[#757575]">
                Connection health monitoring coming soon.
            </p>
        </div>
    );
};

export default ConnectionHealthTab;
