'use client';

import React from 'react';

interface GlassCardProps {
    children: React.ReactNode;
    className?: string;
    style?: React.CSSProperties;
}

export const GlassCard = ({ children, className = "", style = {} }: GlassCardProps) => {
    return (
        <div className={`glass ${className}`} style={{ padding: '2rem', ...style }}>
            {children}
        </div>
    );
};
