import { useState, useEffect, useRef } from 'react';

export function useIntersectionObserver(options = {}) {
    const [isVisible, setIsVisible] = useState(false);
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const observer = new IntersectionObserver(([entry]) => {
            if (entry.isIntersecting) setIsVisible(true);
        }, { threshold: 0.1, ...options });
        if (ref.current) observer.observe(ref.current);
        return () => { if (ref.current) observer.unobserve(ref.current); };
    }, [options]);
    return [ref, isVisible] as const;
}

export function useScrollTransform() {
    const [scrollY, setScrollY] = useState(0);
    const [scrollDirection, setScrollDirection] = useState<'up' | 'down'>('down');
    useEffect(() => {
        let lastScrollY = window.scrollY;
        const handleScroll = () => {
            const currentScrollY = window.scrollY;
            setScrollY(currentScrollY);
            setScrollDirection(currentScrollY > lastScrollY ? 'down' : 'up');
            lastScrollY = currentScrollY;
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);
    return { scrollY, scrollDirection };
}

export function useMousePosition() {
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
    useEffect(() => {
        const handleMouseMove = (e: MouseEvent) => {
            setMousePosition({
                x: (e.clientX / window.innerWidth - 0.5) * 2,
                y: (e.clientY / window.innerHeight - 0.5) * 2,
            });
        };
        window.addEventListener('mousemove', handleMouseMove);
        return () => window.removeEventListener('mousemove', handleMouseMove);
    }, []);
    return mousePosition;
}

export function useParallax(speed = 0.5) {
    const [offset, setOffset] = useState(0);
    const ref = useRef<HTMLDivElement>(null);
    useEffect(() => {
        const handleScroll = () => {
            if (ref.current) {
                const rect = ref.current.getBoundingClientRect();
                setOffset((window.innerHeight - rect.top) * speed);
            }
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll();
        return () => window.removeEventListener('scroll', handleScroll);
    }, [speed]);
    return { ref, offset };
}

export function useScrollTrigger() {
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
