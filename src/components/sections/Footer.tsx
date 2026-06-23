import { Facebook, Instagram, Twitter, Linkedin, Youtube, Send } from 'lucide-react';

export function Footer() {
    return (
        <footer className="bg-gray-950 pt-16 pb-8 relative overflow-hidden">
            <div className="absolute inset-0 opacity-5">
                <div className="absolute inset-0 animate-pattern-move" style={{ backgroundImage: 'radial-gradient(circle,rgba(255,255,255,0.1) 1px,transparent 1px)', backgroundSize: '30px 30px' }} />
            </div>
            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
                    <div>
                        <div className="flex items-center gap-3 mb-6 group">
                            <div className="w-12 h-12 rounded-lg gradient-secondary flex items-center justify-center shadow-glow-gold group-hover:scale-110 group-hover:rotate-12 transition-all">
                                <span className="text-white font-display font-bold text-xl">L</span>
                            </div>
                            <div>
                                <h3 className="font-display font-bold text-xl text-white">Luxora</h3>
                                <p className="text-xs tracking-widest text-gray-500">CERAMICA</p>
                            </div>
                        </div>
                        <p className="text-gray-500 text-sm leading-relaxed mb-6">Premium tiles and ceramics crafted with excellence. Exporting to 50+ countries worldwide.</p>
                        <div className="flex gap-3">
                            {[Facebook, Instagram, Twitter, Linkedin, Youtube].map((Icon, i) => (
                                <button key={i} className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center text-gray-500 hover:bg-secondary hover:text-white hover:scale-110 transition-all">
                                    <Icon className="w-5 h-5" />
                                </button>
                            ))}
                        </div>
                    </div>
                    <div>
                        <h4 className="text-white font-semibold mb-6">Quick Links</h4>
                        <ul className="space-y-3">
                            {['About Us', 'Collection', 'Catalogue', 'Global Market', 'Blog', 'Contact Us'].map((link) => (
                                <li key={link}><a href="#" className="text-gray-500 hover:text-secondary transition-colors text-sm flex items-center gap-2 group"><span className="w-0 h-px bg-secondary group-hover:w-4 transition-all duration-300" />{link}</a></li>
                            ))}
                        </ul>
                    </div>
                    <div>
                        <h4 className="text-white font-semibold mb-6">Products</h4>
                        <ul className="space-y-3">
                            {['Wall Tiles', 'Floor Tiles', 'Mosaic Series', 'Outdoor Collection', 'Porcelain', 'Designer Series'].map((link) => (
                                <li key={link}><a href="#" className="text-gray-500 hover:text-secondary transition-colors text-sm flex items-center gap-2 group"><span className="w-0 h-px bg-secondary group-hover:w-4 transition-all duration-300" />{link}</a></li>
                            ))}
                        </ul>
                    </div>
                    <div>
                        <h4 className="text-white font-semibold mb-6">Newsletter</h4>
                        <p className="text-gray-500 text-sm mb-4">Subscribe for the latest updates, trends, and exclusive offers.</p>
                        <div className="flex gap-2">
                            <input type="email" placeholder="Your email" className="flex-1 px-4 py-3 rounded-lg bg-white/5 border border-white/10 text-white placeholder-gray-500 focus:border-secondary focus:bg-white/10 transition-all outline-none text-sm" />
                            <button className="px-4 py-3 rounded-lg gradient-secondary text-white hover:scale-105 transition-transform shadow-glow-gold"><Send className="w-5 h-5" /></button>
                        </div>
                    </div>
                </div>
                <div className="pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-4">
                    <p className="text-gray-500 text-sm">© 2024 Luxora Ceramica. All rights reserved.</p>
                    <div className="flex gap-6">
                        {['Privacy Policy', 'Terms of Service', 'Sitemap'].map((link) => (
                            <a key={link} href="#" className="text-gray-500 hover:text-secondary text-sm transition-colors">{link}</a>
                        ))}
                    </div>
                </div>
            </div>
        </footer>
    );
}
