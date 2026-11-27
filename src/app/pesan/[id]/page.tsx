'use client';

import { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { 
  Send, 
  Clock, 
  ArrowLeft, 
  Share2, 
  Copy, 
  Check, 
  Heart, 
  PenSquare, 
  Lock, 
  ShieldCheck, 
  LogOut, 
  AlertCircle,
  Eye,
  MessageCircle,
  Trash2,
  X,
  CheckCircle2,
  Pin,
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

function DetailPesanContent() {
  const routeParams = useParams();
  const messageId = routeParams?.id as string;

  const [message, setMessage] = useState<Message | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isLiked, setIsLiked] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isLiveConnected, setIsLiveConnected] = useState(false);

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
    }, 800);

    setLogoClickTimer(timer);

    if (newCount >= 3 && !isAdmin) {
      setLogoClickCount(0);
      if (logoClickTimer) clearTimeout(logoClickTimer);
      setAdminError(null);
      setIsAdminModalOpen(true);
      console.log('🔐 Admin mode activated');
    }
  };

  // Form modal state for writing new note
  const [isModalOpen, setIsModalOpen] = useState(false);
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

  useEffect(() => {
    const savedToken = localStorage.getItem('menfess_admin_token');
    if (savedToken) {
      setAdminToken(savedToken);
      setIsAdmin(true);
    }
  }, []);

  useEffect(() => {
    async function fetchNote() {
      try {
        setLoading(true);
        const res = await fetch(`/api/messages/${messageId}`, { cache: 'no-store' });
        if (!res.ok) {
          throw new Error('Pesan tidak ditemukan atau sudah dihapus.');
        }
        const data = await res.json();
        setMessage(data.message);
        setIsLiveConnected(true);
      } catch (err: unknown) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError('Terjadi kesalahan saat memuat pesan.');
        }
      } finally {
        setLoading(false);
      }
    }

    if (messageId) {
      fetchNote();
    }
  }, [messageId]);

  // Format time relative to now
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
      shadow: 'shadow-[0_12px_36px_rgba(234,179,8,0.25)]',
      badge: 'bg-yellow-200 text-yellow-900 border-yellow-300',
      name: 'Kuning Lemon',
    },
    {
      bg: 'bg-[#FBCFE8]', // Pink Pastel
      tape: 'bg-pink-200/90',
      pin: '#DB2777',
      border: 'border-pink-300',
      shadow: 'shadow-[0_12px_36px_rgba(244,114,182,0.25)]',
      badge: 'bg-pink-200 text-pink-900 border-pink-300',
      name: 'Pink Pastel',
    },
    {
      bg: 'bg-[#BAE6FD]', // Biru Sky
      tape: 'bg-sky-200/90',
      pin: '#0284C7',
      border: 'border-sky-300',
      shadow: 'shadow-[0_12px_36px_rgba(56,189,248,0.25)]',
      badge: 'bg-sky-200 text-sky-900 border-sky-300',
      name: 'Biru Sky',
    },
    {
      bg: 'bg-[#BBF7D0]', // Hijau Mint
      tape: 'bg-emerald-200/90',
      pin: '#16A34A',
      border: 'border-emerald-300',
      shadow: 'shadow-[0_12px_36px_rgba(74,222,128,0.25)]',
      badge: 'bg-emerald-200 text-emerald-900 border-emerald-300',
      name: 'Hijau Mint',
    },
    {
      bg: 'bg-[#FED7AA]', // Oranye Peach
      tape: 'bg-orange-200/90',
      pin: '#EA580C',
      border: 'border-orange-300',
      shadow: 'shadow-[0_12px_36px_rgba(251,146,60,0.25)]',
      badge: 'bg-orange-200 text-orange-900 border-orange-300',
      name: 'Oranye Peach',
    },
    {
      bg: 'bg-[#E9D5FF]', // Ungu Lavender
      tape: 'bg-purple-200/90',
      pin: '#9333EA',
      border: 'border-purple-300',
      shadow: 'shadow-[0_12px_36px_rgba(192,132,252,0.25)]',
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

  // Copy share URL to clipboard
  const handleCopyLink = () => {
    if (typeof window !== 'undefined') {
      const shareUrl = window.location.href;
      navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  // Share to WhatsApp
  const handleShareWhatsApp = () => {
    if (typeof window !== 'undefined' && message) {
      const shareUrl = window.location.href;
      const text = `Ada catatan sticky note untukmu dari "${message.sender_name}":\n\n"${message.subject}"\n\nBaca selengkapnya di sini:\n${shareUrl}`;
      window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`, '_blank');
    }
  };

  // Share to X (Twitter)
  const handleShareTwitter = () => {
    if (typeof window !== 'undefined' && message) {
      const shareUrl = window.location.href;
      const text = `Catatan sticky note dari ${message.sender_name}: "${message.subject}" ✨`;
      window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`, '_blank');
    }
  };

  // Handle Admin Login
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

  // Handle Delete (Admin Only)
  const handleDelete = async () => {
    if (!message || !isAdmin || !adminToken) {
      alert('Hanya admin yang memiliki izin untuk menghapus pesan!');
      return;
    }

    if (!confirm('Apakah admin yakin ingin menghapus sticky note ini?')) return;

    try {
      const res = await fetch('/api/messages', {
        method: 'DELETE',
        headers: { 
          'Content-Type': 'application/json',
          'x-admin-key': adminToken
        },
        body: JSON.stringify({ id: message.id, admin_password: adminToken }),
      });

      if (res.ok) {
        alert('Sticky note berhasil dihapus!');
        window.location.href = '/pesan';
      } else {
        const data = await res.json();
        alert(data.error || 'Gagal menghapus pesan.');
      }
    } catch (err) {
      console.error('Error deleting message:', err);
      alert('Terjadi kesalahan saat menghapus pesan.');
    }
  };

  // Submit new message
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
        window.location.href = '/pesan';
      }, 1200);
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

  const color = message ? getStickyColorByIndex(message.color ?? 0) : getStickyColorByIndex(0);

  return (
    <div className="min-h-screen bg-[#FDFBF7] text-neutral-800 flex flex-col font-sans selection:bg-amber-200 selection:text-amber-900">
      {/* Background texture */}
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
              className="px-3 py-1.5 rounded-xl text-xs font-medium text-neutral-600 hover:text-black hover:bg-neutral-100 transition-colors"
            >
              Beranda
            </Link>
            <Link 
              href="/pesan" 
              className="px-3 py-1.5 rounded-xl text-xs font-semibold text-neutral-700 hover:text-black hover:bg-neutral-100 transition-colors"
            >
              Semua Sticky Notes
            </Link>
          </nav>

          {/* Right Controls: Back, Admin status, Hamburger */}
          <div className="flex items-center gap-2">
            {/* Back to Papan Pesan */}
            <Link
              href="/pesan"
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-neutral-200 hover:border-neutral-300 text-neutral-700 text-xs font-medium shadow-xs hover:bg-neutral-50 transition-all hidden sm:flex"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-neutral-500" />
              <span>Papan Pesan</span>
            </Link>

            {/* Admin status only when logged in */}
            {isAdmin && (
              <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-bold">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Admin</span>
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
                className="px-3 py-2.5 rounded-xl text-sm font-medium text-neutral-600 hover:text-black hover:bg-neutral-100 transition-colors text-center"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Beranda
              </Link>
              <Link 
                href="/pesan" 
                className="px-3 py-2.5 rounded-xl text-sm font-semibold text-neutral-700 hover:text-black hover:bg-neutral-100 transition-colors text-center"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                Semua Sticky Notes
              </Link>
              <div className="pt-2 border-t border-neutral-200" />
              <Link
                href="/pesan"
                className="flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-white border border-neutral-200 hover:border-neutral-300 text-neutral-700 text-sm font-medium shadow-xs hover:bg-neutral-50 transition-all"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <ArrowLeft className="w-4 h-4 text-neutral-500" />
                <span>Papan Pesan</span>
              </Link>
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

      {/* MAIN CONTENT CONTAINER */}
      <main className="w-full px-4 sm:px-8 py-10 flex-1 max-w-4xl mx-auto flex flex-col items-center justify-center">
        {loading ? (
          <div className="text-center py-24">
            <div className="w-12 h-12 border-4 border-amber-300 border-t-amber-600 rounded-full animate-spin mx-auto mb-4" />
            <p className="text-sm font-medium text-neutral-600">Mencari sticky note khusus ini...</p>
          </div>
        ) : error || !message ? (
          <div className="bg-white border-2 border-dashed border-amber-200 rounded-3xl p-10 text-center max-w-md my-12 shadow-xs">
            <AlertCircle className="w-12 h-12 mx-auto text-amber-500 mb-3" />
            <h2 className="text-lg font-bold text-neutral-900 mb-1">Catatan Tidak Ditemukan</h2>
            <p className="text-xs text-neutral-600 mb-6">
              Sticky note ini mungkin sudah dicopot atau tautan yang kamu buka salah.
            </p>
            <Link
              href="/pesan"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-amber-400 hover:bg-amber-500 text-amber-950 font-bold text-xs rounded-2xl shadow-xs transition-all"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Papan Utama</span>
            </Link>
          </div>
        ) : (
          <div className="w-full flex flex-col items-center">
            {/* Navigasi Balik Ringkas */}
            <div className="w-full flex items-center justify-between mb-6">
              <Link
                href="/pesan"
                className="inline-flex items-center gap-2 text-xs font-semibold text-neutral-600 hover:text-black transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali ke Papan Pesan</span>
              </Link>

              <span className="text-[11px] font-mono text-neutral-500 bg-white/70 px-2.5 py-1 rounded-full border border-neutral-200">
                Tautan Khusus Lembar Ini
              </span>
            </div>

            {/* STICKY NOTE DIPERBESAR (HERO ENLARGED NOTE) */}
            <article 
              className={`w-full max-w-2xl ${color.bg} ${color.border} border-2 rounded-3xl p-7 sm:p-10 ${color.shadow} relative transition-all duration-300 flex flex-col justify-between`}
            >
              {/* Giant Washi Tape di Atas */}
              <div className={`w-24 h-6 ${color.tape} border border-black/10 mx-auto -mt-10 sm:-mt-13 mb-6 rounded-xs shadow-sm backdrop-blur-xs`} />

              <div>
                {/* Header: Pengirim, Kontak, & Waktu */}
                <div className="flex items-start justify-between gap-3 pb-4 mb-4 border-b border-black/10">
                  <div className="min-w-0 flex-1">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-neutral-600 block mb-0.5">
                      Pengirim Lembar Ini:
                    </span>
                    <h1 className="text-xl sm:text-2xl font-extrabold text-neutral-900 leading-tight">
                      {message.sender_name}
                    </h1>
                    {message.sender_contact && (
                      <span className="text-xs text-neutral-600 font-mono mt-0.5 block">
                        {message.sender_contact}
                      </span>
                    )}
                    {message.recipient && (
                      <span className="text-xs text-amber-700 font-medium mt-1 block">
                        → Untuk: {message.recipient}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-neutral-700 bg-white/70 px-3 py-1 rounded-full border border-black/5 shrink-0">
                    <span className="font-mono">{message.created_at.split(' ')[0]}</span>
                  </div>
                </div>

                {/* Subjek Catatan */}
                <div className="mb-4">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                    Perihal / Subjek
                  </span>
                  <h2 className="text-lg sm:text-xl font-bold text-neutral-900 tracking-tight leading-snug">
                    {message.subject}
                  </h2>
                </div>

                {/* ISI CATATAN SUPER BESAR DENGAN FONT CAVEAT */}
                <div className="font-caveat text-3xl sm:text-5xl text-neutral-900 leading-[1.3] font-semibold whitespace-pre-wrap break-words py-4 mb-6 selection:bg-black/10">
                  {message.content}
                </div>
              </div>

              {/* Action Buttons: Like, Delete Admin */}
              <div className="pt-4 flex items-center justify-between border-t border-black/10">
                <button
                  onClick={() => setIsLiked(!isLiked)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-2xl transition-all ${
                    isLiked
                      ? 'bg-rose-500 text-white shadow-sm'
                      : 'bg-white/80 hover:bg-white text-neutral-800 border border-black/5'
                  }`}
                >
                  <Heart className={`w-4 h-4 ${isLiked ? 'fill-current' : ''}`} />
                  <span className="text-xs font-bold">{isLiked ? 'Disukai' : 'Suka Catatan Ini'}</span>
                </button>

                {isAdmin && (
                  <button
                    onClick={handleDelete}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl bg-red-100 hover:bg-red-200 text-red-700 text-xs font-bold border border-red-200 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus Catatan (Admin)</span>
                  </button>
                )}
              </div>
            </article>

            {/* BOX BAGIKAN TAUTAN KHUSUS (SHARE PANEL) */}
            <div className="w-full max-w-2xl mt-8 bg-white border border-neutral-200 rounded-3xl p-5 sm:p-6 shadow-xs">
              <div className="flex items-center gap-2 mb-3">
                <Share2 className="w-4 h-4 text-amber-600" />
                <h3 className="font-bold text-sm text-neutral-900">Bagikan Tautan Khusus Sticky Note Ini</h3>
              </div>
              <p className="text-xs text-neutral-500 mb-4">
                Setiap pesan memiliki URL mandiri. Siapapun yang membuka link ini akan langsung melihat sticky note di atas dalam ukuran penuh.
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                {/* URL Box */}
                <div className="flex-1 bg-neutral-50 border border-neutral-200 rounded-2xl px-3.5 py-2.5 text-xs font-mono text-neutral-700 truncate select-all">
                  {typeof window !== 'undefined' ? window.location.href : `/pesan/${message.id}`}
                </div>

                {/* Copy Button */}
                <button
                  onClick={handleCopyLink}
                  className={`inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-2xl text-xs font-bold transition-all shadow-xs shrink-0 ${
                    copied 
                      ? 'bg-emerald-600 text-white' 
                      : 'bg-amber-400 hover:bg-amber-500 text-amber-950'
                  }`}
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4" />
                      <span>Link Tersalin!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Salin Link</span>
                    </>
                  )}
                </button>
              </div>

              {/* Tombol Share Cepat ke Medsos */}
              <div className="mt-4 pt-4 border-t border-neutral-100 flex flex-wrap items-center gap-2 text-xs">
                <span className="text-neutral-500 text-[11px] font-medium mr-1">Bagikan langsung:</span>
                <button
                  onClick={handleShareWhatsApp}
                  className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold border border-emerald-200 transition-colors flex items-center gap-1.5"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-emerald-600" />
                  <span>WhatsApp</span>
                </button>
                <button
                  onClick={handleShareTwitter}
                  className="px-3 py-1.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-neutral-800 font-semibold border border-neutral-300 transition-colors flex items-center gap-1.5"
                >
                  <span>X (Twitter)</span>
                </button>
              </div>
            </div>

            {/* Tombol Aksi Tambahan */}
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/pesan"
                className="px-6 py-3 rounded-2xl bg-white hover:bg-neutral-50 border border-neutral-200 text-neutral-800 text-xs font-bold shadow-xs transition-all flex items-center gap-2"
              >
                <Eye className="w-4 h-4 text-amber-600" />
                <span>Jelajahi Catatan Lainnya</span>
              </Link>
              <button
                onClick={() => {
                  setFormError(null);
                  setFormSuccess(false);
                  setIsModalOpen(true);
                }}
                className="px-6 py-3 rounded-2xl bg-amber-400 hover:bg-amber-500 text-amber-950 text-xs font-bold shadow-xs transition-all flex items-center gap-2"
              >
                <PenSquare className="w-4 h-4" />
                <span>Tulis Catatan Kamu</span>
              </button>
            </div>
          </div>
        )}
      </main>

      {/* FAB DI ATAS FOOTER (bukan floating) */}
      <div className="w-full px-4 sm:px-8 pb-6 flex justify-end">
        <button
          onClick={() => {
            setFormError(null);
            setFormSuccess(false);
            setIsModalOpen(true);
          }}
          className="flex items-center gap-2.5 px-5 py-3.5 rounded-full bg-amber-400 hover:bg-amber-500 text-amber-950 font-bold text-sm shadow-[0_8px_25px_rgba(245,158,11,0.35)] active:scale-95 transition-all group border-2 border-amber-300"
          title="Tempel Sticky Note Baru"
        >
          <Send className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          <span>TULIS PESAN</span>
        </button>
      </div>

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
                <ShieldCheck className="w-5 h-5" />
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

      {/* POPUP MODAL TULIS PESAN */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div
            className="bg-[#FEF08A] border-2 border-yellow-300 rounded-3xl w-full max-w-lg p-4 sm:p-5 lg:p-7 shadow-2xl relative overflow-hidden flex flex-col max-h-[92vh] sm:rounded-3xl sm:max-h-[92vh] lg:max-h-[92vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-16 h-4 bg-yellow-200/90 border border-black/10 mx-auto -mt-7 mb-3 rounded-xs shadow-xs" />

            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-3 right-3 sm:top-4 sm:right-4 p-1.5 rounded-xl bg-yellow-200/80 hover:bg-yellow-300 text-neutral-700 transition-colors sm:p-2"
            >
              <X className="w-4 h-4 sm:w-5 sm:h-5" />
            </button>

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

            {formSuccess && (
              <div className="mb-3 p-3 bg-emerald-100 border border-emerald-300 rounded-2xl flex items-center gap-2 text-xs font-bold text-emerald-900">
                <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600" />
                <span>Sticky note berhasil ditempelkan!</span>
              </div>
            )}

            {formError && (
              <div className="mb-3 p-3 bg-red-100 border border-red-300 rounded-2xl flex items-center gap-2 text-xs font-bold text-red-900">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                <span>{formError}</span>
              </div>
            )}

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
    </div>
  );
}

export default function DetailPesanPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FDFBF7] flex items-center justify-center">
          <div className="text-center">
            <div className="w-12 h-12 border-4 border-amber-300 border-t-amber-600 rounded-full animate-spin mx-auto mb-4" />
            <p className="text-sm font-medium text-neutral-600">Memuat sticky note...</p>
          </div>
        </div>
      }
    >
      <DetailPesanContent />
    </Suspense>
  );
}
