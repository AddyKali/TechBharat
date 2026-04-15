import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";
import { useLocation } from "react-router-dom";

const WA_NUMBER = "917289874139";

/* WhatsApp official logo SVG path */
const WhatsAppLogo = ({ className = "w-7 h-7" }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
  </svg>
);

export default function WhatsAppButton() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  // ✅ Auto open after 5 sec
  useEffect(() => {
    const timer = setTimeout(() => setOpen(true), 5000);
    return () => clearTimeout(timer);
  }, []);

  // ✅ Footer collision fix
  useEffect(() => {
    const handleScroll = () => {
      const footer = document.querySelector("footer");
      const button = document.querySelector(".wa-container");

      if (!footer || !button) return;

      const rect = footer.getBoundingClientRect();

      if (rect.top < window.innerHeight) {
        button.style.bottom = "120px"; // push up when near footer
      } else {
        button.style.bottom = "32px";
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  if (location.pathname.startsWith("/admin")) return null;

  const message = encodeURIComponent(
    "Hi TechBharat! 👋 I'm interested in your courses. Can you guide me?"
  );

  const waLink = `https://wa.me/${WA_NUMBER}?text=${message}`;

  return (
    <div className="wa-container fixed right-4 md:right-6 z-50 flex flex-col items-end gap-3 pb-[env(safe-area-inset-bottom)]">

      {/* CHAT BOX */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            transition={{ duration: 0.3 }}
            className="relative w-72 p-5 rounded-2xl overflow-hidden backdrop-blur-xl border border-white/10 shadow-2xl"
            style={{
              background:
                "linear-gradient(135deg, rgba(10,6,24,0.85), rgba(10,6,24,0.65))"
            }}
          >

            {/* 🔥 Glow */}
            <div className="absolute inset-0 pointer-events-none">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-20 bg-orange-500/20 blur-[60px]" />
              <div className="absolute bottom-0 right-0 w-32 h-16 bg-green-500/20 blur-[50px]" />
            </div>

            {/* HEADER */}
            <div className="relative flex items-center gap-3 mb-4">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center"
                style={{ background: "#25D366" }}
              >
                <WhatsAppLogo className="w-6 h-6 text-white" />
              </div>

              <div>
                <p className="font-bold text-sm text-white">
                  TechBharat Support
                </p>
                <p className="text-xs text-green-400 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                  Online now
                </p>
              </div>

              <button
                onClick={() => setOpen(false)}
                className="ml-auto p-1 rounded hover:bg-white/10"
              >
                <X className="w-4 h-4 text-white/60" />
              </button>
            </div>

            {/* MESSAGE */}
            <div className="relative bg-white/10 rounded-xl p-3 mb-4 text-white/80">
              <p className="text-sm">
                👋 Hi! Need help choosing a course?
                <br />
                Chat with us on WhatsApp.
              </p>
            </div>

            {/* CTA */}
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="relative flex items-center justify-center gap-2 w-full py-3 rounded-full text-white font-semibold text-sm hover:scale-[1.02] transition"
              style={{
                background:
                  "linear-gradient(135deg, #25D366, #1ebe57)",
              }}
            >
              <WhatsAppLogo className="w-5 h-5" /> Start Chat
            </a>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FLOAT BUTTON */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setOpen(!open)}
        className="w-14 h-14 rounded-full flex items-center justify-center shadow-xl text-white"
        style={{ background: "#25D366" }}
      >
        {open ? (
          <X className="w-6 h-6" />
        ) : (
          <WhatsAppLogo className="w-7 h-7" />
        )}
      </motion.button>
    </div>
  );
}