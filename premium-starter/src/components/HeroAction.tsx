'use client';

import React, { useState } from 'react';
import { GlassCard } from './GlassCard';

export const HeroAction = () => {
    const [showFeatures, setShowFeatures] = useState(false);

    const features = [
        { title: "Local Intelligence", desc: "zai-org/glm-4.6v-flash & Liquid LFM", icon: "🧠" },
        { title: "Vercel Skills", desc: "Standardized best practices linked globally", icon: "🛠️" },
        { title: "Premium Design", desc: "Vanilla CSS & Glassmorphism by default", icon: "✨" },
    ];

    return (
        <div style={{ width: '100%', maxWidth: '600px' }}>
            <GlassCard className="hero-card" style={{ textAlign: 'center' }}>
                <h1 className="text-gradient" style={{ fontSize: '3.5rem', marginBottom: '1rem', fontWeight: '800' }}>
                    Personal Excellence
                </h1>
                <p style={{ fontSize: '1.2rem', marginBottom: '2rem', color: '#94a3b8' }}>
                    A premium, local-first development environment optimized for
                    Vercel Agent Skills and Apple Silicon.
                </p>

                <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', marginBottom: showFeatures ? '2rem' : '0' }}>
                    <button
                        className="btn-premium"
                        onClick={() => setShowFeatures(!showFeatures)}
                    >
                        {showFeatures ? 'Hide Features' : 'Get Started'}
                    </button>
                    <button style={{
                        padding: '12px 24px',
                        borderRadius: '8px',
                        background: 'transparent',
                        color: 'white',
                        border: '1px solid var(--glass-border)',
                        cursor: 'pointer'
                    }}>
                        Docs
                    </button>
                </div>

                {showFeatures && (
                    <div style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr',
                        gap: '1rem',
                        animation: 'fadeInUp 0.5s ease forwards',
                        textAlign: 'left'
                    }}>
                        {features.map((f, i) => (
                            <div key={i} className="glass" style={{ padding: '1rem', display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <span style={{ fontSize: '1.5rem' }}>{f.icon}</span>
                                <div>
                                    <h3 style={{ fontSize: '1rem', color: 'white' }}>{f.title}</h3>
                                    <p style={{ fontSize: '0.85rem', color: '#94a3b8' }}>{f.desc}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </GlassCard>
        </div>
    );
};
