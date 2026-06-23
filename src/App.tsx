import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Menu, X, ChevronRight, ChevronLeft, Globe, Award, Truck, Shield,
  Phone, Mail, MapPin, Clock, ArrowRight, Play, Quote,
  Instagram, Facebook, Twitter, Linkedin, Youtube, Send,
  Calculator, Package, FileText, Download, ExternalLink, Star, Sparkles,
  Layers, Grid3X3, ShowerHead, UtensilsCrossed, Trees, Building2,
  type LucideIcon
} from 'lucide-react';

// ==================== CUSTOM HOOKS ====================
function useIntersectionObserver(options = {}) {
  const [isVisible, setIsVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
      }
    }, { threshold: 0.1, ...options });

    if (ref.current) {
      observer.observe(ref.current);
    }

    return () => {
      if (ref.current) {
        observer.unobserve(ref.current);
      }
    };
  }, [options]);

  return [ref, isVisible] as const;
}

// Tracks 0→1 progress as element scrolls from bottom of viewport to top
function useScrollProgress() {
  const ref = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onScroll = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // progress = 0 when bottom of element enters from bottom, 1 when top reaches top
      const raw = 1 - rect.bottom / (vh + rect.height);
      setProgress(Math.min(1, Math.max(0, raw)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return { ref, progress };
}

// Triggers once when element enters viewport, returns 0→1 eased progress
function useEnterProgress(start = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onScroll = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // starts animating when element top crosses `start * vh` from bottom
      const entered = (vh - rect.top) / (vh * (1 - start));
      setProgress(Math.min(1, Math.max(0, entered)));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [start]);

  return { ref, progress };
}

function useScrollTransform() {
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

function useMousePosition() {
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

function useParallax(speed = 0.5) {
  const [offset, setOffset] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => {
      if (ref.current) {
        const rect = ref.current.getBoundingClientRect();
        const scrolled = window.innerHeight - rect.top;
        setOffset(scrolled * speed);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [speed]);

  return { ref, offset };
}

// ==================== ANIMATED COMPONENTS ====================
interface AnimatedSectionProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  animation?: 'fadeUp' | 'fadeLeft' | 'fadeRight' | 'scale' | 'rotate' | 'flip';
}

function AnimatedSection({ children, className = '', delay = 0, animation = 'fadeUp' }: AnimatedSectionProps) {
  const [ref, isVisible] = useIntersectionObserver();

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
      className={`transition-all duration-700 ease-out ${className} ${isVisible ? 'translate-y-0 translate-x-0 scale-100 rotate-0 opacity-100' : animations[animation]
        }`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

// Grows from small → full size as it enters viewport
function ScaleOnScroll({ children, className = '' }: { children: React.ReactNode; className?: string }) {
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

  return (
    <div ref={ref} className={className}
      style={{
        opacity: triggered ? 1 : 0,
        transform: triggered ? 'scale(1)' : 'scale(0.9)',
        transition: 'opacity 0.6s ease, transform 0.6s ease',
      }}
    >
      {children}
    </div>
  );
}

// Slides up + fades in as it enters
function SlideUpOnScroll({ children, className = '', distance = 40 }: { children: React.ReactNode; className?: string; distance?: number }) {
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

  return (
    <div ref={ref} className={className}
      style={{
        opacity: triggered ? 1 : 0,
        transform: triggered ? 'translateY(0px)' : `translateY(${distance}px)`,
        transition: 'opacity 0.6s ease, transform 0.6s ease',
      }}
    >
      {children}
    </div>
  );
}

// Children fall in one by one as section scrolls into view
function StaggerFall({ children, className = '', staggerMs = 100 }: {
  children: React.ReactNode;
  className?: string;
  staggerMs?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [triggered, setTriggered] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const check = () => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight + 50) {
        setTriggered(true);
        window.removeEventListener('scroll', check);
      }
    };

    // Defer until after first paint so getBoundingClientRect is accurate
    const raf = requestAnimationFrame(() => {
      check();
      window.addEventListener('scroll', check, { passive: true });
    });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', check);
    };
  }, []);

  const items = Array.isArray(children) ? children : [children];

  return (
    <div ref={ref} className={className}>
      {items.map((child, i) => (
        <div
          key={i}
          style={{
            opacity: triggered ? 1 : 0,
            transform: triggered ? 'translateY(0px)' : 'translateY(30px)',
            transition: `opacity 0.5s ease ${i * 80}ms, transform 0.5s ease ${i * 80}ms`,
          }}
        >
          {child}
        </div>
      ))}
    </div>
  );
}

// Word-by-word text reveal on scroll
function ScrollWords({ text, className = '', tag }: {
  text: string;
  className?: string;
  tag?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [triggered, setTriggered] = useState(false);
  const words = text.split(' ');
  const Tag = (tag ?? 'span') as React.ElementType;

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

// Horizontal split — left from left, right from right
function SplitReveal({ left, right, className = '' }: { left: React.ReactNode; right: React.ReactNode; className?: string }) {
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

  return (
    <div ref={ref} className={`grid md:grid-cols-2 gap-8 ${className}`}>
      <div style={{ opacity: triggered ? 1 : 0, transform: triggered ? 'translateX(0)' : 'translateX(-60px)', transition: 'opacity 0.7s ease, transform 0.7s ease' }}>
        {left}
      </div>
      <div style={{ opacity: triggered ? 1 : 0, transform: triggered ? 'translateX(0)' : 'translateX(60px)', transition: 'opacity 0.7s ease 0.1s, transform 0.7s ease 0.1s' }}>
        {right}
      </div>
    </div>
  );
}
// Number counter — animates up on mount if visible, or when scrolled into view
function ScrollCountUp({ end, suffix = '', className = '' }: { end: number; suffix?: string; className?: string }) {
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
      // ease-out cubic
      const ease = 1 - Math.pow(1 - progress, 3);
      setCurrent(Math.round(ease * end));
      if (progress < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    // Check if already visible on mount
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight) {
      runAnimation();
      return;
    }

    // Otherwise wait for scroll
    const onScroll = () => {
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight * 0.9) {
        runAnimation();
        window.removeEventListener('scroll', onScroll);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [end]);

  return (
    <span ref={ref} className={className}>
      {current}{suffix}
    </span>
  );
}

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  intensity?: number;
  style?: React.CSSProperties;
}

function TiltCard({ children, className = '', intensity = 15, style }: TiltCardProps) {
  const [transform, setTransform] = useState({ rotateX: 0, rotateY: 0 });
  const [shine, setShine] = useState({ x: 50, y: 50 });
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    setTransform({
      rotateX: (y - 0.5) * -intensity,
      rotateY: (x - 0.5) * intensity,
    });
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

interface ParallaxLayerProps {
  children: React.ReactNode;
  speed?: number;
  className?: string;
}

function ParallaxLayer({ children, speed = 0.3, className = '' }: ParallaxLayerProps) {
  const { ref, offset } = useParallax(speed);

  return (
    <div
      ref={ref}
      className={className}
      style={{ transform: `translateY(${offset}px)` }}
    >
      {children}
    </div>
  );
}

function FloatingElement({ children, delay = 0, className = '', style }: { children: React.ReactNode; delay?: number; className?: string; style?: React.CSSProperties }) {
  return (
    <div
      className={`animate-float ${className}`}
      style={{ animationDelay: `${delay}s`, ...style }}
    >
      {children}
    </div>
  );
}

function ScrollScaleImage({ src, alt, className = '' }: { src: string; alt: string; className?: string }) {
  const [ref, isVisible] = useIntersectionObserver();
  const { scrollY } = useScrollTransform();
  const [scale, setScale] = useState(1);

  useEffect(() => {
    if (ref.current && isVisible) {
      const rect = ref.current.getBoundingClientRect();
      const progress = 1 - (rect.top / window.innerHeight);
      setScale(1 + progress * 0.2);
    }
  }, [scrollY, isVisible, ref]);

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <img
        src={src}
        alt={alt}
        className="w-full h-full object-cover transition-transform duration-100"
        style={{ transform: `scale(${scale})` }}
      />
    </div>
  );
}

function MagneticButton({ children, className = '', type = 'button' }: { children: React.ReactNode; className?: string; type?: 'button' | 'submit' | 'reset' }) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!buttonRef.current) return;
    const rect = buttonRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    setPosition({ x: x * 0.3, y: y * 0.3 });
  };

  const handleMouseLeave = () => {
    setPosition({ x: 0, y: 0 });
  };

  return (
    <button
      ref={buttonRef}
      type={type}
      className={`${className} transition-transform duration-200`}
      style={{ transform: `translate(${position.x}px, ${position.y}px)` }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {children}
    </button>
  );
}

function TextReveal({ text, className = '' }: { text: string; className?: string }) {
  const [ref, isVisible] = useIntersectionObserver();

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <span
        className={`inline-block transition-transform duration-700 ease-out ${isVisible ? 'translate-y-0' : 'translate-y-full'
          }`}
      >
        {text}
      </span>
    </div>
  );
}

function CountUp({ end, duration = 2000, suffix = '' }: { end: number; duration?: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const [ref, isVisible] = useIntersectionObserver();

  useEffect(() => {
    if (isVisible) {
      let startTime: number;
      const animate = (currentTime: number) => {
        if (!startTime) startTime = currentTime;
        const progress = Math.min((currentTime - startTime) / duration, 1);
        setCount(Math.floor(progress * end));
        if (progress < 1) {
          requestAnimationFrame(animate);
        }
      };
      requestAnimationFrame(animate);
    }
  }, [isVisible, end, duration]);

  return <span ref={ref as React.RefObject<HTMLSpanElement>}>{count}{suffix}</span>;
}

// ==================== NAVIGATION ====================
const navigationItems = [
  { name: 'Home', href: '#home' },
  { name: 'About Us', href: '#about' },
  { name: 'Collection', href: '#collection' },
  { name: 'Catalogue', href: '#catalogue' },
  { name: 'Global Market', href: '#export' },
  {
    name: 'Utilities',
    href: '#utilities',
    submenu: [
      { name: 'Packing Details', href: '#packing' },
      { name: 'Tiles Calculator', href: '#calculator' },
      { name: 'Technical Specification', href: '#specs' },
    ]
  },
  { name: 'Blog', href: '#blog' },
  { name: 'Contact Us', href: '#contact' },
];

function Navigation() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSubmenu, setActiveSubmenu] = useState<string | null>(null);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${isScrolled ? 'glass-dark py-3 shadow-2xl' : 'bg-transparent py-5'
        }`}
      style={{
        transform: `translateZ(${isScrolled ? '50px' : '0'})`,
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <a
            href="#home"
            className="flex items-center gap-3 group"
          >
            <div className="w-12 h-12 rounded-xl gradient-secondary flex items-center justify-center shadow-glow-gold transition-all duration-300 group-hover:scale-110 group-hover:rotate-12">
              <span className="text-white font-display font-bold text-xl">L</span>
            </div>
            <div>
              <h1 className="font-display font-bold text-xl text-white group-hover:text-secondary-light transition-colors">
                Luxora
              </h1>
              <p className="text-xs tracking-widest text-gray-400 group-hover:text-gray-300 transition-colors">
                CERAMICA
              </p>
            </div>
          </a>

          <div className="hidden lg:flex items-center gap-1">
            {navigationItems.map((item, idx) => (
              <div
                key={item.name}
                className="relative perspective-1000"
                onMouseEnter={() => item.submenu && setActiveSubmenu(item.name)}
                onMouseLeave={() => setActiveSubmenu(null)}
              >
                <a
                  href={item.href}
                  className="px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 flex items-center gap-1 text-white hover:text-white hover:bg-white/10 hover:-translate-y-1"
                  style={{ transformStyle: 'preserve-3d' }}
                >
                  <span className="relative z-10">{item.name}</span>
                  {item.submenu && <ChevronRight className="w-4 h-4 rotate-90 animate-bounce-subtle" />}
                </a>

                {item.submenu && activeSubmenu === item.name && (
                  <div className="absolute top-full left-0 mt-2 w-48 glass-dark rounded-xl overflow-hidden animate-dropdown-3d shadow-2xl">
                    {item.submenu.map((subitem, subIdx) => (
                      <a
                        key={subitem.name}
                        href={subitem.href}
                        className="block px-4 py-3 text-sm text-white hover:text-white hover:bg-white/10 hover:translate-x-1 transition-all duration-300"
                        style={{ animationDelay: `${subIdx * 50}ms` }}
                      >
                        {subitem.name}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          <MagneticButton className="hidden lg:flex items-center gap-2 px-6 py-3 rounded-full gradient-secondary text-white font-medium text-sm shadow-glow-gold hover:shadow-glow-gold-lg transition-shadow">
            Get Quote
            <ArrowRight className="w-4 h-4 animate-arrow" />
          </MagneticButton>

          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 rounded-lg text-white hover:bg-white/10 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-6 h-6 animate-rotate-in" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        {mobileMenuOpen && (
          <div className="lg:hidden mt-4 glass-dark rounded-xl overflow-hidden animate-fade-in-down">
            {navigationItems.map((item) => (
              <div key={item.name}>
                <a
                  href={item.href}
                  className="block px-4 py-3 text-white hover:bg-white/10 transition-colors"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {item.name}
                </a>
                {item.submenu && (
                  <div className="pl-8">
                    {item.submenu.map((subitem) => (
                      <a
                        key={subitem.name}
                        href={subitem.href}
                        className="block px-4 py-2 text-gray-400 hover:text-white transition-colors"
                        onClick={() => setMobileMenuOpen(false)}
                      >
                        {subitem.name}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}

// ==================== HERO SLIDER ====================
const heroSlides = [
  {
    title: 'Crafting Excellence',
    subtitle: 'In Every Tile',
    description: 'Experience the art of premium ceramics crafted with precision and passion for global markets',
    image: 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=1920',
  },
  {
    title: 'Modern Elegance',
    subtitle: 'Timeless Design',
    description: 'Transform your spaces with our exquisite collection of contemporary tiles',
    image: 'https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg?auto=compress&cs=tinysrgb&w=1920',
  },
  {
    title: 'Sustainable Luxury',
    subtitle: 'Eco-Conscious Craft',
    description: 'Premium quality meets environmental responsibility in every product',
    image: 'https://images.pexels.com/photos/3184339/pexels-photo-3184339.jpeg?auto=compress&cs=tinysrgb&w=1920',
  },
];

function HeroSlider() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const mousePosition = useMousePosition();
  const { scrollY } = useScrollTransform();

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length);
    }, 6000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section id="home" className="relative h-screen overflow-hidden">
      {/* Background Images with 3D Parallax */}
      {heroSlides.map((slide, index) => (
        <div
          key={index}
          className={`absolute inset-0 transition-all duration-1000 ${currentSlide === index ? 'opacity-100' : 'opacity-0'
            }`}
          style={{
            transform: `scale(${currentSlide === index ? 1 : 1.15}) translateY(${scrollY * 0.3}px)`,
          }}
        >
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url(${slide.image})`,
              transform: `translateX(${mousePosition.x * 20}px) translateY(${mousePosition.y * 20}px)`,
            }}
          />
          <div className="absolute inset-0 gradient-overlay" />
        </div>
      ))}

      {/* 3D Floating Tiles */}
      <div className="absolute inset-0 pointer-events-none">
        {[...Array(8)].map((_, i) => (
          <FloatingElement
            key={i}
            delay={i * 0.7}
            className={`absolute rounded-xl glass opacity-30 ${i < 4 ? 'w-24 h-24 md:w-32 md:h-32' : 'w-16 h-16 md:w-20 md:h-20'
              }`}
            style={{
              left: `${5 + i * 12}%`,
              top: `${15 + (i % 4) * 20}%`,
              transform: `rotate(${-45 + i * 30}deg)`,
              background: i % 2 === 0 ? 'rgba(198, 168, 124, 0.1)' : 'rgba(255, 255, 255, 0.05)',
            }}
          >{null}</FloatingElement>
        ))}
      </div>

      {/* Animated Grid Pattern */}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px',
          transform: `translateX(${mousePosition.x * -10}px) translateY(${mousePosition.y * -10}px)`,
        }}
      />

      {/* Content */}
      <div
        className="relative h-full flex items-center justify-center text-center px-4"
        style={{
          transform: `translateY(${scrollY * -0.5}px)`,
        }}
      >
        <div className="max-w-5xl mx-auto">
          <div key={currentSlide} className="animate-slide-up-stagger">
            <p className="text-secondary-light text-sm md:text-base tracking-[0.3em] uppercase mb-4 inline-flex items-center gap-2">
              <Sparkles className="w-4 h-4 animate-pulse" />
              {heroSlides[currentSlide].title}
              <Sparkles className="w-4 h-4 animate-pulse" />
            </p>
            <h2 className="font-display text-5xl md:text-7xl lg:text-8xl text-white mb-6 leading-tight">
              <span className="inline-block animate-text-reveal">{heroSlides[currentSlide].subtitle.split(' ')[0]}</span>
              <br />
              <span className="text-gradient inline-block animate-text-reveal-delay">{heroSlides[currentSlide].subtitle.split(' ')[1] || ''}</span>
            </h2>
            <p className="text-gray-300 text-lg md:text-xl max-w-2xl mx-auto mb-10 animate-fade-up-delay">
              {heroSlides[currentSlide].description}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center animate-buttons-stagger">
              <MagneticButton className="px-8 py-4 rounded-full gradient-secondary text-white font-semibold flex items-center gap-2 justify-center shadow-glow-gold hover:shadow-glow-gold-lg">
                Explore Collection
                <ArrowRight className="w-5 h-5" />
              </MagneticButton>
              <MagneticButton className="px-8 py-4 rounded-full border-2 border-white/30 text-white font-semibold flex items-center gap-2 justify-center backdrop-blur-sm hover:bg-white/10 transition-colors">
                <Play className="w-5 h-5" />
                Watch Story
              </MagneticButton>
            </div>
          </div>
        </div>
      </div>

      {/* Slide Indicators */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex gap-3">
        {heroSlides.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentSlide(index)}
            className={`h-2 rounded-full transition-all duration-500 ${currentSlide === index ? 'bg-gradient-to-r from-secondary to-secondary-light w-12' : 'bg-white/30 w-2 hover:w-4'
              }`}
          />
        ))}
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-10 right-10 hidden md:flex flex-col items-center gap-2 animate-float">
        <div className="w-8 h-14 rounded-full border-2 border-white/30 p-2">
          <div className="w-1.5 h-3 bg-white rounded-full animate-scroll-dot mx-auto" />
        </div>
        <span className="text-white/60 text-xs tracking-widest rotate-90">
          SCROLL
        </span>
      </div>
    </section>
  );
}

// ==================== ABOUT US ====================
const stats = [
  { value: 25, label: 'Years Experience', suffix: '+' },
  { value: 50, label: 'Countries Served', suffix: '+' },
  { value: 5000, label: 'Designs Created', suffix: '+' },
  { value: 10, label: 'Tiles Sold (Millions)', suffix: 'M+' },
];

const features = [
  {
    icon: Award,
    title: 'Premium Quality',
    description: 'ISO certified manufacturing with strict quality control at every step',
    color: '#c6a87c',
  },
  {
    icon: Globe,
    title: 'Global Export',
    description: 'Trusted by distributors across 50+ countries worldwide',
    color: '#2c5282',
  },
  {
    icon: Shield,
    title: 'Sustainable',
    description: 'Eco-friendly production with recycled materials and solar energy',
    color: '#48bb78',
  },
  {
    icon: Truck,
    title: 'Fast Delivery',
    description: 'Efficient logistics ensuring timely delivery to any destination',
    color: '#ed8936',
  },
];

function AboutSection() {
  return (
    <section id="about" className="relative py-24 md:py-32 bg-white overflow-hidden">
      {/* Animated Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div
          className="absolute inset-0 animate-pattern-move"
          style={{
            backgroundImage: 'repeating-linear-gradient(45deg, #1a365d 0, #1a365d 1px, transparent 0, transparent 50%)',
            backgroundSize: '40px 40px',
          }}
        />
      </div>

      <div className="absolute top-20 left-10 w-32 h-32 rounded-full bg-secondary/10 blur-3xl animate-pulse-slow" />
      <div className="absolute bottom-20 right-10 w-48 h-48 rounded-full bg-primary/10 blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }} />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header — words reveal on scroll */}
        <div className="text-center mb-16">
          <SlideUpOnScroll>
            <p className="text-secondary text-sm tracking-[0.3em] uppercase mb-4 inline-flex items-center gap-2">
              <span className="w-8 h-px bg-secondary" />
              About Luxora Ceramica
              <span className="w-8 h-px bg-secondary" />
            </p>
          </SlideUpOnScroll>

          <div className="font-display text-4xl md:text-5xl text-gray-900 mb-6 leading-tight">
            <ScrollWords text="Crafting Excellence Since 1999" className="font-display text-4xl md:text-5xl text-gray-900" tag="h2" />
          </div>

          <ScaleOnScroll className="flex justify-center mb-6">
            <div className="w-24 h-1.5 bg-gradient-to-r from-transparent via-secondary to-transparent" />
          </ScaleOnScroll>

          <SlideUpOnScroll distance={40}>
            <p className="text-gray-600 max-w-3xl mx-auto text-lg leading-relaxed">
              For over two decades, Luxora Ceramica has been at the forefront of tile innovation,
              combining traditional craftsmanship with cutting-edge technology to create tiles that
              define spaces across the globe.
            </p>
          </SlideUpOnScroll>
        </div>

        {/* Stats — scale in from small on scroll */}
        <StaggerFall className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-20">
          {stats.map((stat) => (
            <TiltCard key={stat.label} intensity={10} className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
              <div className="text-center">
                <div className="font-display text-4xl md:text-5xl bg-gradient-to-br from-primary to-primary-light bg-clip-text text-transparent mb-2">
                  <ScrollCountUp end={stat.value} suffix={stat.suffix} />
                </div>
                <div className="text-gray-500 text-sm">{stat.label}</div>
              </div>
            </TiltCard>
          ))}
        </StaggerFall>

        {/* Features — fall in staggered */}
        <StaggerFall className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          {features.map((feature) => (
            <TiltCard key={feature.title} intensity={12} className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100 hover:shadow-2xl transition-shadow">
              <div className="relative z-10">
                <div
                  className="w-16 h-16 rounded-xl flex items-center justify-center mb-6 transition-all duration-300 hover:scale-110 hover:rotate-6"
                  style={{
                    background: `linear-gradient(135deg, ${feature.color}20, ${feature.color}40)`,
                    boxShadow: `0 10px 30px ${feature.color}30`,
                  }}
                >
                  <feature.icon className="w-8 h-8" style={{ color: feature.color }} />
                </div>
                <h3 className="font-display text-xl text-gray-900 mb-3">{feature.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{feature.description}</p>
              </div>
            </TiltCard>
          ))}
        </StaggerFall>

        {/* Images — split reveal from sides */}
        <SplitReveal
          left={
            <div className="relative rounded-2xl overflow-hidden h-96 group cursor-pointer">
              <div className="absolute inset-0 z-10 bg-gradient-to-t from-primary/90 via-primary/40 to-transparent" />
              <img
                src="https://images.pexels.com/photos/2089698/pexels-photo-2089698.jpeg?auto=compress&cs=tinysrgb&w=800"
                alt="Tile manufacturing"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 z-20 flex items-end p-8">
                <div className="text-white transform group-hover:-translate-y-2 transition-transform">
                  <p className="text-xl font-display mb-2">State-of-the-Art Manufacturing</p>
                  <p className="text-sm text-white/80">Advanced technology meets traditional craftsmanship</p>
                </div>
              </div>
              <div className="absolute top-4 right-4 w-24 h-24 border-t-2 border-r-2 border-white/30 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="absolute bottom-4 left-4 w-24 h-24 border-b-2 border-l-2 border-white/30 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            </div>
          }
          right={
            <div className="relative rounded-2xl overflow-hidden h-96 group cursor-pointer">
              <div className="absolute inset-0 z-10 bg-gradient-to-t from-secondary/90 via-secondary/40 to-transparent" />
              <img
                src="https://images.pexels.com/photos/3184339/pexels-photo-3184339.jpeg?auto=compress&cs=tinysrgb&w=800"
                alt="Design team"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className="absolute inset-0 z-20 flex items-end p-8">
                <div className="text-white transform group-hover:-translate-y-2 transition-transform">
                  <p className="text-xl font-display mb-2">Award-Winning Design Team</p>
                  <p className="text-sm text-white/80">Creating trends, not just following them</p>
                </div>
              </div>
              <div className="absolute top-4 right-4 w-24 h-24 border-t-2 border-r-2 border-white/30 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              <div className="absolute bottom-4 left-4 w-24 h-24 border-b-2 border-l-2 border-white/30 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            </div>
          }
        />
      </div>
    </section>
  );
}

// ==================== PRODUCTS COLLECTION ====================
const collections = [
  {
    title: 'Marble Collection',
    description: 'Elegance carved from nature',
    image: 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=600',
    count: 120,
    color: '#c6a87c',
  },
  {
    title: 'Wood Look Tiles',
    description: 'Warmth without the worry',
    image: 'https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg?auto=compress&cs=tinysrgb&w=600',
    count: 85,
    color: '#8b6914',
  },
  {
    title: 'Mosaic Series',
    description: 'Art in every piece',
    image: 'https://images.pexels.com/photos/2089698/pexels-photo-2089698.jpeg?auto=compress&cs=tinysrgb&w=600',
    count: 200,
    color: '#2c5282',
  },
  {
    title: 'Outdoor Collection',
    description: 'Built for the elements',
    image: 'https://images.pexels.com/photos/259588/pexels-photo-259588.jpeg?auto=compress&cs=tinysrgb&w=600',
    count: 75,
    color: '#48bb78',
  },
  {
    title: 'Porcelain Premium',
    description: 'Strength meets beauty',
    image: 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=600',
    count: 150,
    color: '#805ad5',
  },
  {
    title: 'Designer Series',
    description: 'Exclusive artist collaborations',
    image: 'https://images.pexels.com/photos/5825541/pexels-photo-5825541.jpeg?auto=compress&cs=tinysrgb&w=600',
    count: 50,
    color: '#ed8936',
  },
];

function CollectionSection() {
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);
  const mousePosition = useMousePosition();

  return (
    <section id="collection" className="py-24 md:py-32 gradient-primary relative overflow-hidden">
      {/* 3D Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className="absolute rounded-full animate-orbit"
            style={{
              width: `${200 + i * 100}px`,
              height: `${200 + i * 100}px`,
              left: `${10 + i * 20}%`,
              top: `${10 + i * 15}%`,
              background: `radial-gradient(circle, rgba(198, 168, 124, ${0.05 - i * 0.01}) 0%, transparent 70%)`,
              animationDuration: `${20 + i * 5}s`,
              animationDirection: i % 2 === 0 ? 'normal' : 'reverse',
            }}
          />
        ))}
      </div>

      {/* Moving Grid Lines */}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage: `
            linear-gradient(90deg, rgba(255,255,255,0.05) 1px, transparent 1px),
            linear-gradient(rgba(255,255,255,0.05) 1px, transparent 1px)
          `,
          backgroundSize: '100px 100px',
          transform: `translateX(${mousePosition.x * 20}px) translateY(${mousePosition.y * 20}px)`,
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <SlideUpOnScroll>
            <p className="text-secondary-light text-sm tracking-[0.3em] uppercase mb-4">
              Our Collections
            </p>
          </SlideUpOnScroll>
          <div className="font-display text-4xl md:text-5xl text-white mb-6">
            <ScrollWords text="Discover Premium Tiles" className="font-display text-4xl md:text-5xl text-white" tag="h2" />
          </div>
          <SlideUpOnScroll distance={30}>
            <p className="text-white/70 max-w-2xl mx-auto">
              Explore our curated collections, each telling a unique story of design excellence
            </p>
          </SlideUpOnScroll>
        </div>

        {/* Collections Grid */}
        <StaggerFall className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {collections.map((collection, index) => (
            <TiltCard
              key={collection.title}
              intensity={15}
              className={`relative rounded-2xl overflow-hidden aspect-[4/3] cursor-pointer transition-all duration-500 ${hoveredCard === index ? 'ring-2 ring-secondary shadow-2xl' : ''
                }`}
            >
              {/* Image */}
              <img
                src={collection.image}
                alt={collection.title}
                className="w-full h-full object-cover transition-transform duration-700"
              />

              {/* Gradient Overlay */}
              <div
                className="absolute inset-0 transition-opacity duration-300"
                style={{
                  background: `linear-gradient(to top, ${collection.color}dd, ${collection.color}60, transparent)`,
                }}
              />

              {/* Animated Corner Accents */}
              <div className="absolute top-4 left-4 w-12 h-12 border-l-2 border-t-2 border-white/50 transition-all duration-300 opacity-0 group-hover:opacity-100"
                style={{ borderColor: collection.color }}
              />
              <div className="absolute bottom-4 right-4 w-12 h-12 border-r-2 border-b-2 border-white/50 transition-all duration-300 opacity-0 group-hover:opacity-100"
                style={{ borderColor: collection.color }}
              />

              {/* Content */}
              <div className="absolute inset-0 p-6 flex flex-col justify-end z-10">
                <div className="transform transition-all duration-300">
                  <span className="inline-block px-3 py-1 rounded-full text-white text-xs font-medium mb-2"
                    style={{ backgroundColor: `${collection.color}aa` }}
                  >
                    {collection.count} Designs
                  </span>
                  <h3 className="font-display text-2xl text-white mb-2 transform transition-transform duration-300">
                    {collection.title}
                  </h3>
                  <p className="text-white/80 text-sm">{collection.description}</p>
                </div>

                {/* Hover Button */}
                <div className="mt-4 opacity-0 transform translate-y-4 transition-all duration-300">
                  <button className="flex items-center gap-2 text-white font-medium group/btn">
                    <span className="relative overflow-hidden">
                      View Collection
                      <span className="absolute bottom-0 left-0 w-full h-0.5 bg-white transform scale-x-0 group-hover/btn:scale-x-100 transition-transform origin-left" />
                    </span>
                    <ArrowRight className="w-4 h-4 transform group-hover/btn:translate-x-2 transition-transform" />
                  </button>
                </div>
              </div>

              {/* Shine Effect */}
              <div
                className="absolute inset-0 opacity-0 hover:opacity-100 transition-opacity duration-300 z-20 pointer-events-none"
                style={{
                  background: `linear-gradient(135deg, transparent 40%, ${collection.color}30 50%, transparent 60%)`,
                }}
              />
            </TiltCard>
          ))}
        </StaggerFall>

        {/* View All Button */}
        <SlideUpOnScroll className="text-center mt-12">
          <MagneticButton className="inline-flex items-center gap-2 px-8 py-4 rounded-full border-2 border-secondary text-secondary font-medium hover:bg-secondary hover:text-white transition-all">
            View All Collections
            <ArrowRight className="w-5 h-5" />
          </MagneticButton>
        </SlideUpOnScroll>
      </div>
    </section>
  );
}

// ==================== CATALOGUE SECTION ====================
const catalogueCategories: { name: string; count: number; icon: LucideIcon }[] = [
  { name: 'Wall Tiles', count: 450, icon: Layers },
  { name: 'Floor Tiles', count: 380, icon: Grid3X3 },
  { name: 'Bathroom', count: 220, icon: ShowerHead },
  { name: 'Kitchen', count: 180, icon: UtensilsCrossed },
  { name: 'Outdoor', count: 95, icon: Trees },
  { name: 'Commercial', count: 150, icon: Building2 },
];

const featuredProducts = [
  {
    name: 'Carrara Marble Effect',
    size: '60x60 cm',
    finish: 'Polished',
    image: 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=400',
    tag: 'Best Seller',
  },
  {
    name: 'Oak Wood Plank',
    size: '20x120 cm',
    finish: 'Matte',
    image: 'https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg?auto=compress&cs=tinysrgb&w=400',
    tag: 'New',
  },
  {
    name: 'Geometric Mosaic',
    size: '30x30 cm',
    finish: 'Glossy',
    image: 'https://images.pexels.com/photos/2089698/pexels-photo-2089698.jpeg?auto=compress&cs=tinysrgb&w=400',
    tag: 'Trending',
  },
  {
    name: 'Terrazzo Pattern',
    size: '60x60 cm',
    finish: 'Honed',
    image: 'https://images.pexels.com/photos/259588/pexels-photo-259588.jpeg?auto=compress&cs=tinysrgb&w=400',
    tag: '',
  },
];

function CatalogueSection() {
  const sliderRef = useRef<HTMLDivElement>(null);
  const [activeCategory, setActiveCategory] = useState('Wall Tiles');

  const scroll = (direction: 'left' | 'right') => {
    if (sliderRef.current) {
      const scrollAmount = 350;
      sliderRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth',
      });
    }
  };

  return (
    <section id="catalogue" className="py-24 md:py-32 bg-white relative overflow-hidden">
      {/* Soft background blobs */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute -top-32 -right-32 w-[500px] h-[500px] rounded-full bg-[#c6a87c]/8 blur-[80px]" />
        <div className="absolute -bottom-32 -left-32 w-[500px] h-[500px] rounded-full bg-[#1a365d]/6 blur-[80px]" />
        {/* Subtle dot grid */}
        <div className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: 'radial-gradient(#1a365d 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-14">
          <div>
            <SlideUpOnScroll>
              <p className="text-secondary text-xs tracking-[0.35em] uppercase mb-3 inline-flex items-center gap-3 font-medium">
                <span className="w-8 h-px bg-secondary inline-block" />
                Product Catalogue
              </p>
            </SlideUpOnScroll>
            <div className="font-display text-4xl md:text-5xl text-gray-900 leading-tight mb-1">
              <ScrollWords text="Find Your Perfect Tile" className="font-display text-4xl md:text-5xl text-gray-900" tag="h2" />
            </div>
            <SlideUpOnScroll distance={25}>
              <p className="mt-3 text-gray-500 text-base max-w-md">
                Browse 1,500+ designs across every style and surface.
              </p>
            </SlideUpOnScroll>
          </div>

        </div>

        {/* Category Pills */}
        <SlideUpOnScroll distance={30}>
          <div className="flex flex-wrap gap-2.5 mb-10">
            {catalogueCategories.map((cat) => {
              const isActive = activeCategory === cat.name;
              const Icon = cat.icon;
              return (
                <button
                  key={cat.name}
                  onClick={() => setActiveCategory(cat.name)}
                  className={`px-5 py-2.5 rounded-full text-sm font-medium flex items-center gap-2 transition-all duration-200 ${isActive
                    ? 'bg-[#1a365d] text-white shadow-md shadow-[#1a365d]/25'
                    : 'bg-gray-50 border border-gray-200 text-gray-600 hover:border-[#c6a87c] hover:text-[#c6a87c] hover:bg-[#c6a87c]/5'
                    }`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span>{cat.name}</span>
                  <span className={`text-xs px-1.5 py-0.5 rounded-full font-normal ${isActive ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-500'}`}>
                    {cat.count}
                  </span>
                </button>
              );
            })}
          </div>
        </SlideUpOnScroll>

        {/* Products Slider */}
        <div
          ref={sliderRef}
          className="flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory scrollbar-hide -mx-4 px-4"
        >
          {featuredProducts.map((product, index) => (
            <ScaleOnScroll
              key={product.name}
              className="flex-shrink-0 w-72 snap-start"
            >
              <div className="bg-white rounded-2xl overflow-hidden shadow-md border border-gray-100 group hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                <div className="relative aspect-square overflow-hidden">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  {product.tag && (
                    <span className={`absolute top-3 left-3 px-3 py-1 rounded-full text-white text-xs font-semibold shadow-md ${product.tag === 'Best Seller' ? 'bg-[#b8860b]' : product.tag === 'New' ? 'bg-emerald-500' : 'bg-purple-500'
                      }`}>
                      {product.tag}
                    </span>
                  )}
                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-end justify-center pb-5 gap-3">
                    <button className="p-2.5 rounded-full bg-white text-[#1a365d] hover:scale-110 transition-transform shadow-lg">
                      <Download className="w-4 h-4" />
                    </button>
                    <button className="p-2.5 rounded-full bg-white text-[#1a365d] hover:scale-110 transition-transform shadow-lg">
                      <ExternalLink className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <div className="p-5">
                  <h3 className="font-display text-base text-gray-900 mb-2 group-hover:text-[#1a365d] transition-colors">{product.name}</h3>
                  <div className="flex items-center gap-2 text-xs text-gray-400">
                    <span className="w-2 h-2 rounded-full bg-[#c6a87c] flex-shrink-0" />
                    <span>{product.size}</span>
                    <span className="text-gray-300">•</span>
                    <span>{product.finish}</span>
                  </div>
                </div>
              </div>
            </ScaleOnScroll>
          ))}
        </div>

        {/* Download CTA */}
        <ScaleOnScroll className="mt-14">
          <div className="rounded-2xl overflow-hidden" style={{ background: 'linear-gradient(135deg, #1a365d 0%, #2c5282 60%, #1a365d 100%)' }}>
            <div className="relative px-8 py-10 md:px-12 md:py-12 flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="absolute top-0 right-0 w-64 h-64 opacity-10 pointer-events-none"
                style={{ background: 'radial-gradient(circle at 80% 20%, #c6a87c, transparent 60%)' }} />
              <div className="absolute bottom-0 left-0 w-48 h-48 opacity-10 pointer-events-none"
                style={{ background: 'radial-gradient(circle at 20% 80%, #c6a87c, transparent 60%)' }} />
              <div className="relative text-left z-10">
                <p className="text-[#c6a87c] text-xs tracking-widest uppercase font-medium mb-1">Free Download</p>
                <h3 className="font-display text-2xl md:text-3xl text-white mb-1">Full Product Catalogue</h3>
                <p className="text-white/60 text-sm">1,500+ tile designs in high-resolution PDF</p>
              </div>
              <button className="relative z-10 flex items-center gap-2 px-7 py-3.5 rounded-full bg-[#c6a87c] text-white font-medium text-sm shadow-lg hover:bg-[#d4b896] hover:shadow-xl transition-all duration-200 flex-shrink-0">
                <Download className="w-4 h-4" />
                Download PDF
              </button>
            </div>
          </div>
        </ScaleOnScroll>

      </div>
    </section>
  );
}

// ==================== WHY CHOOSE US ====================
const chooseReasons = [
  {
    number: '01',
    title: 'Unmatched Quality',
    description: 'Every tile undergoes 15+ quality checks before shipping. ISO 9001:2015 certified manufacturing ensures consistency.',
    stat: '99.8%',
    statLabel: 'Quality Pass Rate',
    icon: Award,
    color: '#c6a87c',
  },
  {
    number: '02',
    title: 'Innovative Designs',
    description: 'Our R&D team launches 200+ new designs annually, setting trends rather than following them.',
    stat: '200+',
    statLabel: 'New Designs Yearly',
    icon: Star,
    color: '#ed8936',
  },
  {
    number: '03',
    title: 'Global Logistics',
    description: 'Strategic partnerships with leading shipping companies ensure safe and timely delivery worldwide.',
    stat: '50+',
    statLabel: 'Countries Served',
    icon: Globe,
    color: '#48bb78',
  },
  {
    number: '04',
    title: 'Customer Support',
    description: 'Dedicated multilingual support team available 24/7 to assist with orders, queries, and technical guidance.',
    stat: '24/7',
    statLabel: 'Support Available',
    icon: Shield,
    color: '#2c5282',
  },
];

function WhyChooseSection() {
  const [activeReason, setActiveReason] = useState(0);
  const mousePosition = useMousePosition();

  return (
    <section className="py-24 md:py-32 gradient-dark relative overflow-hidden">
      {/* 3D Animated Background */}
      <div className="absolute inset-0">
        <div
          className="absolute top-1/4 -left-20 w-[600px] h-[600px] rounded-full blur-3xl animate-blob"
          style={{ background: 'radial-gradient(circle, rgba(198,168,124,0.15) 0%, transparent 70%)' }}
        />
        <div
          className="absolute bottom-1/4 -right-20 w-[500px] h-[500px] rounded-full blur-3xl animate-blob animation-delay-2000"
          style={{ background: 'radial-gradient(circle, rgba(26,54,93,0.2) 0%, transparent 70%)' }}
        />
        <div
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full blur-3xl animate-blob animation-delay-4000"
          style={{ background: 'radial-gradient(circle, rgba(198,168,124,0.1) 0%, transparent 70%)' }}
        />
      </div>

      {/* Moving Grid */}
      <div
        className="absolute inset-0 opacity-5"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px',
          transform: `translateX(${mousePosition.x * -10}px) translateY(${mousePosition.y * -10}px)`,
        }}
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <AnimatedSection>
            <p className="text-secondary-light text-sm tracking-[0.3em] uppercase mb-4">
              Why Choose Us
            </p>
          </AnimatedSection>
          <AnimatedSection delay={100}>
            <h2 className="font-display text-4xl md:text-5xl text-white mb-6">
              The Luxora Difference
            </h2>
          </AnimatedSection>
        </div>

        {/* Reasons Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {chooseReasons.map((reason, index) => (
            <AnimatedSection key={reason.number} delay={index * 100} animation="fadeUp">
              <TiltCard
                intensity={activeReason === index ? 8 : 5}
                className={`relative p-8 rounded-2xl border transition-all duration-500 cursor-pointer transform ${activeReason === index
                  ? 'bg-secondary/20 border-secondary'
                  : 'bg-white/5 border-white/10 hover:border-white/30'
                  }`}
                style={{
                  boxShadow: activeReason === index ? `0 0 30px ${reason.color}40` : 'none',
                }}
              >
                <div
                  className={`absolute top-0 left-0 w-full h-1 rounded-t-2xl transition-all duration-500 ${activeReason === index ? 'opacity-100' : 'opacity-0'
                    }`}
                  style={{ background: reason.color }}
                />

                <div className="flex items-start justify-between mb-4">
                  <span className="font-display text-5xl text-secondary/30">{reason.number}</span>
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center transition-transform duration-300"
                    style={{
                      background: `${reason.color}20`,
                    }}
                  >
                    <reason.icon className="w-5 h-5" style={{ color: reason.color }} />
                  </div>
                </div>

                <h3 className="font-display text-xl text-white mb-3">{reason.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed mb-6">{reason.description}</p>

                <div className="pt-4 border-t border-white/10">
                  <div className="text-3xl font-bold mb-1" style={{ color: reason.color }}>{reason.stat}</div>
                  <div className="text-xs text-gray-500">{reason.statLabel}</div>
                </div>
              </TiltCard>
            </AnimatedSection>
          ))}
        </div>

        {/* Testimonial */}
        <AnimatedSection delay={300} className="mt-16 text-center">
          <div className="relative inline-block">
            <Quote className="w-16 h-16 text-secondary mx-auto mb-6 opacity-30 animate-pulse-slow" />
          </div>
          <p className="text-2xl md:text-3xl text-white font-display max-w-3xl mx-auto mb-8 leading-relaxed">
            "Luxora Ceramica has been our trusted partner for over a decade. Their quality and
            service are unmatched in the industry."
          </p>
          <div className="flex items-center justify-center gap-4">
            <div className="w-14 h-14 rounded-full gradient-secondary flex items-center justify-center">
              <span className="text-white font-display text-xl">RC</span>
            </div>
            <div className="text-left">
              <p className="text-white font-medium">Robert Chen</p>
              <p className="text-gray-500 text-sm">CEO, Pacific Building Materials</p>
            </div>
            <div className="hidden md:flex gap-1 ml-4">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 text-secondary fill-secondary" />
              ))}
            </div>
          </div>
        </AnimatedSection>
      </div>
    </section>
  );
}


const applications = [
  {
    title: 'Residential',
    description: 'Warm, elegant tiles for every room in the home.',
    items: ['Living Rooms', 'Kitchens', 'Bathrooms', 'Bedrooms'],
    icon: Globe,
    stat: '800+',
    statLabel: 'Home projects',
    iconColor: '#c6a87c',
    cardBg: 'linear-gradient(135deg, #1a365d 0%, #2c5282 100%)',
    tabActiveBg: '#1a365d',
  },
  {
    title: 'Commercial',
    description: 'Durable, high-traffic designs for professional spaces.',
    items: ['Offices', 'Retail', 'Hotels', 'Restaurants'],
    icon: Building2,
    stat: '500+',
    statLabel: 'Commercial installs',
    iconColor: '#c6a87c',
    cardBg: 'linear-gradient(135deg, #0f1419 0%, #1a2535 100%)',
    tabActiveBg: '#0f1419',
  },
  {
    title: 'Industrial',
    description: 'Heavy-duty ceramics built for demanding environments.',
    items: ['Warehouses', 'Factories', 'Workshops', 'Garages'],
    icon: Shield,
    stat: '99%',
    statLabel: 'Load resistance',
    iconColor: '#c6a87c',
    cardBg: 'linear-gradient(135deg, #2d1b00 0%, #7c4a00 100%)',
    tabActiveBg: '#4a2c00',
  },
  {
    title: 'Outdoor',
    description: 'Frost-proof, slip-resistant tiles for any weather.',
    items: ['Patios', 'Pool Decks', 'Gardens', 'Walkways'],
    icon: Trees,
    stat: '50+',
    statLabel: 'Outdoor collections',
    iconColor: '#c6a87c',
    cardBg: 'linear-gradient(135deg, #14291a 0%, #1e4028 100%)',
    tabActiveBg: '#1a3322',
  },
];

function ApplicationsSection() {
  const [active, setActive] = useState(0);
  const app = applications[active];

  return (
    <section id="applications" className="py-16 md:py-24 bg-white relative overflow-hidden">
      <div className="absolute inset-0 opacity-[0.03]"
        style={{ backgroundImage: 'radial-gradient(#1a365d 1px, transparent 1px)', backgroundSize: '28px 28px' }} />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="text-center mb-12">
          <SlideUpOnScroll>
            <p className="text-[#c6a87c] text-xs tracking-[0.35em] uppercase mb-3 inline-flex items-center gap-3 font-medium">
              <span className="w-8 h-px bg-[#c6a87c]" />
              Applications
              <span className="w-8 h-px bg-[#c6a87c]" />
            </p>
          </SlideUpOnScroll>
          <ScrollWords text="Solutions for Every Space" className="font-display text-4xl md:text-5xl text-gray-900" tag="h2" />
          <SlideUpOnScroll distance={30}>
            <p className="text-gray-500 max-w-xl mx-auto mt-3 text-sm">
              From cozy homes to industrial floors — we have the right tile for every surface.
            </p>
          </SlideUpOnScroll>
        </div>

        {/* Bento layout */}
        <div className="grid lg:grid-cols-5 gap-5">

          {/* Left — tab selector */}
          <StaggerFall className="lg:col-span-2 flex flex-col gap-3">
            {applications.map((a, i) => {
              const Icon = a.icon;
              const isActive = active === i;
              return (
                <button
                  key={a.title}
                  onClick={() => setActive(i)}
                  className="w-full text-left px-5 py-4 rounded-2xl border transition-all duration-300 flex items-center gap-4"
                  style={{
                    background: isActive ? a.tabActiveBg : '#f3f4f6',
                    borderColor: isActive ? 'transparent' : '#e5e7eb',
                  }}
                >
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ background: isActive ? 'rgba(198,168,124,0.25)' : '#e5e7eb' }}>
                    <Icon className="w-5 h-5" style={{ color: isActive ? '#c6a87c' : '#9ca3af' }} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`font-semibold text-sm ${isActive ? 'text-white' : 'text-gray-600'}`}>{a.title}</p>
                    <p className={`text-xs mt-0.5 truncate ${isActive ? 'text-white/50' : 'text-gray-400'}`}>{a.items.join(' · ')}</p>
                  </div>
                  {isActive && <div className="w-1.5 h-8 rounded-full flex-shrink-0 bg-[#c6a87c]" />}
                </button>
              );
            })}
          </StaggerFall>

          {/* Right — detail card */}
          <ScaleOnScroll className="lg:col-span-3">
            <div
              className="rounded-2xl p-8 h-full min-h-[320px] flex flex-col justify-between relative overflow-hidden"
              style={{ background: app.cardBg }}
            >
              <div className="absolute -top-16 -right-16 w-64 h-64 rounded-full opacity-25"
                style={{ background: 'radial-gradient(circle, #c6a87c, transparent 70%)' }} />
              <div className="relative z-10">
                <div className="flex items-start gap-4 mb-6">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0"
                    style={{ background: 'rgba(198,168,124,0.2)' }}>
                    <app.icon className="w-7 h-7 text-[#c6a87c]" />
                  </div>
                  <div>
                    <h3 className="font-display text-2xl text-white">{app.title}</h3>
                    <p className="text-white/50 text-sm mt-1">{app.description}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 mb-8">
                  {app.items.map((item) => (
                    <span key={item} className="px-3 py-1.5 rounded-full text-xs font-medium text-white/80 border border-white/15"
                      style={{ background: 'rgba(255,255,255,0.08)' }}>
                      {item}
                    </span>
                  ))}
                </div>
              </div>
              <div className="relative z-10 flex items-end justify-between">
                <div>
                  <p className="font-display text-5xl font-bold text-[#c6a87c]">{app.stat}</p>
                  <p className="text-white/40 text-xs mt-1">{app.statLabel}</p>
                </div>
                <button className="flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium text-[#1a365d] bg-[#c6a87c] hover:bg-[#d4b896] transition-colors">
                  Explore
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </ScaleOnScroll>
        </div>
      </div>
    </section>
  );
}

// ==================== TILES EXPORT ====================
const exportRegions = [
  { name: 'North America', countries: ['USA', 'Canada', 'Mexico'], flag: '🇺🇸', color: '#2c5282' },
  { name: 'Europe', countries: ['UK', 'Germany', 'France', 'Italy'], flag: '🇪🇺', color: '#c6a87c' },
  { name: 'Middle East', countries: ['UAE', 'Saudi Arabia', 'Qatar'], flag: '🇦🇪', color: '#48bb78' },
  { name: 'Asia Pacific', countries: ['Australia', 'Japan', 'Singapore'], flag: '🌏', color: '#ed8936' },
  { name: 'Africa', countries: ['South Africa', 'Nigeria', 'Egypt'], flag: '🌍', color: '#805ad5' },
  { name: 'South America', countries: ['Brazil', 'Argentina', 'Chile'], flag: '🌎', color: '#38b2ac' },
];

function ExportSection() {
  return (
    <section id="export" className="py-24 md:py-32 bg-light relative overflow-hidden">
      {/* Animated World Map Background */}
      <div className="absolute inset-0 opacity-5">
        <div
          className="absolute inset-0 animate-pattern-move"
          style={{
            backgroundImage: `radial-gradient(circle at center, #c6a87c 1px, transparent 1px)`,
            backgroundSize: '30px 30px',
          }}
        />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <AnimatedSection>
            <p className="text-secondary text-sm tracking-[0.3em] uppercase mb-4">
              Global Export
            </p>
          </AnimatedSection>
          <AnimatedSection delay={100}>
            <h2 className="font-display text-4xl md:text-5xl text-gray-900 mb-6">
              Serving 50+ Countries Worldwide
            </h2>
          </AnimatedSection>
          <AnimatedSection delay={200}>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Our global logistics network ensures seamless delivery to any destination,
              with dedicated support for international clients.
            </p>
          </AnimatedSection>
        </div>

        {/* Export Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
          {[
            { value: 50, label: 'Countries', suffix: '+' },
            { value: 500, label: 'Distributors', suffix: '+' },
            { value: 10, label: 'Sq. Ft. Shipped (Millions)', suffix: 'M' },
            { value: 99, label: 'On-Time Delivery', suffix: '%' },
          ].map((stat, index) => (
            <AnimatedSection key={stat.label} delay={index * 100} animation="scale">
              <TiltCard intensity={5} className="p-6 rounded-xl bg-white shadow-md text-center hover:shadow-xl transition-all">
                <div className="font-display text-4xl bg-gradient-to-br from-primary to-primary-light bg-clip-text text-transparent mb-2">
                  <CountUp end={stat.value} suffix={stat.suffix} />
                </div>
                <div className="text-gray-500 text-sm">{stat.label}</div>
              </TiltCard>
            </AnimatedSection>
          ))}
        </div>

        {/* Regions Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {exportRegions.map((region, index) => (
            <AnimatedSection key={region.name} delay={index * 100} animation="fadeUp">
              <TiltCard intensity={8} className="p-6 rounded-xl bg-white shadow-md hover:shadow-xl transition-all">
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-4xl transform hover:scale-125 transition-transform">{region.flag}</span>
                  <h3 className="font-display text-xl text-gray-900">{region.name}</h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {region.countries.map((country) => (
                    <span
                      key={country}
                      className="px-3 py-1 rounded-full text-sm transform hover:scale-105 transition-all"
                      style={{
                        backgroundColor: `${region.color}15`,
                        color: region.color,
                      }}
                    >
                      {country}
                    </span>
                  ))}
                </div>
              </TiltCard>
            </AnimatedSection>
          ))}
        </div>

        {/* CTA */}
        <AnimatedSection delay={300} className="mt-12 text-center">
          <MagneticButton className="inline-flex items-center gap-2 px-8 py-4 rounded-full gradient-primary text-white font-medium shadow-glow-primary hover:shadow-glow-primary-lg transition-all">
            <Globe className="w-5 h-5 animate-spin-slow" />
            Become a Distributor
          </MagneticButton>
        </AnimatedSection>
      </div>
    </section>
  );
}

// ==================== UTILITIES SECTION ====================
function UtilitiesSection() {
  return (
    <section id="utilities" className="py-24 md:py-32 gradient-primary relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] rounded-full bg-white/5 animate-pulse-slow" />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-16">
          <AnimatedSection>
            <p className="text-secondary-light text-sm tracking-[0.3em] uppercase mb-4">
              Utilities & Tools
            </p>
          </AnimatedSection>
          <AnimatedSection delay={100}>
            <h2 className="font-display text-4xl md:text-5xl text-white mb-6">
              Helpful Resources
            </h2>
          </AnimatedSection>
        </div>

        {/* Utilities Grid */}
        <div className="grid md:grid-cols-3 gap-8">
          {[
            { icon: Package, title: 'Packing Details', description: 'Comprehensive packaging specifications for safe transit and storage', href: '#packing' },
            { icon: Calculator, title: 'Tiles Calculator', description: 'Calculate exact tile quantities needed for any project size', href: '#calculator' },
            { icon: FileText, title: 'Technical Specs', description: 'Detailed technical specifications and certifications', href: '#specs' },
          ].map((util, index) => (
            <AnimatedSection key={util.title} delay={index * 100} animation="scale">
              <TiltCard intensity={12} className="group p-8 rounded-2xl glass hover:bg-white/10 transition-all cursor-pointer relative overflow-hidden">
                {/* Hover Glow */}
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                  <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 rounded-full bg-secondary/20 blur-3xl" />
                </div>

                <div className="relative z-10">
                  <div className="w-16 h-16 rounded-xl bg-secondary/20 flex items-center justify-center mb-6 group-hover:bg-secondary/40 group-hover:scale-110 group-hover:rotate-6 transition-all duration-300">
                    <util.icon className="w-8 h-8 text-secondary-light" />
                  </div>
                  <h3 className="font-display text-2xl text-white mb-3">{util.title}</h3>
                  <p className="text-gray-400 mb-4">{util.description}</p>
                  <div className="flex items-center gap-2 text-secondary-light group-hover:gap-4 transition-all">
                    <span>View Details</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
                  </div>
                </div>
              </TiltCard>
            </AnimatedSection>
          ))}
        </div>
      </div>
    </section>
  );
}

// ==================== BLOG ====================
const blogPosts = [
  {
    title: '2024 Tile Trends: What to Expect',
    excerpt: 'Discover the latest trends shaping the tile industry this year...',
    image: 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=400',
    date: 'Jan 15, 2024',
    category: 'Trends',
    color: '#c6a87c',
  },
  {
    title: 'How to Choose the Perfect Bathroom Tiles',
    excerpt: 'Expert tips for selecting tiles that combine style and functionality...',
    image: 'https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg?auto=compress&cs=tinysrgb&w=400',
    date: 'Jan 12, 2024',
    category: 'Guide',
    color: '#2c5282',
  },
  {
    title: 'Sustainable Manufacturing: Our Commitment',
    excerpt: 'Learn about our eco-friendly production processes and initiatives...',
    image: 'https://images.pexels.com/photos/3184339/pexels-photo-3184339.jpeg?auto=compress&cs=tinysrgb&w=400',
    date: 'Jan 10, 2024',
    category: 'Sustainability',
    color: '#48bb78',
  },
];

function BlogSection() {
  return (
    <section id="blog" className="py-24 md:py-32 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-12">
          <div>
            <AnimatedSection>
              <p className="text-secondary text-sm tracking-[0.3em] uppercase mb-4">
                Latest Insights
              </p>
            </AnimatedSection>
            <AnimatedSection delay={100}>
              <h2 className="font-display text-4xl md:text-5xl text-gray-900">
                From Our Blog
              </h2>
            </AnimatedSection>
          </div>
          <AnimatedSection delay={200}>
            <a
              href="#"
              className="flex items-center gap-2 text-primary font-medium mt-4 md:mt-0 group"
            >
              View All Posts
              <ArrowRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
            </a>
          </AnimatedSection>
        </div>

        {/* Blog Grid */}
        <div className="grid md:grid-cols-3 gap-8">
          {blogPosts.map((post, index) => (
            <AnimatedSection key={post.title} delay={index * 100} animation="fadeUp">
              <TiltCard intensity={8} className="group cursor-pointer">
                <div className="relative rounded-xl overflow-hidden mb-5">
                  <img
                    src={post.image}
                    alt={post.title}
                    className="w-full aspect-[16/10] object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute top-4 left-4">
                    <span
                      className="px-3 py-1 rounded-full text-white text-xs font-medium"
                      style={{ backgroundColor: post.color }}
                    >
                      {post.category}
                    </span>
                  </div>
                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300" />
                </div>
                <time className="text-gray-500 text-sm">{post.date}</time>
                <h3 className="font-display text-xl text-gray-900 mt-2 mb-3 group-hover:text-primary transition-colors">
                  {post.title}
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed line-clamp-2">
                  {post.excerpt}
                </p>
              </TiltCard>
            </AnimatedSection>
          ))}
        </div>
      </div>
    </section>
  );
}

// ==================== INQUIRY FORM ====================
function InquiryForm() {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    company: '',
    country: '',
    productInterest: '',
    message: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <section id="contact" className="py-24 md:py-32 gradient-dark relative overflow-hidden">
      {/* Background */}
      <div className="absolute inset-0">
        <div
          className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-secondary/10 to-transparent"
          style={{ animation: 'gradientShift 10s ease-in-out infinite' }}
        />
        <div className="absolute inset-0 opacity-5">
          <div className="absolute inset-0 animate-pattern-move" style={{
            backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.1) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }} />
        </div>
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-20">
          {/* Left Side */}
          <div>
            <AnimatedSection>
              <p className="text-secondary-light text-sm tracking-[0.3em] uppercase mb-4">
                Get in Touch
              </p>
            </AnimatedSection>
            <AnimatedSection delay={100}>
              <h2 className="font-display text-4xl md:text-5xl text-white mb-6">
                Send Us an Inquiry
              </h2>
            </AnimatedSection>
            <AnimatedSection delay={200}>
              <p className="text-gray-400 mb-10">
                Whether you're looking for a specific tile, need a bulk quote,
                or want to become a distributor, we're here to help.
              </p>
            </AnimatedSection>

            {/* Contact Info */}
            <div className="space-y-6">
              {[
                { icon: Phone, label: 'Phone', value: '+91 81410 33331' },
                { icon: Mail, label: 'Email', value: 'info@luxoraceramica.com' },
                { icon: MapPin, label: 'Address', value: 'Industrial Area, Morbi, Gujarat, India' },
                { icon: Clock, label: 'Hours', value: 'Mon - Sat: 9:00 AM - 6:00 PM' },
              ].map((item, index) => (
                <AnimatedSection key={item.label} delay={index * 100} animation="fadeLeft">
                  <div className="flex items-start gap-4 group cursor-pointer">
                    <div className="w-12 h-12 rounded-lg bg-white/5 flex items-center justify-center flex-shrink-0 group-hover:bg-secondary/20 group-hover:scale-110 transition-all">
                      <item.icon className="w-5 h-5 text-secondary-light" />
                    </div>
                    <div>
                      <p className="text-gray-500 text-sm">{item.label}</p>
                      <p className="text-white group-hover:text-secondary-light transition-colors">{item.value}</p>
                    </div>
                  </div>
                </AnimatedSection>
              ))}
            </div>
          </div>

          {/* Right Side - Form */}
          <AnimatedSection animation="fadeLeft" delay={200}>
            <div className="bg-white/5 backdrop-blur-lg rounded-2xl p-8 border border-white/10">
              {submitted ? (
                <div className="text-center py-12">
                  <div className="w-20 h-20 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-6 animate-bounce-slow">
                    <svg className="w-10 h-10 text-green-500 animate-check" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h3 className="font-display text-2xl text-white mb-3">Thank You!</h3>
                  <p className="text-gray-400">
                    Your inquiry has been received. Our team will contact you within 24 hours.
                  </p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="group">
                      <label className="block text-gray-400 text-sm mb-2">Full Name *</label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white focus:border-secondary focus:bg-white/10 transition-all outline-none"
                      />
                    </div>
                    <div className="group">
                      <label className="block text-gray-400 text-sm mb-2">Email Address *</label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white focus:border-secondary focus:bg-white/10 transition-all outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-gray-400 text-sm mb-2">Phone Number</label>
                      <input
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white focus:border-secondary focus:bg-white/10 transition-all outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-gray-400 text-sm mb-2">Company Name</label>
                      <input
                        type="text"
                        value={formData.company}
                        onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                        className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white focus:border-secondary focus:bg-white/10 transition-all outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-gray-400 text-sm mb-2">Country</label>
                    <input
                      type="text"
                      value={formData.country}
                      onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white focus:border-secondary focus:bg-white/10 transition-all outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-gray-400 text-sm mb-2">Product Interest</label>
                    <select
                      value={formData.productInterest}
                      onChange={(e) => setFormData({ ...formData, productInterest: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white focus:border-secondary focus:bg-white/10 transition-all outline-none appearance-none cursor-pointer"
                    >
                      <option value="">Select a category</option>
                      <option value="wall">Wall Tiles</option>
                      <option value="floor">Floor Tiles</option>
                      <option value="mosaic">Mosaic Tiles</option>
                      <option value="outdoor">Outdoor Tiles</option>
                      <option value="custom">Custom Requirements</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-gray-400 text-sm mb-2">Message *</label>
                    <textarea
                      required
                      rows={4}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white focus:border-secondary focus:bg-white/10 transition-all outline-none resize-none"
                      placeholder="Tell us about your requirements..."
                    />
                  </div>

                  <MagneticButton
                    type="submit"
                    className="w-full py-4 rounded-lg gradient-secondary text-white font-medium flex items-center justify-center gap-2 shadow-glow-gold hover:shadow-glow-gold-lg transition-shadow"
                  >
                    <Send className="w-5 h-5" />
                    Submit Inquiry
                  </MagneticButton>
                </form>
              )}
            </div>
          </AnimatedSection>
        </div>
      </div>
    </section>
  );
}

// ==================== FOOTER ====================
function Footer() {
  return (
    <footer className="bg-gray-950 pt-20 pb-8 relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0 animate-pattern-move" style={{
          backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.1) 1px, transparent 1px)',
          backgroundSize: '30px 30px',
        }} />
      </div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          {/* Logo & About */}
          <div>
            <div className="flex items-center gap-3 mb-6 group">
              <div className="w-12 h-12 rounded-lg gradient-secondary flex items-center justify-center shadow-glow-gold group-hover:scale-110 group-hover:rotate-12 transition-all">
                <span className="text-white font-display font-bold text-xl">L</span>
              </div>
              <div>
                <h3 className="font-display font-bold text-xl text-white group-hover:text-secondary-light transition-colors">Luxora</h3>
                <p className="text-xs tracking-widest text-gray-500">CERAMICA</p>
              </div>
            </div>
            <p className="text-gray-500 text-sm leading-relaxed mb-6">
              Premium tiles and ceramics crafted with excellence. Exporting to 50+ countries worldwide.
            </p>
            <div className="flex gap-3">
              {[Facebook, Instagram, Twitter, Linkedin, Youtube].map((Icon, index) => (
                <button
                  key={index}
                  className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center text-gray-500 hover:bg-secondary hover:text-white hover:scale-110 transition-all"
                >
                  <Icon className="w-5 h-5" />
                </button>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-6">Quick Links</h4>
            <ul className="space-y-3">
              {['About Us', 'Collection', 'Catalogue', 'Global Market', 'Blog', 'Contact Us'].map((link) => (
                <li key={link}>
                  <a href="#" className="text-gray-500 hover:text-secondary transition-colors text-sm flex items-center gap-2 group">
                    <span className="w-0 h-px bg-secondary group-hover:w-4 transition-all duration-300" />
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Products */}
          <div>
            <h4 className="text-white font-semibold mb-6">Products</h4>
            <ul className="space-y-3">
              {['Wall Tiles', 'Floor Tiles', 'Mosaic Series', 'Outdoor Collection', 'Porcelain', 'Designer Series'].map((link) => (
                <li key={link}>
                  <a href="#" className="text-gray-500 hover:text-secondary transition-colors text-sm flex items-center gap-2 group">
                    <span className="w-0 h-px bg-secondary group-hover:w-4 transition-all duration-300" />
                    {link}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h4 className="text-white font-semibold mb-6">Newsletter</h4>
            <p className="text-gray-500 text-sm mb-4">
              Subscribe for the latest updates, trends, and exclusive offers.
            </p>
            <div className="flex gap-2">
              <input
                type="email"
                placeholder="Your email"
                className="flex-1 px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-secondary focus:bg-white/10 transition-all outline-none text-sm"
              />
              <button className="px-4 py-3 rounded-lg gradient-secondary text-white hover:scale-105 transition-transform shadow-glow-gold">
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-white/10">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-gray-500 text-sm">
              © 2024 Luxora Ceramica. All rights reserved.
            </p>
            <div className="flex gap-6">
              {['Privacy Policy', 'Terms of Service', 'Sitemap'].map((link) => (
                <a key={link} href="#" className="text-gray-500 hover:text-secondary text-sm transition-colors">
                  {link}
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

// ==================== MAIN APP ====================
function App() {
  return (
    <div className="min-h-screen bg-gray-900 overflow-x-hidden">
      <Navigation />
      <HeroSlider />
      <AboutSection />
      <CollectionSection />
      <CatalogueSection />
      <WhyChooseSection />
      <ApplicationsSection />
      <ExportSection />
      <UtilitiesSection />
      <BlogSection />
      <InquiryForm />
      <Footer />
    </div>
  );
}

export default App;
