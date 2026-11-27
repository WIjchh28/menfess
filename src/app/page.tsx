'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  Send, 
  Clock, 
  Sparkles, 
  X, 
  CheckCircle2, 
  AlertCircle, 
  Heart,
  PenSquare,
  Shield,
  ShieldCheck,
  Lock,
  LogOut,
  ArrowRight,
  Eye,
  Pin,
  Smile,
  Zap,
  MessageCircle,
  Share2,
  Copy,
  Check,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  Menu
} from 'lucide-react';
import { formatDistanceToNow, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';

interface Message {
  id: string;
  sender_name: string;
  sender_contact: string | null;
  recipient: string | null;
  subject: string;
  content: string;
  color: number;
  is_read: number;
  created_at: string;
}

export default function LandingPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLiveConnected, setIsLiveConnected] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [likedMap, setLikedMap] = useState<Record<string, boolean>>({});

  // Admin state
  const [isAdmin, setIsAdmin] = useState(false);
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [adminPasswordInput, setAdminPasswordInput] = useState('');
  const [adminError, setAdminError] = useState<string | null>(null);

  // Mobile menu state
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Secret admin access: triple-click logo
  const [logoClickCount, setLogoClickCount] = useState(0);
  const [logoClickTimer, setLogoClickTimer] = useState<NodeJS.Timeout | null>(null);

  const handleLogoClick = () => {
    const newCount = logoClickCount + 1;
    setLogoClickCount(newCount);

    if (logoClickTimer) {
      clearTimeout(logoClickTimer);
    }

    const timer = setTimeout(() => {
      setLogoClickCount(0);
    }, 800); // Reset after 800ms

    setLogoClickTimer(timer);

    if (newCount >= 3 && !isAdmin) {
      setLogoClickCount(0);
      if (logoClickTimer) clearTimeout(logoClickTimer);
      setAdminError(null);
      setIsAdminModalOpen(true);
      // Subtle feedback
      console.log('🔐 Admin mode activated');
    }
  };

  // Form state
  const [formData, setFormData] = useState({
    sender_name: '',
    sender_contact: '',
    recipient: '',
    subject: '',
    content: '',
    color: 0,
  });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formSuccess, setFormSuccess] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Enlarged view modal state
  const [enlargedNote, setEnlargedNote] = useState<Message | null>(null);
  const [copiedLink, setCopiedLink] = useState<string | null>(null);

  // Check saved admin login
  useEffect(() => {
    const savedToken = localStorage.getItem('menfess_admin_token');
    if (savedToken) {
      setAdminToken(savedToken);
      setIsAdmin(true);
    }
  }, []);

  // Fetch messages
  useEffect(() => {
    let eventSource: EventSource | null = null;
    let fallbackInterval: NodeJS.Timeout | null = null;

    const fetchMessagesDirectly = async () => {
      try {
        const res = await fetch('/api/messages', { cache: 'no-store' });
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.messages)) {
            setMessages(data.messages);
            setIsLiveConnected(true);
          }
        }
      } catch (err) {
        console.error('Direct fetch error:', err);
      }
    };

    const setupSSE = () => {
      try {
        eventSource = new EventSource('/api/messages/stream');

        eventSource.onopen = () => {
          setIsLiveConnected(true);
        };

        eventSource.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            if (Array.isArray(data.messages)) {
              setMessages(data.messages);
              setIsLiveConnected(true);
            }
          } catch (e) {
            console.error('Error parsing SSE event:', e);
          }
        };

        eventSource.onerror = () => {
          setIsLiveConnected(false);
          if (eventSource) {
            eventSource.close();
            eventSource = null;
          }
          if (!fallbackInterval) {
            fallbackInterval = setInterval(fetchMessagesDirectly, 3000);
          }
        };
      } catch {
        setIsLiveConnected(false);
        if (!fallbackInterval) {
          fallbackInterval = setInterval(fetchMessagesDirectly, 3000);
        }
      }
    };

    fetchMessagesDirectly();
    setupSSE();

    return () => {
      if (eventSource) eventSource.close();
      if (fallbackInterval) clearInterval(fallbackInterval);
    };
  }, []);

  const formatTime = (dateStr: string) => {
    try {
      const cleanDate = dateStr.endsWith('Z') ? dateStr : `${dateStr.replace(' ', 'T')}Z`;
      const date = parseISO(cleanDate);
      return formatDistanceToNow(date, { addSuffix: true, locale: id });
    } catch {
      return dateStr;
    }
  };

  // Sticky Note Colors Palette (shared)
  const stickyColors = [
    {
      bg: 'bg-[#FEF08A]', // Kuning Lemon
      tape: 'bg-yellow-200/90',
      pin: '#CA8A04',
      border: 'border-yellow-300',
      shadow: 'shadow-[4px_6px_14px_rgba(234,179,8,0.2)]',
      badge: 'bg-yellow-200 text-yellow-900 border-yellow-300',
      name: 'Kuning Lemon',
    },
    {
      bg: 'bg-[#FBCFE8]', // Pink Pastel
      tape: 'bg-pink-200/90',
      pin: '#DB2777',
      border: 'border-pink-300',
      shadow: 'shadow-[4px_6px_14px_rgba(244,114,182,0.2)]',
      badge: 'bg-pink-200 text-pink-900 border-pink-300',
      name: 'Pink Pastel',
    },
    {
      bg: 'bg-[#BAE6FD]', // Biru Sky
      tape: 'bg-sky-200/90',
      pin: '#0284C7',
      border: 'border-sky-300',
      shadow: 'shadow-[4px_6px_14px_rgba(56,189,248,0.2)]',
      badge: 'bg-sky-200 text-sky-900 border-sky-300',
      name: 'Biru Sky',
    },
    {
      bg: 'bg-[#BBF7D0]', // Hijau Mint
      tape: 'bg-emerald-200/90',
      pin: '#16A34A',
      border: 'border-emerald-300',
      shadow: 'shadow-[4px_6px_14px_rgba(74,222,128,0.2)]',
      badge: 'bg-emerald-200 text-emerald-900 border-emerald-300',
      name: 'Hijau Mint',
    },
    {
      bg: 'bg-[#FED7AA]', // Oranye Peach
      tape: 'bg-orange-200/90',
      pin: '#EA580C',
      border: 'border-orange-300',
      shadow: 'shadow-[4px_6px_14px_rgba(251,146,60,0.2)]',
      badge: 'bg-orange-200 text-orange-900 border-orange-300',
      name: 'Oranye Peach',
    },
    {
      bg: 'bg-[#E9D5FF]', // Ungu Lavender
      tape: 'bg-purple-200/90',
      pin: '#9333EA',
      border: 'border-purple-300',
      shadow: 'shadow-[4px_6px_14px_rgba(192,132,252,0.2)]',
      badge: 'bg-purple-200 text-purple-900 border-purple-300',
      name: 'Ungu Lavender',
    },
  ];

  const getStickyColor = (seed: string) => {
    let hash = 0;
    for (let i = 0; i < seed.length; i++) {
      hash = seed.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % stickyColors.length;
    return stickyColors[index];
  };

  const getStickyColorByIndex = (index: number) => {
    return stickyColors[index % stickyColors.length];
  };

  const getStickyRotation = (index: number) => {
    const rotations = ['rotate-[-1.8deg]', 'rotate-[1.4deg]', 'rotate-[-1.1deg]'];
    return rotations[index % rotations.length];
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdminError(null);
    try {
      const res = await fetch('/api/auth/admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: adminPasswordInput }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setIsAdmin(true);
        setAdminToken(data.token);
        localStorage.setItem('menfess_admin_token', data.token);
        setIsAdminModalOpen(false);
        setAdminPasswordInput('');
      } else {
        setAdminError(data.error || 'Password admin salah');
      }
    } catch {
      setAdminError('Gagal melakukan verifikasi');
    }
  };

  const handleAdminLogout = () => {
    setIsAdmin(false);
    setAdminToken(null);
    localStorage.removeItem('menfess_admin_token');
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.sender_name.trim() || !formData.subject.trim() || !formData.content.trim()) {
      setFormError('Mohon isi nama, subjek, dan isi pesan.');
      return;
    }

    setFormSubmitting(true);
    setFormError(null);

    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!res.ok) {
        throw new Error('Gagal mengirim pesan.');
      }

      const created = await res.json();
      if (created.message) {
        setMessages((prev) => [created.message, ...prev.filter((m) => m.id !== created.message.id)]);
      }

      setFormSuccess(true);
      setFormData({
        sender_name: '',
        sender_contact: '',
        recipient: '',
        subject: '',
        content: '',
        color: 0,
      });

      setTimeout(() => {
        setFormSuccess(false);
        setIsModalOpen(false);
      }, 1400);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setFormError(err.message);
      } else {
        setFormError('Terjadi kesalahan yang tidak terduga.');
      }
    } finally {
      setFormSubmitting(false);
    }
  };

  const toggleLike = (id: string) => {
    setLikedMap((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  // Handle copy link to clipboard
  const handleCopyLink = (msgId: string) => {
    if (typeof window !== 'undefined') {
      const shareUrl = `${window.location.origin}/pesan/${msgId}`;
      navigator.clipboard.writeText(shareUrl);
      setCopiedLink(msgId);
      setTimeout(() => setCopiedLink(null), 2000);
    }
  };

  // Open enlarged view modal
  const openEnlargedView = (msg: Message) => {
    setEnlargedNote(msg);
  };

  // Close enlarged view modal
  const closeEnlargedView = () => {
    setEnlargedNote(null);
  };

  const previewMessages = messages.slice(0, 3);

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-neutral-800 flex flex-col font-sans selection:bg-amber-200 selection:text-amber-900">
      {/* Cork board / Paper pattern overlay */}
      <div 
        className="fixed inset-0 pointer-events-none opacity-[0.03] -z-10" 
        style={{
          backgroundImage: `radial-gradient(#444 1.2px, transparent 1.2px)`,
          backgroundSize: '20px 20px'
        }}
      />

      {/* TOP NAVBAR - Responsive dengan Hamburger Menu */}
      <header className="border-b border-amber-200/80 bg-white/90 backdrop-blur-md sticky top-0 z-30 shadow-xs">
        <div className="w-full px-4 sm:px-8 py-3 flex items-center justify-between">
          {/* Logo - Triple-click for admin access */}
          <Link 
            href="/" 
            className="flex items-center gap-2.5 group flex-shrink-0"
            onClick={(e) => {
              e.preventDefault();
              handleLogoClick();
            }}
          >
            <img 
              src="/logo.svg" 
              alt="Menfess Notes Logo" 
              className="w-8 h-8 sm:w-9 sm:h-9 drop-shadow-sm group-hover:rotate-3 transition-transform duration-300 cursor-pointer"
            />
            <div className="hidden sm:block">
              <span className="font-extrabold text-base tracking-tight text-neutral-900 block leading-none">
                MENFESS<span className="text-amber-600 font-bold">.NOTES</span>
              </span>
              <span className="text-[10px] text-neutral-500 tracking-wider">Papan Sticky Notes Warna-Warni</span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center gap-2">
            <Link 
              href="/" 
              className="px-3 py-1.5 rounded-xl text-xs font-bold text-amber-900 bg-amber-100 border border-amber-300/80 transition-colors"
            >
              Beranda
            </Link>
            <Link 
              href="/pesan" 
              className="px-3 py-1.5 rounded-xl text-xs font-semibold text-neutral-700 hover:text-black hover:bg-neutral-100 transition-colors flex items-center gap-1.5"
            >
              <span>Semua Sticky Notes</span>
              <span className="px-1.5 py-0.2 bg-amber-200 text-amber-900 rounded-full text-[10px] font-bold">
                {messages.length}
              </span>
            </Link>
          </nav>

          {/* Right Controls: Live status, Hamburger */}
          <div className="flex items-center gap-2">
            {/* Live Status - Desktop only */}
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-neutral-200 text-xs font-medium shadow-xs">
              <span className={`w-2 h-2 rounded-full ${isLiveConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'}`} />
              <span className="text-neutral-600">{isLiveConnected ? 'Papan Live' : 'Menghubungkan'}</span>
            </div>

            {/* Admin status only when logged in */}
            {isAdmin && (
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-bold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Admin Aktif</span>
                <button
                  onClick={handleAdminLogout}
                  title="Keluar mode admin"
                  className="ml-1 p-0.5 hover:text-red-600 transition-colors"
                >
                  <LogOut className="w-3 h-3" />
                </button>
              </div>
            )}

            {/* Hamburger Menu Button - Mobile only */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden p-2 rounded-xl bg-white border border-neutral-200 text-neutral-700 hover:bg-neutral-50 transition-colors"
              aria-label={isMobileMenuOpen ? 'Tutup menu' : 'Buka menu'}
              aria-expanded={isMobileMenuOpen}
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu Dropdown */}
        {isMobileMenuOpen && (
          <div className="md:hidden py-3 border-t border-amber-200/80 animate-in slide-in-from-top duration-200 bg-white/95 backdrop-blur-sm">
            <nav className="flex flex-col gap-2">
              <Link 
                href="/" 
                className="px-3 py-2.5 rounded-xl text-sm font-bold text-amber-900 bg-amber-100 border border-amber-300/80 transition-colors text-center"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Beranda
              </Link>
              <Link 
                href="/pesan" 
                className="px-3 py-2.5 rounded-xl text-sm font-semibold text-neutral-700 hover:text-black hover:bg-neutral-100 transition-colors flex items-center justify-between gap-2"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <span>Semua Sticky Notes</span>
                <span className="px-2 py-0.5 bg-amber-200 text-amber-900 rounded-full text-xs font-bold">
                  {messages.length}
                </span>
              </Link>
              <div className="pt-2 border-t border-neutral-200" />
              <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white border border-neutral-200 text-xs font-medium shadow-xs">
                <span className={`w-2 h-2 rounded-full ${isLiveConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-400'}`} />
                <span className="text-neutral-600 flex-1">{isLiveConnected ? 'Papan Live' : 'Menghubungkan'}</span>
              </div>
              {isAdmin && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-800 text-sm font-bold">
                  <ShieldCheck className="w-4 h-4" />
                  <span>Admin Aktif</span>
                  <button
                    onClick={handleAdminLogout}
                    title="Keluar mode admin"
                    className="ml-auto p-1 hover:text-red-600 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              )}
              <button
                onClick={() => {
                  setFormError(null);
                  setFormSuccess(false);
                  setIsModalOpen(true);
                  setIsMobileMenuOpen(false);
                }}
                className="flex items-center justify-center gap-2 px-3 py-2.5 bg-amber-400 hover:bg-amber-500 text-amber-950 text-sm font-bold rounded-xl shadow-xs transition-all w-full mt-2"
              >
                <PenSquare className="w-4 h-4" />
                <span>Tulis Sticky Note Baru</span>
              </button>
            </nav>
          </div>
        )}
      </header>

      {/* HERO SECTION */}
      <section className="w-full bg-white border-b border-amber-200/80 px-4 sm:px-8 py-14 sm:py-20 relative overflow-hidden">
        {/* Soft background glow dots */}
        <div className="absolute top-10 left-1/4 w-72 h-72 bg-yellow-200/40 rounded-full blur-3xl pointer-events-none -z-10" />
        <div className="absolute bottom-10 right-1/4 w-72 h-72 bg-pink-200/30 rounded-full blur-3xl pointer-events-none -z-10" />

        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold rounded-full mb-6 shadow-xs">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>Papan Memo Suara Hati &bull; 100% Anonim & Bebas</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-black text-neutral-900 tracking-tight leading-[1.18] mb-6">
            Tempelkan Cerita & Rasamu di{' '}
            <span className="relative inline-block text-amber-600">
              Sticky Notes
              <span className="absolute bottom-1 left-0 w-full h-3 bg-amber-300/40 -z-10 -rotate-1 rounded-sm"></span>
            </span>
          </h1>

          <p className="text-base sm:text-lg text-neutral-600 max-w-2xl mx-auto leading-relaxed mb-8">
            Punya rahasia, unek-unek, salam rindu, atau apresiasi yang belum sempat tersampaikan? Tuliskan sekarang di atas secarik sticky note warna-warni dan biarkan terbang bebas di papan buletin bersama kawan-kawan lainnya.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3.5">
            <button
              onClick={() => {
                setFormError(null);
                setFormSuccess(false);
                setIsModalOpen(true);
              }}
              className="px-6 py-3.5 bg-amber-400 hover:bg-amber-500 text-amber-950 text-xs sm:text-sm font-bold rounded-2xl shadow-[0_6px_20px_rgba(245,158,11,0.3)] hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center gap-2"
            >
              <PenSquare className="w-4 h-4" />
              <span>TEMPEL STICKY NOTE BARU</span>
            </button>

            <Link
              href="/pesan"
              className="px-6 py-3.5 bg-white hover:bg-neutral-50 text-neutral-800 text-xs sm:text-sm font-bold rounded-2xl border border-neutral-300 shadow-xs hover:-translate-y-0.5 active:translate-y-0 transition-all flex items-center gap-2"
            >
              <Eye className="w-4 h-4 text-amber-600" />
              <span>JELAJAHI SEMUA STICKY NOTES ({messages.length})</span>
            </Link>
          </div>
        </div>
      </section>

      {/* SECTION: APA YANG MENARIK? (FITUR BERBENTUK STICKY NOTES WARNA-WARNI) */}
      <section className="w-full border-b border-amber-200/80 bg-[#FAF8F5] px-4 sm:px-8 py-16">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-12">
            <span className="text-xs font-bold text-amber-700 uppercase tracking-widest block mb-1">
              [ FITUR MENARIK ]
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight">
              Kenapa Menulis di Menfess Notes?
            </h2>
            <p className="text-xs sm:text-sm text-neutral-600 mt-2 max-w-lg mx-auto">
              Sensasi menempel sticky notes sungguhan di papan tulis, lengkap dengan tulisan tangan asli.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Sticky 1 - Kuning */}
            <div className="bg-[#FEF08A] border border-yellow-300 rounded-2xl p-6 shadow-[4px_6px_14px_rgba(234,179,8,0.2)] rotate-[-1.5deg] hover:rotate-0 hover:scale-[1.02] transition-all flex flex-col justify-between">
              <div className="w-12 h-3.5 bg-yellow-200/90 border border-black/10 mx-auto -mt-8 mb-3 rounded-xs shadow-xs" />
              <div>
                <span className="inline-block px-2.5 py-0.5 bg-yellow-300 text-yellow-900 rounded-full text-[10px] font-bold mb-3">
                  01. PRIVAT & AMAN
                </span>
                <h3 className="font-extrabold text-lg text-neutral-900 mb-2">100% Bebas & Anonim</h3>
                <p className="font-caveat text-xl text-neutral-800 leading-snug font-semibold">
                  Kamu tidak perlu mendaftar atau memberikan nama aslimu. Tuangkan seluruh unek-unekmu secara jujur tanpa rasa khawatir dihakimi siapapun!
                </p>
              </div>
            </div>

            {/* Sticky 2 - Pink */}
            <div className="bg-[#FBCFE8] border border-pink-300 rounded-2xl p-6 shadow-[4px_6px_14px_rgba(244,114,182,0.2)] rotate-[1.5deg] hover:rotate-0 hover:scale-[1.02] transition-all flex flex-col justify-between">
              <div className="w-12 h-3.5 bg-pink-200/90 border border-black/10 mx-auto -mt-8 mb-3 rounded-xs shadow-xs" />
              <div>
                <span className="inline-block px-2.5 py-0.5 bg-pink-300 text-pink-900 rounded-full text-[10px] font-bold mb-3">
                  02. HANDWRITING
                </span>
                <h3 className="font-extrabold text-lg text-neutral-900 mb-2">Font Caveat Tulisan Tangan</h3>
                <p className="font-caveat text-xl text-neutral-800 leading-snug font-semibold">
                  Tiap pesan otomatis dirangkai menggunakan gaya tulisan tangan Caveat, terasa hidup seperti spidol asli yang dicoretkan di atas kertas memo.
                </p>
              </div>
            </div>

            {/* Sticky 3 - Biru/Hijau */}
            <div className="bg-[#BAE6FD] border border-sky-300 rounded-2xl p-6 shadow-[4px_6px_14px_rgba(56,189,248,0.2)] rotate-[-1deg] hover:rotate-0 hover:scale-[1.02] transition-all flex flex-col justify-between">
              <div className="w-12 h-3.5 bg-sky-200/90 border border-black/10 mx-auto -mt-8 mb-3 rounded-xs shadow-xs" />
              <div>
                <span className="inline-block px-2.5 py-0.5 bg-sky-300 text-sky-900 rounded-full text-[10px] font-bold mb-3">
                  03. REAL-TIME INSTAN
                </span>
                <h3 className="font-extrabold text-lg text-neutral-900 mb-2">Tayang Detik Itu Juga</h3>
                <p className="font-caveat text-xl text-neutral-800 leading-snug font-semibold">
                  Koneksi papan live otomatis memperbarui pesan baru detik demi detik. Langsung terbaca utuh tanpa harus klik popup yang merepotkan!
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION: CUPLIKAN SEDIKIT PESAN (TEASER) - Full width */}
      <section className="w-full px-4 sm:px-6 py-16 flex-1">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-4 border-b border-amber-200/80">
          <div>
            <span className="text-xs font-bold text-amber-700 uppercase tracking-widest block mb-1">
              [ STICKY NOTES TERBARU ]
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight">
              Catatan yang Baru Ditempelkan
            </h2>
            <p className="text-xs sm:text-sm text-neutral-600 mt-1">
              Berikut cuplikan beberapa sticky note terhangat dari kawan-kawan:
            </p>
          </div>

          <Link
            href="/pesan"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 hover:text-amber-950 hover:underline"
          >
            <span>Buka Semua Sticky Notes ({messages.length})</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {/* 3 Message Cards Preview */}
        {previewMessages.length === 0 ? (
          <div className="bg-white/80 border-2 border-dashed border-amber-200 rounded-3xl p-8 text-center max-w-md mx-auto my-6">
            <p className="text-xs text-neutral-500">Belum ada sticky note yang ditempelkan.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-5 items-start">
            {previewMessages.map((msg, index) => {
              const color = getStickyColorByIndex(msg.color ?? 0);
              const rotation = getStickyRotation(index);
              const isLiked = !!likedMap[msg.id];

              return (
                <div
                  key={msg.id}
                  onClick={() => openEnlargedView(msg)}
                  className={`group relative ${color.bg} ${color.border} border rounded-2xl p-5 sm:p-6 ${color.shadow} ${rotation} hover:rotate-0 hover:scale-[1.02] cursor-pointer transition-all duration-200 flex flex-col justify-between min-h-[250px] sm:min-h-[260px]`}
                >
                  {/* Washi Tape di Atas */}
                  <div className={`w-14 h-4 ${color.tape} border border-black/10 mx-auto -mt-8 mb-4 rounded-xs shadow-xs backdrop-blur-xs`} />

                  <div>
                    {/* Header: Pengirim & Waktu */}
                    <div className="flex items-start justify-between gap-2 pb-2.5 mb-2.5 border-b border-black/10">
                      <div className="min-w-0 flex-1">
                        <h4 className="font-bold text-sm text-neutral-900 truncate">
                          {msg.sender_name}
                        </h4>
                        <span className="text-[10px] text-neutral-600 block truncate">
                          {msg.sender_contact || 'Anonim'}
                        </span>
                      </div>

                      <div className="text-[9px] text-neutral-600 bg-white/60 px-2 py-0.5 rounded-full border border-black/5 shrink-0 flex items-center gap-1">
                        <span className="font-mono">{msg.created_at.split(' ')[0]}</span>
                      </div>
                    </div>

                    {/* Subjek */}
                    <h3 className="font-bold text-base text-neutral-900 tracking-tight mb-1.5 leading-snug">
                      {msg.subject}
                    </h3>

                    {/* ISI PESAN DENGAN FONT CAVEAT */}
                    <div className="font-caveat text-2xl sm:text-[26px] text-neutral-900 leading-[1.35] font-semibold whitespace-pre-wrap break-words py-1 mb-4">
                      {msg.content}
                    </div>
                  </div>

                  {/* Footer Suka, Perbesar, Salin Link & Buka Lembar */}
                  <div 
                    className="pt-2.5 flex items-center justify-between border-t border-black/10 text-xs"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      onClick={() => toggleLike(msg.id)}
                      className={`flex items-center gap-1 px-2.5 py-0.5 rounded-lg transition-all ${
                        isLiked
                          ? 'bg-rose-500 text-white'
                          : 'bg-white/60 hover:bg-white text-neutral-700'
                      }`}
                    >
                      <Heart className={`w-3 h-3 ${isLiked ? 'fill-current' : ''}`} />
                      <span className="text-[10px] font-bold">{isLiked ? 'Disukai' : 'Suka'}</span>
                    </button>

                    <div className="flex items-center gap-1">
                      {/* Perbesar Button */}
                      <button
                        onClick={() => openEnlargedView(msg)}
                        className="flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white/60 hover:bg-white text-neutral-700 transition-colors"
                        title="Lihat perbesar"
                      >
                        <Maximize2 className="w-3 h-3" />
                      </button>

                      {/* Salin Link Button */}
                      <button
                        onClick={() => handleCopyLink(msg.id)}
                        className={`flex items-center gap-1 px-2 py-0.5 rounded-lg transition-colors ${
                          copiedLink === msg.id
                            ? 'bg-emerald-500 text-white'
                            : 'bg-white/60 hover:bg-white text-neutral-700'
                        }`}
                        title="Salin tautan khusus"
                      >
                        {copiedLink === msg.id ? (
                          <Check className="w-3 h-3" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                      </button>

                      <Link 
                        href={`/pesan/${msg.id}`}
                        className="text-[10px] text-neutral-700 hover:text-black font-semibold hover:underline ml-1"
                      >
                        Buka &rarr;
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Tombol Menuju Semua Pesan */}
        <div className="mt-14 text-center">
          <Link
            href="/pesan"
            className="inline-flex items-center gap-2 px-8 py-3.5 bg-amber-400 hover:bg-amber-500 text-amber-950 font-bold text-xs sm:text-sm rounded-2xl shadow-[0_6px_20px_rgba(245,158,11,0.25)] hover:-translate-y-0.5 transition-all"
          >
            <span>LIHAT SEMUA STICKY NOTES ({messages.length})</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-amber-200/80 bg-white py-8 text-center text-xs text-neutral-500 flex flex-col items-center justify-center gap-2">
        <div className="flex items-center gap-2">
          <img src="/logo.svg" alt="Menfess Notes" className="w-5 h-5" />
          <span className="font-extrabold text-neutral-800">MENFESS<span className="text-amber-600">.NOTES</span></span>
        </div>
        <p>&copy; 2026 Menfess Notes &bull; Papan Sticky Notes Warna-Warni &bull; Font Caveat</p>
      </footer>

      {/* MODAL LOGIN ADMIN */}
      {isAdminModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div 
            className="bg-white border border-neutral-200 rounded-3xl w-full max-w-sm p-6 shadow-2xl relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setIsAdminModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl hover:bg-neutral-100 text-neutral-400 hover:text-neutral-700 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center">
                <Shield className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-neutral-900">Akses Admin</h3>
                <p className="text-xs text-neutral-500">Kunci pengelola pesan</p>
              </div>
            </div>

            {adminError && (
              <div className="mb-4 p-3 rounded-2xl bg-red-50 border border-red-200 flex items-center gap-2 text-xs text-red-600">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{adminError}</span>
              </div>
            )}

            <form onSubmit={handleAdminLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                  Password Admin
                </label>
                <input
                  type="password"
                  required
                  placeholder="Masukkan password admin..."
                  value={adminPasswordInput}
                  onChange={(e) => setAdminPasswordInput(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-amber-300 transition-all"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsAdminModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-neutral-200 text-xs font-medium hover:bg-neutral-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-amber-400 hover:bg-amber-500 text-amber-950 font-bold text-xs rounded-xl shadow-xs transition-all"
                >
                  Masuk Admin
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* POPUP MODAL TULIS PESAN (STICKY NOTE MAKER) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div
            className="bg-[#FEF08A] border-2 border-yellow-300 rounded-3xl w-full max-w-lg p-4 sm:p-5 lg:p-7 shadow-2xl relative overflow-hidden flex flex-col max-h-[92vh] sm:rounded-3xl sm:max-h-[92vh] lg:max-h-[92vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Tape decoration */}
            <div className="w-16 h-4 bg-yellow-200/90 border border-black/10 mx-auto -mt-7 mb-3 rounded-xs shadow-xs" />

            {/* Close Button */}
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-3 right-3 sm:top-4 sm:right-4 p-1.5 rounded-xl bg-yellow-200/80 hover:bg-yellow-300 text-neutral-700 transition-colors sm:p-2"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

            {/* Modal Header */}
            <div className="mb-3 sm:mb-4 pr-8">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-yellow-300 text-yellow-900 mb-2">
                <Pin className="w-3 h-3" />
                Sticky Note Baru
              </span>
              <h3 className="text-lg sm:text-xl font-extrabold text-neutral-900">Tulis Catatan Menfess</h3>
              <p className="text-xs text-neutral-700 mt-1">
                Sticky note kamu akan langsung tertempel di papan publik secara real-time.
              </p>
            </div>

            {/* Success Alert */}
            {formSuccess && (
              <div className="mb-3 p-3 bg-emerald-100 border border-emerald-300 rounded-2xl flex items-center gap-2 text-xs font-bold text-emerald-900">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>Sticky note berhasil ditempelkan!</span>
              </div>
            )}

            {/* Error Alert */}
            {formError && (
              <div className="mb-3 p-3 bg-red-100 border border-red-300 rounded-2xl flex items-center gap-2 text-xs font-bold text-red-900">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{formError}</span>
              </div>
            )}

            {/* Form */}
            <form onSubmit={handleSendMessage} className="space-y-3.5 overflow-y-auto pr-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-neutral-800 mb-1">
                    Nama / Samaran <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Si Pecinta Senja"
                    value={formData.sender_name}
                    onChange={(e) => setFormData({ ...formData, sender_name: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-white/90 border border-yellow-300 rounded-2xl text-xs text-neutral-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-800 mb-1">
                    Kontak / Sosmed <span className="text-neutral-500 text-[10px] font-normal">(opsional)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. @instagram / no wa"
                    value={formData.sender_contact}
                    onChange={(e) => setFormData({ ...formData, sender_contact: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-white/90 border border-yellow-300 rounded-2xl text-xs text-neutral-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-neutral-800 mb-1">
                    Untuk (Tujuan) <span className="text-neutral-500 text-[10px] font-normal">(opsional)</span>
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Kakak, Teman, Pacar, Siapa aja..."
                    value={formData.recipient}
                    onChange={(e) => setFormData({ ...formData, recipient: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-white/90 border border-yellow-300 rounded-2xl text-xs text-neutral-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-neutral-800 mb-1">
                    Warna Sticky Note
                  </label>
                  <div className="flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, color: (formData.color - 1 + stickyColors.length) % stickyColors.length })}
                      className="flex items-center justify-center w-9 h-9 rounded-xl bg-white/80 hover:bg-white border border-neutral-300 text-neutral-600 hover:text-neutral-900 transition-colors shadow-sm"
                      title="Warna sebelumnya"
                      aria-label="Warna sebelumnya"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <div className="flex-1 flex items-center justify-center">
                      <div 
                        className={`${stickyColors[formData.color].bg} ${stickyColors[formData.color].border} border-2 rounded-2xl px-8 py-4 min-w-[120px] transition-all duration-200 shadow-inner`}
                      >
                        <span className="text-xs font-medium text-neutral-700 capitalize">{stickyColors[formData.color].name}</span>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setFormData({ ...formData, color: (formData.color + 1) % stickyColors.length })}
                      className="flex items-center justify-center w-9 h-9 rounded-xl bg-white/80 hover:bg-white border border-neutral-300 text-neutral-600 hover:text-neutral-900 transition-colors shadow-sm"
                      title="Warna selanjutnya"
                      aria-label="Warna selanjutnya"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-800 mb-1">
                  Subjek Sticky Note <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Judul atau perihal catatan..."
                  value={formData.subject}
                  onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-white/90 border border-yellow-300 rounded-2xl text-xs text-neutral-900 focus:outline-none focus:ring-2 focus:ring-amber-400"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-neutral-800 mb-1">
                  Isi Pesan (Tulisan Tangan) <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Tuliskan ceritamu di sini layaknya di sticky note..."
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  className="font-caveat text-2xl w-full px-3.5 py-2 bg-white/90 border border-yellow-300 rounded-2xl text-neutral-900 focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none leading-relaxed"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-white/80 hover:bg-white text-xs font-medium text-neutral-700 transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={formSubmitting}
                  className="px-5 py-2 bg-amber-400 hover:bg-amber-500 text-amber-950 font-bold text-xs rounded-xl shadow-xs transition-all disabled:opacity-60"
                >
                  {formSubmitting ? 'Menempelkan...' : 'Tempelkan Sekarang'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ENLARGED VIEW MODAL - STICKY NOTE DETAIL */}
      {enlargedNote && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-150">
          <div
            className="w-full max-w-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div 
              className={`relative ${getStickyColorByIndex(enlargedNote.color ?? 0).bg} ${getStickyColorByIndex(enlargedNote.color ?? 0).border} border-2 rounded-3xl p-7 sm:p-10 shadow-[0_20px_60px_rgba(0,0,0,0.3)] flex flex-col`}
            >
              {/* Giant Washi Tape */}
              <div className={`w-24 h-6 ${getStickyColorByIndex(enlargedNote.color ?? 0).tape} border border-black/10 mx-auto -mt-10 sm:-mt-13 mb-6 rounded-xs shadow-sm backdrop-blur-xs`} />

              {/* Close Button */}
              <button
                onClick={closeEnlargedView}
                className="absolute top-4 right-4 p-2 rounded-xl bg-white/90 hover:bg-white text-neutral-600 hover:text-neutral-900 shadow-lg transition-colors z-10"
              >
                <X className="w-5 h-5" />
              </button>

              <div>
                {/* Header */}
                <div className="flex items-start justify-between gap-3 pb-4 mb-4 border-b border-black/10">
                  <div className="min-w-0 flex-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-600 block mb-0.5">
                      Pengirim Lembar Ini:
                    </span>
                    <h1 className="text-xl sm:text-2xl font-extrabold text-neutral-900 leading-tight">
                      {enlargedNote.sender_name}
                    </h1>
                    {enlargedNote.sender_contact && (
                      <span className="text-xs text-neutral-600 font-mono mt-0.5 block">
                        {enlargedNote.sender_contact}
                      </span>
                    )}
                    {enlargedNote.recipient && (
                      <span className="text-xs text-amber-700 font-medium mt-1 block">
                        → Untuk: {enlargedNote.recipient}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-neutral-700 bg-white/70 px-3 py-1 rounded-full border border-black/5 shrink-0">
                    <span className="font-mono">{enlargedNote.created_at.split(' ')[0]}</span>
                  </div>
                </div>

                {/* Subjek */}
                <div className="mb-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                    Perihal / Subjek
                  </span>
                  <h2 className="text-lg sm:text-xl font-bold text-neutral-900 tracking-tight leading-snug">
                    {enlargedNote.subject}
                  </h2>
                </div>

                {/* ISI CATATAN SUPER BESAR */}
                <div className="font-caveat text-3xl sm:text-5xl text-neutral-900 leading-[1.3] font-semibold whitespace-pre-wrap break-words py-4 mb-6 selection:bg-black/10">
                  {enlargedNote.content}
                </div>
              </div>

              {/* Action Buttons: Share Panel */}
              <div className="pt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3 border-t border-black/10">
                {/* URL Box */}
                <div className="flex-1 bg-white/80 border border-neutral-300 rounded-2xl px-3.5 py-2.5 text-xs font-mono text-neutral-700 truncate select-all">
                  {typeof window !== 'undefined' ? `${window.location.origin}/pesan/${enlargedNote.id}` : `/pesan/${enlargedNote.id}`}
                </div>

                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                  {/* Copy Button */}
                  <button
                    onClick={() => handleCopyLink(enlargedNote.id)}
                    className={`inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl text-xs font-bold transition-all shrink-0 ${
                      copiedLink === enlargedNote.id
                        ? 'bg-emerald-600 text-white'
                        : 'bg-amber-400 hover:bg-amber-500 text-amber-950'
                    }`}
                  >
                    {copiedLink === enlargedNote.id ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Tersalin!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Salin Link</span>
                      </>
                    )}
                  </button>

                  {/* Share WhatsApp */}
                  <button
                    onClick={() => {
                      if (typeof window !== 'undefined') {
                        const shareUrl = `${window.location.origin}/pesan/${enlargedNote.id}`;
                        const text = `Ada catatan sticky note untukmu dari "${enlargedNote.sender_name}":\n\n"${enlargedNote.subject}"\n\nBaca selengkapnya di sini:\n${shareUrl}`;
                        window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
                      }
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-bold shrink-0"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span className="hidden sm:inline">WhatsApp</span>
                  </button>

                  {/* Buka Halaman Khusus */}
                  <Link
                    href={`/pesan/${enlargedNote.id}`}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-2xl bg-white hover:bg-neutral-50 text-neutral-800 text-xs font-bold border border-neutral-300 shrink-0"
                  >
                    <span>Halaman Penuh</span>
                  </Link>
                </div>
              </div>
            </div>

            {/* Hint text */}
            <p className="text-center text-xs text-neutral-500 mt-3 font-medium">
              Klik di luar area catatan atau tombol × untuk menutup
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
