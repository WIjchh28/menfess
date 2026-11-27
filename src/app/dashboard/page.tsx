'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { 
  Inbox, 
  Mail, 
  MailOpen, 
  Clock, 
  Trash2, 
  CheckCheck, 
  Radio, 
  ArrowLeft, 
  Search, 
  X, 
  User, 
  AtSign,
  Calendar,
  Sparkles,
  MessageSquareHeart,
  Send
} from 'lucide-react';
import { formatDistanceToNow, parseISO } from 'date-fns';
import { id } from 'date-fns/locale';

interface Message {
  id: string;
  sender_name: string;
  sender_contact: string | null;
  subject: string;
  content: string;
  is_read: number;
  created_at: string;
}

export default function DashboardPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMessage, setSelectedMessage] = useState<Message | null>(null);
  const [activeFilter, setActiveFilter] = useState<'all' | 'unread' | 'read'>('all');
  const [isLiveConnected, setIsLiveConnected] = useState(false);

  // Stats calculation
  const totalMessages = messages.length;
  const unreadMessages = messages.filter((m) => m.is_read === 0).length;
  const readMessages = totalMessages - unreadMessages;

  // SSE Real-time Setup with fallback polling
  useEffect(() => {
    let eventSource: EventSource | null = null;
    let fallbackInterval: NodeJS.Timeout | null = null;

    const setupSSE = () => {
      try {
        eventSource = new EventSource('/api/messages/stream');

        eventSource.onopen = () => {
          setIsLiveConnected(true);
        };

        eventSource.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            if (data.messages) {
              setMessages(data.messages);
            }
          } catch (e) {
            console.error('Error parsing SSE event:', e);
          }
        };

        eventSource.onerror = () => {
          setIsLiveConnected(false);
          if (eventSource) {
            eventSource.close();
          }
          // Enable backup polling if SSE drops
          if (!fallbackInterval) {
            fallbackInterval = setInterval(fetchMessagesDirectly, 3000);
          }
        };
      } catch {
        setIsLiveConnected(false);
        fallbackInterval = setInterval(fetchMessagesDirectly, 3000);
      }
    };

    const fetchMessagesDirectly = async () => {
      try {
        const res = await fetch('/api/messages');
        if (res.ok) {
          const data = await res.json();
          if (data.messages) {
            setMessages(data.messages);
            setIsLiveConnected(true);
          }
        }
      } catch (e) {
        console.error('Direct fetch error:', e);
      }
    };

    // First fetch immediately
    fetchMessagesDirectly();
    setupSSE();

    return () => {
      if (eventSource) eventSource.close();
      if (fallbackInterval) clearInterval(fallbackInterval);
    };
  }, []);

  // Update selectedMessage when message status changes in array
  useEffect(() => {
    if (selectedMessage) {
      const updated = messages.find((m) => m.id === selectedMessage.id);
      if (updated) {
        setSelectedMessage(updated);
      }
    }
  }, [messages]);

  // Actions
  const handleMarkAsRead = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    try {
      const res = await fetch('/api/messages', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, action: 'read' }),
      });
      if (res.ok) {
        setMessages((prev) =>
          prev.map((msg) => (msg.id === id ? { ...msg, is_read: 1 } : msg))
        );
      }
    } catch (err) {
      console.error('Error marking as read:', err);
    }
  };

  const handleDelete = async (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!confirm('Yakin ingin menghapus pesan ini?')) return;

    try {
      const res = await fetch('/api/messages', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });
      if (res.ok) {
        setMessages((prev) => prev.filter((msg) => msg.id !== id));
        if (selectedMessage?.id === id) {
          setSelectedMessage(null);
        }
      }
    } catch (err) {
      console.error('Error deleting message:', err);
    }
  };

  const handleOpenDetail = (message: Message) => {
    setSelectedMessage(message);
    if (message.is_read === 0) {
      handleMarkAsRead(message.id);
    }
  };

  // Filter messages
  const filteredMessages = messages.filter((m) => {
    const matchesFilter =
      activeFilter === 'all'
        ? true
        : activeFilter === 'unread'
        ? m.is_read === 0
        : m.is_read === 1;

    const matchesSearch =
      m.sender_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      m.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (m.sender_contact && m.sender_contact.toLowerCase().includes(searchQuery.toLowerCase()));

    return matchesFilter && matchesSearch;
  });

  // Relative time helper
  const formatTime = (dateStr: string) => {
    try {
      // Handles both SQLite CURRENT_TIMESTAMP (UTC) and ISO
      const date = parseISO(dateStr.endsWith('Z') ? dateStr : `${dateStr}Z`);
      return formatDistanceToNow(date, { addSuffix: true, locale: id });
    } catch {
      return dateStr;
    }
  };

  // Color generator for avatar based on name
  const getAvatarColors = (name: string) => {
    const colors = [
      { bg: 'bg-[#E89269]/15', text: 'text-[#C85A32]' }, // Warm Terracotta
      { bg: 'bg-[#8FA382]/20', text: 'text-[#4F6343]' }, // Sage Green
      { bg: 'bg-[#D4A373]/20', text: 'text-[#A06C3B]' }, // Warm Amber
      { bg: 'bg-[#7C9082]/20', text: 'text-[#44564A]' }, // Deep Sage
      { bg: 'bg-[#C28C7E]/20', text: 'text-[#965A4B]' }, // Rosewood
    ];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % colors.length;
    return colors[index];
  };

  return (
    <div className="min-h-screen bg-[#FAF7F2] pb-16 relative">
      {/* Subtle Glows */}
      <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-[#F4E8D8]/50 rounded-full blur-3xl pointer-events-none -z-10" />
      <div className="absolute top-1/3 left-10 w-[400px] h-[400px] bg-[#EBE0D3]/40 rounded-full blur-3xl pointer-events-none -z-10" />

      {/* Top Navigation */}
      <header className="border-b border-[#EFE7DC] bg-[#FAF7F2]/80 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-6xl w-full mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Link
              href="/"
              className="p-2 -ml-2 rounded-xl text-[#7A7067] hover:text-[#342D26] hover:bg-white/60 transition-all flex items-center gap-1.5 text-sm font-medium"
            >
              <ArrowLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Kirim Pesan</span>
            </Link>
            <div className="h-4 w-px bg-[#E2D8CA]" />
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-[#E89269]/15 flex items-center justify-center text-[#C85A32]">
                <MessageSquareHeart className="w-4 h-4" />
              </div>
              <div>
                <h1 className="font-bold text-base text-[#342D26] leading-tight">Dashboard Pesan</h1>
                <p className="text-[11px] text-[#8C827A]">Real-Time Menfess Feed</p>
              </div>
            </div>
          </div>

          {/* Live Indicator */}
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/80 border border-[#E8E0D5] text-xs font-medium shadow-xs">
            <span className="relative flex h-2 w-2">
              {isLiveConnected && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              )}
              <span
                className={`relative inline-flex rounded-full h-2 w-2 ${
                  isLiveConnected ? 'bg-emerald-500' : 'bg-amber-400'
                }`}
              ></span>
            </span>
            <span className="text-[#5C5248]">
              {isLiveConnected ? 'Live Updates Active' : 'Connecting...'}
            </span>
          </div>
        </div>
      </header>

      {/* Container */}
      <main className="max-w-6xl w-full mx-auto px-6 pt-8">
        {/* Metric Cards Banner */}
        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white/90 backdrop-blur-sm border border-[#EFE7DC] rounded-3xl p-5 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-[#8C827A]">Semua Pesan Masuk</p>
              <h3 className="text-2xl font-bold text-[#342D26] mt-1">{totalMessages}</h3>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-[#EFECE6] flex items-center justify-center text-[#685E54]">
              <Inbox className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white/90 backdrop-blur-sm border border-[#EFE7DC] rounded-3xl p-5 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-[#8C827A]">Belum Dibaca</p>
              <h3 className="text-2xl font-bold text-[#C85A32] mt-1">{unreadMessages}</h3>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-[#E89269]/15 flex items-center justify-center text-[#C85A32]">
              <Mail className="w-6 h-6" />
            </div>
          </div>

          <div className="bg-white/90 backdrop-blur-sm border border-[#EFE7DC] rounded-3xl p-5 shadow-xs flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-[#8C827A]">Sudah Dibaca</p>
              <h3 className="text-2xl font-bold text-[#556B48] mt-1">{readMessages}</h3>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-[#8FA382]/20 flex items-center justify-center text-[#556B48]">
              <MailOpen className="w-6 h-6" />
            </div>
          </div>
        </section>

        {/* Filter & Search Bar */}
        <section className="flex flex-col sm:flex-row gap-3 items-center justify-between mb-6">
          {/* Tabs */}
          <div className="flex items-center gap-1.5 p-1 bg-white/70 border border-[#ECE4D8] rounded-2xl w-full sm:w-auto shadow-xs">
            <button
              onClick={() => setActiveFilter('all')}
              className={`px-4 py-1.5 rounded-xl text-xs font-medium transition-all ${
                activeFilter === 'all'
                  ? 'bg-[#C85A32] text-white shadow-xs'
                  : 'text-[#6D6358] hover:text-[#342D26]'
              }`}
            >
              Semua ({totalMessages})
            </button>
            <button
              onClick={() => setActiveFilter('unread')}
              className={`px-4 py-1.5 rounded-xl text-xs font-medium transition-all ${
                activeFilter === 'unread'
                  ? 'bg-[#C85A32] text-white shadow-xs'
                  : 'text-[#6D6358] hover:text-[#342D26]'
              }`}
            >
              Baru ({unreadMessages})
            </button>
            <button
              onClick={() => setActiveFilter('read')}
              className={`px-4 py-1.5 rounded-xl text-xs font-medium transition-all ${
                activeFilter === 'read'
                  ? 'bg-[#C85A32] text-white shadow-xs'
                  : 'text-[#6D6358] hover:text-[#342D26]'
              }`}
            >
              Dibaca ({readMessages})
            </button>
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-72">
            <Search className="w-4 h-4 text-[#9C9084] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari pesan, nama, subjek..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 rounded-2xl border border-[#ECE4D8] bg-white/80 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C85A32]/25 focus:border-[#C85A32] text-xs text-[#3D352E] transition-all placeholder:text-[#A89E95]"
            />
          </div>
        </section>

        {/* Message Cards List */}
        {filteredMessages.length === 0 ? (
          <div className="bg-white/80 backdrop-blur-sm border border-[#EFE7DC] rounded-3xl p-12 text-center max-w-md mx-auto my-12 shadow-xs">
            <div className="w-14 h-14 rounded-2xl bg-[#F5EEE6] flex items-center justify-center text-[#9C9084] mx-auto mb-4">
              <Inbox className="w-7 h-7" />
            </div>
            <h4 className="font-semibold text-base text-[#342D26]">Belum ada pesan</h4>
            <p className="text-xs text-[#8C827A] mt-1.5">
              {searchQuery
                ? 'Tidak ditemukan pesan dengan kata kunci tersebut.'
                : 'Pesan yang dikirim melalui form akan langsung muncul otomatis di sini.'}
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 mt-5 px-5 py-2.5 rounded-2xl bg-[#C85A32] text-white text-xs font-medium hover:bg-[#B34E27] transition-all shadow-xs"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Kirim Pesan Pertama
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredMessages.map((msg) => {
              const avatar = getAvatarColors(msg.sender_name);
              const initials = msg.sender_name
                .split(' ')
                .map((n) => n[0])
                .slice(0, 2)
                .join('')
                .toUpperCase();

              return (
                <div
                  key={msg.id}
                  onClick={() => handleOpenDetail(msg)}
                  className={`group relative bg-white/90 backdrop-blur-sm rounded-3xl p-6 border transition-all cursor-pointer flex flex-col justify-between hover:shadow-[0_10px_25px_rgba(0,0,0,0.05)] hover:-translate-y-0.5 ${
                    msg.is_read === 0
                      ? 'border-[#E89269]/40 shadow-[0_4px_20px_rgba(200,90,50,0.06)] ring-1 ring-[#E89269]/20'
                      : 'border-[#EFE7DC] shadow-xs'
                  }`}
                >
                  {/* Unread badge */}
                  {msg.is_read === 0 && (
                    <span className="absolute top-4 right-4 flex h-2.5 w-2.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#C85A32] opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-[#C85A32]"></span>
                    </span>
                  )}

                  <div>
                    {/* Header info */}
                    <div className="flex items-center gap-3 mb-4">
                      <div
                        className={`w-10 h-10 rounded-2xl ${avatar.bg} ${avatar.text} flex items-center justify-center font-bold text-sm tracking-tight shrink-0`}
                      >
                        {initials || '??'}
                      </div>
                      <div className="overflow-hidden pr-4">
                        <h4 className="font-bold text-sm text-[#342D26] truncate">
                          {msg.sender_name}
                        </h4>
                        <p className="text-[11px] text-[#8C827A] truncate">
                          {msg.sender_contact || 'Anonim'}
                        </p>
                      </div>
                    </div>

                    {/* Subject & snippet */}
                    <h5 className="font-semibold text-sm text-[#2E2822] mb-1.5 line-clamp-1 group-hover:text-[#C85A32] transition-colors">
                      {msg.subject}
                    </h5>
                    <p className="text-xs text-[#6B6156] line-clamp-3 leading-relaxed mb-4">
                      {msg.content}
                    </p>
                  </div>

                  {/* Card Footer */}
                  <div className="pt-3 border-t border-[#F2ECE3] flex items-center justify-between text-[11px] text-[#9E9489]">
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{formatTime(msg.created_at)}</span>
                    </div>

                    <div className="flex items-center gap-1 opacity-80 group-hover:opacity-100 transition-opacity">
                      {msg.is_read === 0 ? (
                        <button
                          onClick={(e) => handleMarkAsRead(msg.id, e)}
                          title="Tandai sudah dibaca"
                          className="p-1.5 rounded-xl hover:bg-[#8FA382]/20 hover:text-[#556B48] transition-colors"
                        >
                          <CheckCheck className="w-3.5 h-3.5" />
                        </button>
                      ) : null}
                      <button
                        onClick={(e) => handleDelete(msg.id, e)}
                        title="Hapus pesan"
                        className="p-1.5 rounded-xl hover:bg-[#D96B6B]/15 hover:text-[#C44A4A] transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Floating Action Button - Kirim Pesan */}
      <a
        href="/"
        className="fixed bottom-6 right-6 flex items-center justify-center w-14 h-14 rounded-full bg-[#C85A32] text-white shadow-lg hover:bg-[#B34E27] transition-all z-30"
        title="Kirim Pesan"
      >
        <Send className="w-7 h-7" />
      </a>

      {/* Detail Modal */}
      {selectedMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/30 backdrop-blur-xs animate-in fade-in duration-200">
          <div
            className="bg-[#FAF7F2] border border-[#EFE7DC] rounded-3xl w-full max-w-lg p-6 sm:p-8 shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Close Button */}
            <button
              onClick={() => setSelectedMessage(null)}
              className="absolute top-5 right-5 p-2 rounded-2xl bg-white/70 hover:bg-white text-[#7A7067] hover:text-[#342D26] border border-[#EBE3D5] transition-all"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Sender Detail Header */}
            <div className="flex items-center gap-3.5 mb-6 pr-8">
              <div
                className={`w-12 h-12 rounded-2xl ${
                  getAvatarColors(selectedMessage.sender_name).bg
                } ${
                  getAvatarColors(selectedMessage.sender_name).text
                } flex items-center justify-center font-bold text-base tracking-tight shrink-0`}
              >
                {selectedMessage.sender_name
                  .split(' ')
                  .map((n) => n[0])
                  .slice(0, 2)
                  .join('')
                  .toUpperCase()}
              </div>
              <div>
                <h3 className="font-bold text-base text-[#342D26] flex items-center gap-2">
                  {selectedMessage.sender_name}
                  {selectedMessage.is_read === 1 ? (
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#8FA382]/20 text-[#556B48]">
                      Dibaca
                    </span>
                  ) : (
                    <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-[#E89269]/20 text-[#C85A32]">
                      Baru
                    </span>
                  )}
                </h3>
                <div className="flex flex-wrap items-center gap-3 text-xs text-[#8C827A] mt-1">
                  {selectedMessage.sender_contact && (
                    <span className="flex items-center gap-1">
                      <AtSign className="w-3.5 h-3.5" />
                      {selectedMessage.sender_contact}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5" />
                    {formatTime(selectedMessage.created_at)}
                  </span>
                </div>
              </div>
            </div>

            {/* Content Body */}
            <div className="flex-1 overflow-y-auto mb-6 bg-white/80 border border-[#EFE7DC] rounded-2xl p-5">
              <h4 className="font-bold text-base text-[#2E2822] mb-3">
                {selectedMessage.subject}
              </h4>
              <p className="text-sm text-[#4E453D] leading-relaxed whitespace-pre-wrap">
                {selectedMessage.content}
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                onClick={() => handleDelete(selectedMessage.id)}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-[#E5DDD0] text-[#C44A4A] hover:bg-[#FBEAEA] text-xs font-medium transition-all"
              >
                <Trash2 className="w-4 h-4" />
                Hapus Pesan
              </button>

              <button
                onClick={() => setSelectedMessage(null)}
                className="px-5 py-2.5 rounded-2xl bg-[#C85A32] hover:bg-[#B34E27] text-white text-xs font-medium transition-all shadow-xs"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}