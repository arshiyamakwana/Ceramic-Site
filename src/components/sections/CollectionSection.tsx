import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { TiltCard } from '../ui/TiltCard';
import { MagneticButton } from '../ui/MagneticButton';
import { SlideUpOnScroll, StaggerFall, ScrollWords } from '../ui/ScrollAnimations';
import { useMousePosition } from '../../hooks/useAnimations';

const collections = [
    { title: 'Marble Collection', description: 'Elegance carved from nature', image: 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=600', count: 120, color: '#c6a87c' },
    { title: 'Wood Look Tiles', description: 'Warmth without the worry', image: 'https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg?auto=compress&cs=tinysrgb&w=600', count: 85, color: '#8b6914' },
    { title: 'Mosaic Series', description: 'Art in every piece', image: 'https://images.pexels.com/photos/2089698/pexels-photo-2089698.jpeg?auto=compress&cs=tinysrgb&w=600', count: 200, color: '#2c5282' },
    { title: 'Outdoor Collection', description: 'Built for the elements', image: 'https://images.pexels.com/photos/259588/pexels-photo-259588.jpeg?auto=compress&cs=tinysrgb&w=600', count: 75, color: '#48bb78' },
    { title: 'Porcelain Premium', description: 'Strength meets beauty', image: 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=600', count: 150, color: '#805ad5' },
    { title: 'Designer Series', description: 'Exclusive artist collaborations', image: 'https://images.pexels.com/photos/5825541/pexels-photo-5825541.jpeg?auto=compress&cs=tinysrgb&w=600', count: 50, color: '#ed8936' },
];

export function CollectionSection() {
    const [hoveredCard, setHoveredCard] = useState<number | null>(null);
    const mousePosition = useMousePosition();

    return (
        <section id="collection" className="py-16 md:py-24 gradient-primary relative overflow-hidden">
            <div className="absolute inset-0 overflow-hidden">
                {[...Array(5)].map((_, i) => (
                    <div key={i} className="absolute rounded-full animate-orbit"
                        style={{ width: `${200 + i * 100}px`, height: `${200 + i * 100}px`, left: `${10 + i * 20}%`, top: `${10 + i * 15}%`, background: `radial-gradient(circle, rgba(198,168,124,${0.05 - i * 0.01}) 0%,transparent 70%)`, animationDuration: `${20 + i * 5}s`, animationDirection: i % 2 === 0 ? 'normal' : 'reverse' }} />
                ))}
            </div>
            <div className="absolute inset-0 opacity-10"
                style={{ backgroundImage: 'linear-gradient(90deg,rgba(255,255,255,0.05) 1px,transparent 1px),linear-gradient(rgba(255,255,255,0.05) 1px,transparent 1px)', backgroundSize: '100px 100px', transform: `translateX(${mousePosition.x * 20}px) translateY(${mousePosition.y * 20}px)` }} />

            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16">
                    <SlideUpOnScroll><p className="text-secondary-light text-sm tracking-[0.3em] uppercase mb-4">Our Collections</p></SlideUpOnScroll>
                    <div className="font-display text-4xl md:text-5xl text-white mb-6">
                        <ScrollWords text="Discover Premium Tiles" className="font-display text-4xl md:text-5xl text-white" tag="h2" />
                    </div>
                    <SlideUpOnScroll distance={30}><p className="text-white/70 max-w-2xl mx-auto">Explore our curated collections, each telling a unique story of design excellence</p></SlideUpOnScroll>
                </div>

                <StaggerFall className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {collections.map((collection, index) => (
                        <TiltCard key={collection.title} intensity={15}
                            className={`relative rounded-2xl overflow-hidden aspect-[4/3] cursor-pointer transition-all duration-500 ${hoveredCard === index ? 'ring-2 ring-secondary shadow-2xl' : ''}`}
                            onMouseEnter={() => setHoveredCard(index)} onMouseLeave={() => setHoveredCard(null)}>
                            <img src={collection.image} alt={collection.title} className="w-full h-full object-cover transition-transform duration-700" />
                            <div className="absolute inset-0 transition-opacity duration-300" style={{ background: `linear-gradient(to top, ${collection.color}dd, ${collection.color}60, transparent)` }} />
                            <div className="absolute inset-0 p-6 flex flex-col justify-end z-10">
                                <span className="inline-block px-3 py-1 rounded-full text-white text-xs font-medium mb-2" style={{ backgroundColor: `${collection.color}aa` }}>{collection.count} Designs</span>
                                <h3 className="font-display text-2xl text-white mb-2">{collection.title}</h3>
                                <p className="text-white/80 text-sm">{collection.description}</p>
                            </div>
                        </TiltCard>
                    ))}
                </StaggerFall>

                <SlideUpOnScroll className="text-center mt-12">
                    <MagneticButton className="inline-flex items-center gap-2 px-8 py-4 rounded-full border-2 border-secondary text-secondary font-medium hover:bg-secondary hover:text-white transition-all">
                        View All Collections <ArrowRight className="w-5 h-5" />
                    </MagneticButton>
                </SlideUpOnScroll>
            </div>
        </section>
    );
}
