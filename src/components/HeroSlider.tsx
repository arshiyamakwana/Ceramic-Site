import { useState, useEffect } from 'react';
import { ArrowRight, Play, Sparkles } from 'lucide-react';
import { MagneticButton } from './ui/MagneticButton';
import { FloatingElement } from './ui/ScrollAnimations';
import { useMousePosition, useScrollTransform } from '../hooks/useAnimations';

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

export function HeroSlider() {
    const [currentSlide, setCurrentSlide] = useState(0);
    const mousePosition = useMousePosition();
    const { scrollY } = useScrollTransform();

    useEffect(() => {
        const timer = setInterval(() => setCurrentSlide((prev) => (prev + 1) % heroSlides.length), 6000);
        return () => clearInterval(timer);
    }, []);

    return (
        <section id="home" className="relative h-screen overflow-hidden">
            {heroSlides.map((slide, index) => (
                <div key={index}
                    className={`absolute inset-0 transition-all duration-1000 ${currentSlide === index ? 'opacity-100' : 'opacity-0'}`}
                    style={{ transform: `scale(${currentSlide === index ? 1 : 1.15}) translateY(${scrollY * 0.3}px)` }}>
                    <div className="absolute inset-0 bg-cover bg-center"
                        style={{ backgroundImage: `url(${slide.image})`, transform: `translateX(${mousePosition.x * 20}px) translateY(${mousePosition.y * 20}px)` }} />
                    <div className="absolute inset-0 gradient-overlay" />
                </div>
            ))}

            {/* Floating tile shapes */}
            <div className="absolute inset-0 pointer-events-none">
                {[...Array(8)].map((_, i) => (
                    <FloatingElement key={i} delay={i * 0.7}
                        className={`absolute rounded-xl glass opacity-30 ${i < 4 ? 'w-24 h-24 md:w-32 md:h-32' : 'w-16 h-16 md:w-20 md:h-20'}`}
                        style={{ left: `${5 + i * 12}%`, top: `${15 + (i % 4) * 20}%`, transform: `rotate(${-45 + i * 30}deg)`, background: i % 2 === 0 ? 'rgba(198,168,124,0.1)' : 'rgba(255,255,255,0.05)' }}>
                        {null}
                    </FloatingElement>
                ))}
            </div>

            {/* Grid pattern */}
            <div className="absolute inset-0 opacity-10"
                style={{ backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,0.1) 1px,transparent 1px)', backgroundSize: '50px 50px', transform: `translateX(${mousePosition.x * -10}px) translateY(${mousePosition.y * -10}px)` }} />

            {/* Content */}
            <div className="relative h-full flex items-center justify-center text-center px-4"
                style={{ transform: `translateY(${scrollY * -0.5}px)` }}>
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
                                Explore Collection <ArrowRight className="w-5 h-5" />
                            </MagneticButton>
                            <MagneticButton className="px-8 py-4 rounded-full border-2 border-white/30 text-white font-semibold flex items-center gap-2 justify-center backdrop-blur-sm hover:bg-white/10 transition-colors">
                                <Play className="w-5 h-5" /> Watch Story
                            </MagneticButton>
                        </div>
                    </div>
                </div>
            </div>

            {/* Slide dots */}
            <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex gap-3">
                {heroSlides.map((_, index) => (
                    <button key={index} onClick={() => setCurrentSlide(index)}
                        className={`h-2 rounded-full transition-all duration-500 ${currentSlide === index ? 'bg-gradient-to-r from-secondary to-secondary-light w-12' : 'bg-white/30 w-2 hover:w-4'}`} />
                ))}
            </div>

            {/* Scroll indicator */}
            <div className="absolute bottom-10 right-10 hidden md:flex flex-col items-center gap-2 animate-float">
                <div className="w-8 h-14 rounded-full border-2 border-white/30 p-2">
                    <div className="w-1.5 h-3 bg-white rounded-full animate-scroll-dot mx-auto" />
                </div>
                <span className="text-white/60 text-xs tracking-widest rotate-90">SCROLL</span>
            </div>
        </section>
    );
}
