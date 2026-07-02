import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  MessageSquare, 
  X, 
  Send, 
  Bot, 
  User, 
  Loader2, 
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  Image as ImageIcon,
  Mic,
  Paperclip,
  Trash2,
  StopCircle
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import type { Transaction } from '@/src/types';

interface Attachment {
  mimeType: string;
  data: string; // base64
  previewUrl?: string;
  type: 'image' | 'audio';
}

interface Message {
  role: 'user' | 'assistant';
  content: string;
  error?: boolean;
  success?: boolean;
  attachments?: Attachment[];
}

interface AssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onRegisterExpense: (expense: Omit<Transaction, 'id' | 'date'>) => void;
  userName: string;
  balance: number;
}

export default function AssistantDrawer({ isOpen, onClose, onRegisterExpense, userName, balance }: AssistantDrawerProps) {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: `¡Hola, ${userName}! Soy tu asistente financiero. Puedo ayudarte a registrar gastos rápidamente. Solo dime algo como "Gasté 50.000 en pizza hoy", sube un ticket o envíame una nota de voz.` }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attachments, setAttachments] = useState<Attachment[]>([]);
  const [isRecording, setIsRecording] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const fileToBase64 = (file: Blob): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64String = (reader.result as string).split(',')[1];
        resolve(base64String);
      };
      reader.onerror = error => reject(error);
    });
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      if (file.size > 10 * 1024 * 1024) {
        setError('El archivo es demasiado grande (máx 10MB)');
        continue;
      }

      try {
        const base64 = await fileToBase64(file);
        const type = file.type.startsWith('image/') ? 'image' : 'audio';
        
        setAttachments(prev => [...prev, {
          mimeType: file.type,
          data: base64,
          previewUrl: type === 'image' ? URL.createObjectURL(file) : undefined,
          type: type as 'image' | 'audio'
        }]);
      } catch (err) {
        console.error('Error reading file:', err);
      }
    }
    // Reset input
    e.target.value = '';
  };

  const toggleRecording = async () => {
    if (isRecording) {
      mediaRecorderRef.current?.stop();
      setIsRecording(false);
    } else {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;
        audioChunksRef.current = [];

        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            audioChunksRef.current.push(event.data);
          }
        };

        mediaRecorder.onstop = async () => {
          const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
          const base64 = await fileToBase64(audioBlob);
          
          setAttachments(prev => [...prev, {
            mimeType: 'audio/webm',
            data: base64,
            type: 'audio'
          }]);
          
          // Stop all tracks to release the microphone
          stream.getTracks().forEach(track => track.stop());
        };

        mediaRecorder.start();
        setIsRecording(true);
      } catch (err) {
        console.error('Error accessing microphone:', err);
        setError('No se pudo acceder al micrófono.');
      }
    }
  };

  const handleSend = async () => {
    if ((!input.trim() && attachments.length === 0) || isLoading) return;

    const userMessage: Message = { 
      role: 'user', 
      content: input,
      attachments: attachments.length > 0 ? [...attachments] : undefined
    };
    
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setAttachments([]);
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          messages: [...messages, userMessage].map(m => ({ 
            role: m.role, 
            content: m.content,
            attachments: m.attachments?.map(a => ({ mimeType: a.mimeType, data: a.data }))
          })),
          context: { userName, balance }
        }),
      });

      const text = await response.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch (e) {
        throw { 
          status: response.status, 
          message: 'Error al procesar la respuesta del servidor.',
          technical: text.substring(0, 500)
        };
      }

      if (!response.ok) {
        throw { 
          status: response.status, 
          message: data.error || 'Error al comunicarse con el asistente.',
          technical: data.technical
        };
      }

      const assistantMessage: Message = { role: 'assistant', content: data.content };
      
      if (data.functionCalls) {
        for (const call of data.functionCalls) {
          if (call.name === 'registerExpense') {
            const { amount, description, category, type } = call.args;
            onRegisterExpense({
              amount,
              description,
              category,
              icon: 'CircleDollarSign', // Default icon for AI registered expenses
              type: type || 'expense'
            });
            assistantMessage.success = true;
          }
        }
      }

      setMessages(prev => [...prev, assistantMessage]);
    } catch (err: any) {
      console.error('Assistant error:', err);
      setError(err.message);
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: err.message, 
        error: true 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 lg:hidden"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-[#020617] border-l border-white/10 z-[60] shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="p-6 border-b border-white/10 flex items-center justify-between bg-white/[0.02]">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-teal/10 border border-brand-teal/20 flex items-center justify-center neon-glow">
                  <Bot className="w-5 h-5 text-brand-teal" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-white leading-tight">Asistente Inteligente</h3>
                  <p className="text-[10px] text-brand-teal font-bold uppercase tracking-widest">Powered by Gemini</p>
                </div>
              </div>
              <button 
                onClick={onClose}
                className="p-2 rounded-lg hover:bg-white/5 text-slate-400 hover:text-white transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin scrollbar-thumb-white/10">
              {messages.map((msg, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={cn(
                    "flex gap-4",
                    msg.role === 'user' ? "flex-row-reverse" : "flex-row"
                  )}
                >
                  <div className={cn(
                    "w-8 h-8 rounded-lg flex items-center justify-center shrink-0",
                    msg.role === 'user' ? "bg-brand-purple/20 text-brand-purple" : "bg-brand-teal/20 text-brand-teal"
                  )}>
                    {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>
                  <div className={cn(
                    "p-4 rounded-2xl text-sm leading-relaxed max-w-[85%]",
                    msg.role === 'user' 
                      ? "bg-brand-purple text-white rounded-tr-none" 
                      : msg.error 
                        ? "bg-red-500/10 border border-red-500/20 text-red-400 rounded-tl-none"
                        : "bg-white/5 border border-white/10 text-slate-200 rounded-tl-none"
                  )}>
                    {msg.attachments && msg.attachments.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-3">
                        {msg.attachments.map((att, i) => (
                          <div key={i} className="relative group">
                            {att.type === 'image' ? (
                              <img src={att.previewUrl} alt="attachment" className="w-20 h-20 object-cover rounded-lg border border-white/10" />
                            ) : (
                              <div className="w-20 h-20 bg-white/10 rounded-lg flex items-center justify-center border border-white/10">
                                <Mic className="w-6 h-6 text-brand-teal" />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                    {msg.content}
                    {msg.success && (
                      <div className="mt-3 flex items-center gap-2 text-xs font-bold text-green-400 bg-green-400/10 p-2 rounded-lg border border-green-400/20">
                        <CheckCircle2 className="w-3 h-3" />
                        Transacción registrada con éxito
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
              {isLoading && (
                <div className="flex gap-4">
                  <div className="w-8 h-8 rounded-lg bg-brand-teal/20 text-brand-teal flex items-center justify-center">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="bg-white/5 border border-white/10 p-4 rounded-2xl rounded-tl-none flex gap-1">
                    <motion.span
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1.5, repeat: Infinity, delay: 0 }}
                      className="w-1.5 h-1.5 bg-brand-teal rounded-full"
                    />
                    <motion.span
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1.5, repeat: Infinity, delay: 0.2 }}
                      className="w-1.5 h-1.5 bg-brand-teal rounded-full"
                    />
                    <motion.span
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1.5, repeat: Infinity, delay: 0.4 }}
                      className="w-1.5 h-1.5 bg-brand-teal rounded-full"
                    />
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-6 bg-white/[0.02] border-t border-white/10">
              {/* Attachments Preview */}
              {attachments.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {attachments.map((att, i) => (
                    <div key={i} className="relative group">
                      {att.type === 'image' ? (
                        <img src={att.previewUrl} alt="preview" className="w-16 h-16 object-cover rounded-lg border border-white/20" />
                      ) : (
                        <div className="w-16 h-16 bg-white/10 rounded-lg flex items-center justify-center border border-white/20">
                          <Mic className="w-5 h-5 text-brand-teal" />
                        </div>
                      )}
                      <button 
                        onClick={() => setAttachments(prev => prev.filter((_, idx) => idx !== i))}
                        className="absolute -top-1 -right-1 bg-red-500 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="relative">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && !e.shiftKey) {
                      e.preventDefault();
                      handleSend();
                    }
                  }}
                  placeholder="Describe tu gasto o sube un ticket..."
                  className="w-full bg-[#0f172a] border border-white/10 rounded-2xl p-4 pr-12 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-brand-teal/50 transition-all resize-none min-h-[100px]"
                />
                
                <div className="absolute right-3 bottom-3 flex items-center gap-2">
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    className="hidden" 
                    accept="image/*,audio/*" 
                    multiple
                    onChange={handleFileUpload} 
                  />
                  
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="p-2 rounded-xl bg-white/5 text-slate-400 hover:text-white transition-all"
                    title="Subir imagen o audio"
                  >
                    <Paperclip className="w-4 h-4" />
                  </button>

                  <button
                    onClick={toggleRecording}
                    className={cn(
                      "p-2 rounded-xl transition-all",
                      isRecording 
                        ? "bg-red-500 text-white animate-pulse" 
                        : "bg-white/5 text-slate-400 hover:text-white"
                    )}
                    title={isRecording ? "Detener grabación" : "Grabar nota de voz"}
                  >
                    {isRecording ? <StopCircle className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                  </button>

                  <button
                    onClick={handleSend}
                    disabled={(!input.trim() && attachments.length === 0) || isLoading}
                    className={cn(
                      "p-2 rounded-xl transition-all",
                      (input.trim() || attachments.length > 0) && !isLoading 
                        ? "bg-brand-teal text-black shadow-lg shadow-brand-teal/20 hover:scale-105" 
                        : "bg-white/5 text-slate-600 cursor-not-allowed"
                    )}
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <p className="mt-3 text-[10px] text-center text-slate-500 font-medium">
                Ej: "Almuerzo de hoy 25.000 pesos" • Nota de voz • Imagen de recibo
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
