import { useState, useRef } from 'react';

interface TiltCardProps {
    children: React.ReactNode;
    className?: string;
    intensity?: number;
    style?: React.CSSProperties;
}

export function TiltCard({ children, className = '', intensity = 15, style }: TiltCardProps) {
    const [transform, setTransform] = useState({ rotateX: 0, rotateY: 0 });
    const [shine, setShine] = useState({ x: 50, y: 50 });
    const cardRef = useRef<HTMLDivElement>(null);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!cardRef.current) return;
        const rect = cardRef.current.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width;
        const y = (e.clientY - rect.top) / rect.height;
        setTransform({ rotateX: (y - 0.5) * -intensity, rotateY: (x - 0.5) * intensity });
        setShine({ x: x * 100, y: y * 100 });
    };

    const handleMouseLeave = () => {
        setTransform({ rotateX: 0, rotateY: 0 });
        setShine({ x: 50, y: 50 });
    };

    return (
        <div
            ref={cardRef}
            className={`${className} relative overflow-hidden`}
            style={{
                transform: `perspective(1000px) rotateX(${transform.rotateX}deg) rotateY(${transform.rotateY}deg)`,
                transition: 'transform 0.1s ease-out',
                transformStyle: 'preserve-3d',
                ...style,
            }}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
        >
            <div
                className="absolute inset-0 pointer-events-none z-10"
                style={{
                    background: `radial-gradient(circle at ${shine.x}% ${shine.y}%, rgba(255,255,255,0.15) 0%, transparent 60%)`,
                }}
            />
            {children}
        </div>
    );
}
