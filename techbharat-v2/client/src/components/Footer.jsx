import { Mail, Phone, Instagram, Linkedin, Twitter, Youtube } from 'lucide-react';
import { Link } from 'react-router-dom';

const LINKS = {
  Programs: ['Full Stack Dev', 'AI & ML', 'DevOps & Cloud', 'UI/UX Design'],
  Company: ['About Us', 'Careers', 'Blog', 'Partner with Us'],
  Support: ['Help Center', 'FAQs', 'Student Portal', 'Contact Us'],
};

const SOCIALS = [
  {
    icon: Twitter,
    link: 'https://twitter.com/yourusername',
  },
  {
    icon: Linkedin,
    link: 'https://linkedin.com/company/yourcompany',
  },
  {
    icon: Instagram,
    link: 'https://www.instagram.com/techbharatinnovation?igsh=azFsdzhmamNkbWp5',
  },
  {
    icon: Youtube,
    link: 'https://youtube.com/@yourchannel',
  },
];

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-10 mb-12">
          <div className="col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="flex items-center gap-3 mb-4 group">

  <img
    src="/logo.png"
    alt="TechBharat"
    className="h-10 w-auto object-contain transition duration-300 group-hover:scale-105 group-hover:drop-shadow-[0_0_10px_rgba(0,144,160,0.6)]"
  />

  <div className="flex flex-col leading-tight">
    <span className="font-display font-bold text-white text-lg">
      TechBharat
    </span>
    <span className="text-xs text-gray-400 -mt-1">
      Innovation
    </span>
  </div>

</div>
             
            </div>
            <p className="text-gray-400 text-sm leading-relaxed mb-5 max-w-xs">Inspiring the next generation of tech leaders with hands-on learning in AI, Coding, and Cloud.</p>
           <div className="flex gap-3">
  {SOCIALS.map(({ icon: Icon, link }, i) => (
    <a
      key={i}
      href={link}
      target="_blank"
      rel="noopener noreferrer"
      className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors hover:scale-110"
    >
      <Icon className="w-4 h-4 text-gray-400" />
    </a>
  ))}
</div>
          </div>
          {Object.entries(LINKS).map(([cat, links]) => (
            <div key={cat}>
              <div className="text-xs font-bold text-gray-500 uppercase tracking-widest mb-4">{cat}</div>
              <ul className="space-y-3">
                {links.map(l => <li key={l}><a href="#" className="text-sm text-gray-400 hover:text-white transition-colors">{l}</a></li>)}
              </ul>
            </div>
          ))}
        </div>
        <Link to="/privacy-policy" className="text-sm text-gray-400 hover:text-white">
  Privacy Policy
</Link>
        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <p>© {new Date().getFullYear()} TechBharat Innovation Pvt. Ltd. All rights reserved.</p>
          <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> All systems operational</div>
          <p>🇮🇳 Proudly built in India</p>
        </div>
      </div>
    </footer>
  );
}
