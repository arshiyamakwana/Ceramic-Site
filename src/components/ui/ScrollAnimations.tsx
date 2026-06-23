import { useState, useEffect, useRef } from 'react';

// Helper: trigger once when element enters viewport
function useTrigger() {
    const ref = useRef<HTMLDivElement>(null);
    const [triggered, setTriggered] = useState(false);
    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const check = () => {
            if (el.getBoundingClientRect().top < window.innerHeight + 50) {
                setTriggered(true);
                window.removeEventListener('scroll', check);
            }
        };
        const raf = requestAnimationFrame(() => {
            check();
            window.addEventListener('scroll', check, { passive: true });
        });
        return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', check); };
    }, []);
    return { ref, triggered };
}

// Fade + slide up on scroll
export function SlideUpOnScroll({ children, className = '', distance = 40 }: {
    children: React.ReactNode; className?: string; distance?: number;
}) {
    const { ref, triggered } = useTrigger();
    return (
        <div ref={ref} className={className} style={{
            opacity: triggered ? 1 : 0,
            transform: triggered ? 'translateY(0px)' : `translateY(${distance}px)`,
            transition: 'opacity 0.6s ease, transform 0.6s ease',
        }}>
            {children}
        </div>
    );
}

// Scale in on scroll
export function ScaleOnScroll({ children, className = '' }: {
    children: React.ReactNode; className?: string;
}) {
    const { ref, triggered } = useTrigger();
    return (
        <div ref={ref} className={className} style={{
            opacity: triggered ? 1 : 0,
            transform: triggered ? 'scale(1)' : 'scale(0.9)',
            transition: 'opacity 0.6s ease, transform 0.6s ease',
        }}>
            {children}
        </div>
    );
}

// Children fall in one-by-one
export function StaggerFall({ children, className = '' }: {
    children: React.ReactNode; className?: string;
}) {
    const { ref, triggered } = useTrigger();
    const items = Array.isArray(children) ? children : [children];
    return (
        <div ref={ref} className={className}>
            {items.map((child, i) => (
                <div key={i} style={{
                    opacity: triggered ? 1 : 0,
                    transform: triggered ? 'translateY(0px)' : 'translateY(30px)',
                    transition: `opacity 0.5s ease ${i * 80}ms, transform 0.5s ease ${i * 80}ms`,
                }}>
                    {child}
                </div>
            ))}
        </div>
    );
}

// Word-by-word reveal
export function ScrollWords({ text, className = '', tag }: {
    text: string; className?: string; tag?: string;
}) {
    const { ref, triggered } = useTrigger();
    const words = text.split(' ');
    const Tag = (tag ?? 'span') as React.ElementType;
    return (
        <Tag ref={ref} className={className} style={{ display: 'inline' }}>
            {words.map((word, i) => (
                <span key={i} style={{
                    display: 'inline-block',
                    opacity: triggered ? 1 : 0,
                    transform: triggered ? 'translateY(0)' : 'translateY(16px)',
                    transition: `opacity 0.4s ease ${i * 55}ms, transform 0.4s ease ${i * 55}ms`,
                    marginRight: '0.25em',
                }}>
                    {word}
                </span>
            ))}
        </Tag>
    );
}

// Split reveal — left from left, right from right
export function SplitReveal({ left, right, className = '' }: {
    left: React.ReactNode; right: React.ReactNode; className?: string;
}) {
    const { ref, triggered } = useTrigger();
    return (
        <div ref={ref} className={`grid md:grid-cols-2 gap-8 ${className}`}>
            <div style={{
                opacity: triggered ? 1 : 0,
                transform: triggered ? 'translateX(0)' : 'translateX(-60px)',
                transition: 'opacity 0.7s ease, transform 0.7s ease',
            }}>{left}</div>
            <div style={{
                opacity: triggered ? 1 : 0,
                transform: triggered ? 'translateX(0)' : 'translateX(60px)',
                transition: 'opacity 0.7s ease 0.1s, transform 0.7s ease 0.1s',
            }}>{right}</div>
        </div>
    );
}

// Animated counter
export function ScrollCountUp({ end, suffix = '', className = '' }: {
    end: number; suffix?: string; className?: string;
}) {
    const ref = useRef<HTMLSpanElement>(null);
    const [current, setCurrent] = useState(0);
    const animated = useRef(false);

    const runAnimation = () => {
        if (animated.current) return;
        animated.current = true;
        const duration = 1800;
        const startTime = performance.now();
        const tick = (now: number) => {
            const progress = Math.min((now - startTime) / duration, 1);
            const ease = 1 - Math.pow(1 - progress, 3);
            setCurrent(Math.round(ease * end));
            if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    };

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight) { runAnimation(); return; }
        const onScroll = () => {
            if (el.getBoundingClientRect().top < window.innerHeight * 0.9) {
                runAnimation();
                window.removeEventListener('scroll', onScroll);
            }
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        return () => window.removeEventListener('scroll', onScroll);
    }, [end]);

    return <span ref={ref} className={className}>{current}{suffix}</span>;
}

// Intersection-based fade (legacy compat)
export function AnimatedSection({ children, className = '', delay = 0, animation = 'fadeUp' }: {
    children: React.ReactNode;
    className?: string;
    delay?: number;
    animation?: 'fadeUp' | 'fadeLeft' | 'fadeRight' | 'scale' | 'rotate' | 'flip';
}) {
    const ref = useRef<HTMLDivElement>(null);
    const [isVisible, setIsVisible] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) setIsVisible(true);
        }, { threshold: 0.1 });
        observer.observe(el);
        return () => observer.unobserve(el);
    }, []);

    const animations = {
        fadeUp: 'translate-y-16 opacity-0',
        fadeLeft: '-translate-x-16 opacity-0',
        fadeRight: 'translate-x-16 opacity-0',
        scale: 'scale-75 opacity-0',
        rotate: 'rotate-12 scale-90 opacity-0',
        flip: 'rotateY-90 opacity-0',
    };

    return (
        <div
            ref={ref}
            className={`transition-all duration-700 ease-out ${className} ${isVisible ? 'translate-y-0 translate-x-0 scale-100 rotate-0 opacity-100' : animations[animation]}`}
            style={{ transitionDelay: `${delay}ms` }}
        >
            {children}
        </div>
    );
}

// Floating element (CSS animation)
export function FloatingElement({ children, delay = 0, className = '', style }: {
    children: React.ReactNode; delay?: number; className?: string; style?: React.CSSProperties;
}) {
    return (
        <div className={`animate-float ${className}`} style={{ animationDelay: `${delay}s`, ...style }}>
            {children}
        </div>
    );
}
