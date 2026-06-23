import { Award, Globe, Shield, Truck } from 'lucide-react';
import { TiltCard } from '../ui/TiltCard';
import { SlideUpOnScroll, ScaleOnScroll, StaggerFall, ScrollWords, SplitReveal, ScrollCountUp } from '../ui/ScrollAnimations';

const stats = [
    { value: 25, label: 'Years Experience', suffix: '+' },
    { value: 50, label: 'Countries Served', suffix: '+' },
    { value: 5000, label: 'Designs Created', suffix: '+' },
    { value: 10, label: 'Tiles Sold (Millions)', suffix: 'M+' },
];

const features = [
    { icon: Award, title: 'Premium Quality', description: 'ISO certified manufacturing with strict quality control at every step', color: '#c6a87c' },
    { icon: Globe, title: 'Global Export', description: 'Trusted by distributors across 50+ countries worldwide', color: '#2c5282' },
    { icon: Shield, title: 'Sustainable', description: 'Eco-friendly production with recycled materials and solar energy', color: '#48bb78' },
    { icon: Truck, title: 'Fast Delivery', description: 'Efficient logistics ensuring timely delivery to any destination', color: '#ed8936' },
];

export function AboutSection() {
    return (
        <section id="about" className="relative py-16 md:py-24 bg-white overflow-hidden">
            <div className="absolute inset-0 opacity-5">
                <div className="absolute inset-0 animate-pattern-move" style={{ backgroundImage: 'repeating-linear-gradient(45deg, #1a365d 0, #1a365d 1px, transparent 0, transparent 50%)', backgroundSize: '40px 40px' }} />
            </div>
            <div className="absolute top-20 left-10 w-32 h-32 rounded-full bg-secondary/10 blur-3xl animate-pulse-slow" />
            <div className="absolute bottom-20 right-10 w-48 h-48 rounded-full bg-primary/10 blur-3xl animate-pulse-slow" style={{ animationDelay: '2s' }} />

            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16">
                    <SlideUpOnScroll>
                        <p className="text-secondary text-sm tracking-[0.3em] uppercase mb-4 inline-flex items-center gap-2">
                            <span className="w-8 h-px bg-secondary" /> About Luxora Ceramica <span className="w-8 h-px bg-secondary" />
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
                            For over two decades, Luxora Ceramica has been at the forefront of tile innovation, combining traditional craftsmanship with cutting-edge technology to create tiles that define spaces across the globe.
                        </p>
                    </SlideUpOnScroll>
                </div>

                <StaggerFall className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16">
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

                <StaggerFall className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
                    {features.map((feature) => (
                        <TiltCard key={feature.title} intensity={12} className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100 hover:shadow-2xl transition-shadow">
                            <div className="relative z-10">
                                <div className="w-16 h-16 rounded-xl flex items-center justify-center mb-6 transition-all duration-300 hover:scale-110 hover:rotate-6"
                                    style={{ background: `linear-gradient(135deg, ${feature.color}20, ${feature.color}40)`, boxShadow: `0 10px 30px ${feature.color}30` }}>
                                    <feature.icon className="w-8 h-8" style={{ color: feature.color }} />
                                </div>
                                <h3 className="font-display text-xl text-gray-900 mb-3">{feature.title}</h3>
                                <p className="text-gray-600 text-sm leading-relaxed">{feature.description}</p>
                            </div>
                        </TiltCard>
                    ))}
                </StaggerFall>

                <SplitReveal
                    left={
                        <div className="relative rounded-2xl overflow-hidden h-80 group cursor-pointer">
                            <div className="absolute inset-0 z-10 bg-gradient-to-t from-primary/90 via-primary/40 to-transparent" />
                            <img src="https://images.pexels.com/photos/2089698/pexels-photo-2089698.jpeg?auto=compress&cs=tinysrgb&w=800" alt="Tile manufacturing" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                            <div className="absolute inset-0 z-20 flex items-end p-8">
                                <div className="text-white transform group-hover:-translate-y-2 transition-transform">
                                    <p className="text-xl font-display mb-2">State-of-the-Art Manufacturing</p>
                                    <p className="text-sm text-white/80">Advanced technology meets traditional craftsmanship</p>
                                </div>
                            </div>
                        </div>
                    }
                    right={
                        <div className="relative rounded-2xl overflow-hidden h-80 group cursor-pointer">
                            <div className="absolute inset-0 z-10 bg-gradient-to-t from-secondary/90 via-secondary/40 to-transparent" />
                            <img src="https://images.pexels.com/photos/3184339/pexels-photo-3184339.jpeg?auto=compress&cs=tinysrgb&w=800" alt="Design team" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                            <div className="absolute inset-0 z-20 flex items-end p-8">
                                <div className="text-white transform group-hover:-translate-y-2 transition-transform">
                                    <p className="text-xl font-display mb-2">Award-Winning Design Team</p>
                                    <p className="text-sm text-white/80">Creating trends, not just following them</p>
                                </div>
                            </div>
                        </div>
                    }
                />
            </div>
        </section>
    );
}
