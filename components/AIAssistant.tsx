// components/AIAssistant.tsx
"use client";

import React, { useState, useRef, useEffect } from 'react';
import { Bot, User, Send, ExternalLink, MessageSquare } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import Link from 'next/link';
import { motion, AnimatePresence, Variants } from 'framer-motion';
import Image from 'next/image';

// Định nghĩa cấu trúc tin nhắn
interface Message {
  role: 'user' | 'assistant';
  content: string;
  type: 'text' | 'navigation' | 'navigation_blog' | 'navigation_view';
  url?: string;
  timestamp: number;
}

// Loại bỏ AIAssistantProps và avatarUrl prop

// Định nghĩa Variants cho cửa sổ chat (Chat Box)
const chatBoxVariants: Variants = {
  closed: {
    opacity: 0,
    y: 16,
    transition: {
      duration: 0.2
    }
  },
  open: {
    opacity: 1,
    y: 0,
    transition: {
      type: "spring" as const,
      stiffness: 200,
      damping: 25
    }
  },
};

// Component loading đơn giản (thay thế dot-flashing phức tạp)
const LoadingDots = () => (
  <div className="flex space-x-1 items-center h-4">
    <motion.div
      className="w-1.5 h-1.5 bg-blue-500 rounded-full"
      animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
      transition={{ duration: 0.8, repeat: Infinity, ease: "easeInOut" }}
    />
    <motion.div
      className="w-1.5 h-1.5 bg-blue-500 rounded-full"
      animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
      transition={{ duration: 0.8, repeat: Infinity, ease: "easeInOut", delay: 0.2 }}
    />
    <motion.div
      className="w-1.5 h-1.5 bg-blue-500 rounded-full"
      animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
      transition={{ duration: 0.8, repeat: Infinity, ease: "easeInOut", delay: 0.4 }}
    />
  </div>
);


export function AIAssistant() { // Đã loại bỏ prop avatarUrl
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [isFirstOpen, setIsFirstOpen] = useState(true);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }

  useEffect(scrollToBottom, [messages]);

  // Logic tin nhắn chào mừng (chỉ chạy lần đầu)
  useEffect(() => {
    if (isFirstOpen) {
      setMessages([{
        role: 'assistant',
        // SỬA: Thay đổi nội dung tin nhắn chào mừng
        content: "Chat ngay với trợ lí New Life Fellowship. Tôi có thể giúp bạn tìm kiếm khách sạn, phòng, hoặc trả lời các câu hỏi về kinh nghiệm du lịch/blog trên trang web này.",
        type: 'text',
        timestamp: Date.now()
      }]);
      // Tắt cờ isFirstOpen sau khi animation bounce kết thúc (4s)
      const timer = setTimeout(() => setIsFirstOpen(false), 4000);
      return () => clearTimeout(timer);
    }
  }, [isFirstOpen]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: input.trim(), type: 'text', timestamp: Date.now() };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      // Chuẩn bị lịch sử hội thoại cho API
      const history = [...messages, userMessage].map(msg => ({
        role: msg.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: msg.content }]
      }));

      const res = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: history }),
      });

      const data = await res.json();

      if (res.ok && data.type) {
        const assistantMessage: Message = {
          role: 'assistant',
          content: data.message || data.content,
          type: data.type,
          url: data.url,
          timestamp: Date.now()
        };
        setMessages((prev) => [...prev, assistantMessage]);
      } else {
        setMessages((prev) => [...prev, {
          role: 'assistant',
          content: "Xin lỗi, đã có lỗi xảy ra trong quá trình xử lý yêu cầu.",
          type: 'text',
          timestamp: Date.now()
        }]);
      }

    } catch (error) {
      console.error(error);
      setMessages((prev) => [...prev, {
        role: 'assistant',
        content: "Không thể kết nối với Assistant.",
        type: 'text',
        timestamp: Date.now()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const renderMessage = (msg: Message) => {
    const isUser = msg.role === 'user';
    const bgColor = isUser ? 'bg-blue-600 text-white' : 'bg-white text-gray-800 border border-gray-200';

    // SỬA: Sử dụng icon Bot cho Assistant và User cho người dùng
    const iconContent = isUser
      ? <User size={16} />
      : <Bot size={16} />;

    return (
      <motion.div
        key={msg.timestamp}
        className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
      >
        <div className={`flex items-start max-w-xs md:max-w-md ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
          <div className={`p-2 rounded-full ${isUser ? 'ml-3 bg-gray-100 text-gray-600' : 'mr-3 bg-blue-100 text-blue-600'} flex-shrink-0`}>
            {iconContent}
          </div>
          <div className={`p-3 rounded-xl shadow-sm ${bgColor} markdown-body`}>
            <ReactMarkdown>
              {msg.content}
            </ReactMarkdown>

            {(msg.type.startsWith('navigation')) && msg.url && (
              <Link
                href={msg.url}
                className="mt-3 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-700 hover:bg-blue-800 transition duration-150 shadow-md"
              >
                {/* Logic hiển thị nút bấm dựa trên loại navigation */}
                {msg.type === 'navigation_view'
                  ? 'Xem Chi tiết Khách sạn'
                  : msg.type === 'navigation'
                    ? 'Tìm Khách sạn Ngay'
                    : 'Xem Bài viết Blog'}
                <ExternalLink size={16} className="ml-2" />
              </Link>
            )}
          </div>
        </div>
      </motion.div>
    );
  };

  // Logic hiển thị tin nhắn gợi ý ban đầu
  const showInitialPrompt = !isOpen && messages.length > 0 && isFirstOpen; // Chỉ hiển thị khi chưa mở và là lần đầu

  return (
    <div className="fixed bottom-0 right-0 m-6 z-[100] w-full max-w-sm">

      {/* Tin nhắn gợi ý ban đầu */}
      <AnimatePresence>
        {showInitialPrompt && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            transition={{ duration: 0.2 }}
            className="absolute right-5 bottom-full mb-10 p-2 bg-white rounded-lg shadow-xl text-sm text-gray-700 max-w-[200px] text-center pointer-events-none opacity-90"
          >
            Chat ngay với trợ lí Newlife Fellowship
          </motion.div>
        )}
      </AnimatePresence>

      {/* Nút bật/tắt chat (Chỉ hiển thị khi KHÔNG mở cửa sổ chat) */}
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            onClick={() => {
              setIsOpen(true);
            }}
            // Đã điều chỉnh padding và kích thước để chứa hình ảnh
            className="bg-blue-500 text-white p-2 rounded-full shadow-lg hover:bg-blue-700 transition duration-300 absolute right-0 bottom-0 z-50 transform hover:scale-105 w-14 h-14 overflow-hidden flex items-center justify-center"
            initial={{ scale: 0 }}
            // Hiệu ứng bounce
            animate={isFirstOpen ? { scale: [1, 1.1, 1, 1], y: [0, -10, 0, -10, 0, -10, 0, 0] } : { scale: 1, y: 0 }}
            transition={isFirstOpen ? {
              scale: { duration: 0.5, type: 'tween' as const, times: [0, 0.5, 1] },
              y: {
                duration: 0.2,
                repeat: 3,
                repeatType: 'mirror' as const,
                ease: "easeInOut"
              },
            } : { duration: 0.2 }}
            exit={{ scale: 0, opacity: 0 }}
          >
            {/* THAY THẾ ICON MESSAGE SQUARE BẰNG NEXT.JS IMAGE */}
            <Image
              src="/assets/robot.png"
              alt="Chat Button Avatar"
              width={40} 
              height={40} 
              className="rounded-full object-cover"
            />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Khung chat */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            className="bg-white rounded-lg shadow-2xl flex flex-col h-[600px] overflow-hidden absolute bottom-full right-0 mb-4 w-full"
            variants={chatBoxVariants}
            initial="closed"
            animate="open"
            exit="closed"
          >

            {/* Header */}
            <div className="p-4 bg-blue-600 text-white flex items-center justify-between shadow-md">
              <div className="flex items-center">
                <MessageSquare size={20} className="mr-3" />
                <h3 className="font-bold">Trợ Lý Ảo New Life Fellowship</h3>
              </div>
              <button onClick={() => setIsOpen(false)} className="text-white opacity-70 hover:opacity-100">
                &times;
              </button>
            </div>

            {/* Messages Body */}
            <div className="flex-1 p-4 overflow-y-auto bg-gray-50">
              {messages.map(renderMessage)}
              <div ref={messagesEndRef} />
              {isLoading && (
                <div className="flex justify-start mb-4">
                  <div className="flex items-start max-w-xs md:max-w-md">
                    <div className="p-2 rounded-full mr-3 flex-shrink-0 bg-blue-100 text-blue-600">
                      <Bot size={16} />
                    </div>
                    <div className="p-3 rounded-xl shadow-sm bg-white text-gray-800 border border-gray-200">
                      <LoadingDots />
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Input Form */}
            <form onSubmit={handleSend} className="p-4 border-t border-gray-200 bg-white">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Tìm khách sạn, phòng, hoặc thông tin..."
                  className="flex-1 p-3 border border-gray-300 rounded-lg focus:ring-blue-500 focus:border-blue-500 outline-none"
                  disabled={isLoading}
                />
                <button
                  type="submit"
                  className="bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 transition duration-150 disabled:bg-blue-400 flex items-center justify-center"
                  disabled={isLoading}
                >
                  <Send size={20} />
                </button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}