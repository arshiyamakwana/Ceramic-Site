import { useState, useEffect } from 'react';
import { Menu, X, ChevronRight, ArrowRight } from 'lucide-react';
import { MagneticButton } from './ui/MagneticButton';

const navigationItems = [
    { name: 'Home', href: '#home' },
    { name: 'About Us', href: '#about' },
    { name: 'Collection', href: '#collection' },
    { name: 'Catalogue', href: '#catalogue' },
    { name: 'Global Market', href: '#export' },
    {
        name: 'Utilities', href: '#utilities',
        submenu: [
            { name: 'Packing Details', href: '#packing' },
            { name: 'Tiles Calculator', href: '#calculator' },
            { name: 'Technical Specification', href: '#specs' },
        ],
    },
    { name: 'Blog', href: '#blog' },
    { name: 'Contact Us', href: '#contact' },
];

export function Navigation() {
    const [isScrolled, setIsScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [activeSubmenu, setActiveSubmenu] = useState<string | null>(null);

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    return (
        <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${isScrolled ? 'glass-dark py-3 shadow-2xl' : 'bg-transparent py-5'}`}>
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between">

                    {/* Logo */}
                    <a href="#home" className="flex items-center gap-3 group">
                        <div className="w-12 h-12 rounded-xl gradient-secondary flex items-center justify-center shadow-glow-gold transition-all duration-300 group-hover:scale-110 group-hover:rotate-12">
                            <span className="text-white font-display font-bold text-xl">L</span>
                        </div>
                        <div>
                            <h1 className="font-display font-bold text-xl text-white group-hover:text-secondary-light transition-colors">Luxora</h1>
                            <p className="text-xs tracking-widest text-gray-400 group-hover:text-gray-300 transition-colors">CERAMICA</p>
                        </div>
                    </a>

                    {/* Desktop Nav */}
                    <div className="hidden lg:flex items-center gap-1">
                        {navigationItems.map((item) => (
                            <div key={item.name} className="relative perspective-1000"
                                onMouseEnter={() => item.submenu && setActiveSubmenu(item.name)}
                                onMouseLeave={() => setActiveSubmenu(null)}>
                                <a href={item.href}
                                    className="px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 flex items-center gap-1 text-white hover:bg-white/10 hover:-translate-y-1"
                                    style={{ transformStyle: 'preserve-3d' }}>
                                    <span>{item.name}</span>
                                    {item.submenu && <ChevronRight className="w-4 h-4 rotate-90 animate-bounce-subtle" />}
                                </a>
                                {item.submenu && activeSubmenu === item.name && (
                                    <div className="absolute top-full left-0 mt-2 w-48 glass-dark rounded-xl overflow-hidden animate-dropdown-3d shadow-2xl">
                                        {item.submenu.map((sub, idx) => (
                                            <a key={sub.name} href={sub.href}
                                                className="block px-4 py-3 text-sm text-white hover:bg-white/10 hover:translate-x-1 transition-all duration-300"
                                                style={{ animationDelay: `${idx * 50}ms` }}>
                                                {sub.name}
                                            </a>
                                        ))}
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    <MagneticButton className="hidden lg:flex items-center gap-2 px-6 py-3 rounded-full gradient-secondary text-white font-medium text-sm shadow-glow-gold hover:shadow-glow-gold-lg transition-shadow">
                        Get Quote <ArrowRight className="w-4 h-4 animate-arrow" />
                    </MagneticButton>

                    {/* Mobile Toggle */}
                    <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        className="lg:hidden p-2 rounded-lg text-white hover:bg-white/10 transition-colors">
                        {mobileMenuOpen ? <X className="w-6 h-6 animate-rotate-in" /> : <Menu className="w-6 h-6" />}
                    </button>
                </div>

                {/* Mobile Menu */}
                {mobileMenuOpen && (
                    <div className="lg:hidden mt-4 glass-dark rounded-xl overflow-hidden animate-fade-in-down">
                        {navigationItems.map((item) => (
                            <div key={item.name}>
                                <a href={item.href} className="block px-4 py-3 text-white hover:bg-white/10 transition-colors"
                                    onClick={() => setMobileMenuOpen(false)}>{item.name}</a>
                                {item.submenu && (
                                    <div className="pl-8">
                                        {item.submenu.map((sub) => (
                                            <a key={sub.name} href={sub.href}
                                                className="block px-4 py-2 text-gray-400 hover:text-white transition-colors"
                                                onClick={() => setMobileMenuOpen(false)}>{sub.name}</a>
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
