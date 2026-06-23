import { ArrowRight } from 'lucide-react';
import { TiltCard } from '../ui/TiltCard';
import { SlideUpOnScroll, StaggerFall } from '../ui/ScrollAnimations';

const blogPosts = [
    { title: '2024 Tile Trends: What to Expect', excerpt: 'Discover the latest trends shaping the tile industry this year...', image: 'https://images.pexels.com/photos/1571460/pexels-photo-1571460.jpeg?auto=compress&cs=tinysrgb&w=400', date: 'Jan 15, 2024', category: 'Trends', color: '#c6a87c' },
    { title: 'How to Choose the Perfect Bathroom Tiles', excerpt: 'Expert tips for selecting tiles that combine style and functionality...', image: 'https://images.pexels.com/photos/271624/pexels-photo-271624.jpeg?auto=compress&cs=tinysrgb&w=400', date: 'Jan 12, 2024', category: 'Guide', color: '#2c5282' },
    { title: 'Sustainable Manufacturing: Our Commitment', excerpt: 'Learn about our eco-friendly production processes and initiatives...', image: 'https://images.pexels.com/photos/3184339/pexels-photo-3184339.jpeg?auto=compress&cs=tinysrgb&w=400', date: 'Jan 10, 2024', category: 'Sustainability', color: '#48bb78' },
];

export function BlogSection() {
    return (
        <section id="blog" className="py-16 md:py-24 bg-white">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-12">
                    <div>
                        <SlideUpOnScroll><p className="text-secondary text-sm tracking-[0.3em] uppercase mb-4">Latest Insights</p></SlideUpOnScroll>
                        <SlideUpOnScroll distance={30}><h2 className="font-display text-4xl md:text-5xl text-gray-900">From Our Blog</h2></SlideUpOnScroll>
                    </div>
                    <SlideUpOnScroll>
                        <a href="#" className="flex items-center gap-2 text-primary font-medium mt-4 md:mt-0 group">
                            View All Posts <ArrowRight className="w-4 h-4 group-hover:translate-x-2 transition-transform" />
                        </a>
                    </SlideUpOnScroll>
                </div>
                <StaggerFall className="grid md:grid-cols-3 gap-8">
                    {blogPosts.map((post) => (
                        <TiltCard key={post.title} intensity={8} className="group cursor-pointer">
                            <div className="relative rounded-xl overflow-hidden mb-5">
                                <img src={post.image} alt={post.title} className="w-full aspect-[16/10] object-cover transition-transform duration-700 group-hover:scale-110" />
                                <div className="absolute top-4 left-4">
                                    <span className="px-3 py-1 rounded-full text-white text-xs font-medium" style={{ backgroundColor: post.color }}>{post.category}</span>
                                </div>
                            </div>
                            <time className="text-gray-500 text-sm">{post.date}</time>
                            <h3 className="font-display text-xl text-gray-900 mt-2 mb-3 group-hover:text-primary transition-colors">{post.title}</h3>
                            <p className="text-gray-600 text-sm leading-relaxed line-clamp-2">{post.excerpt}</p>
                        </TiltCard>
                    ))}
                </StaggerFall>
            </div>
        </section>
    );
}
