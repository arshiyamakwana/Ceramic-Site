import { useState, useRef } from 'react';

interface MagneticButtonProps {
    children: React.ReactNode;
    className?: string;
    type?: 'button' | 'submit' | 'reset';
    onClick?: () => void;
}

export function MagneticButton({ children, className = '', type = 'button', onClick }: MagneticButtonProps) {
    const buttonRef = useRef<HTMLButtonElement>(null);
    const [position, setPosition] = useState({ x: 0, y: 0 });

    const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
        if (!buttonRef.current) return;
        const rect = buttonRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        setPosition({ x: x * 0.3, y: y * 0.3 });
    };

    const handleMouseLeave = () => setPosition({ x: 0, y: 0 });

    return (
        <button
            ref={buttonRef}
            type={type}
            onClick={onClick}
            className={`${className} transition-transform duration-200`}
            style={{ transform: `translate(${position.x}px, ${position.y}px)` }}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
        >
            {children}
        </button>
    );
}
