
import React, { useState, useRef, useEffect } from 'react';
import { Message, ChatGroup, User } from '../types';

interface ChatInterfaceProps {
  group: ChatGroup;
  onBack: () => void;
  currentUser: User;
  onSendMessage: (groupId: string, message: Message) => void;
  messages: Message[];
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ group, onBack, currentUser, onSendMessage, messages }) => {
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = () => {
    if (!inputText.trim()) return;
    const newMessage: Message = {
      id: Date.now().toString(),
      senderId: currentUser.id,
      senderName: currentUser.name,
      text: inputText,
      timestamp: new Date(),
      type: 'text'
    };
    onSendMessage(group.id, newMessage);
    setInputText('');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'video') => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => {
        const newMessage: Message = {
          id: Date.now().toString(),
          senderId: currentUser.id,
          senderName: currentUser.name,
          text: '',
          timestamp: new Date(),
          type: type,
          mediaUrl: reader.result as string
        };
        onSendMessage(group.id, newMessage);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 whatsapp-bg z-[120] flex flex-col">
      {/* Header */}
      <div className="p-3 bg-white border-b border-zinc-200 flex items-center gap-3 shadow-sm z-10">
        <button onClick={onBack} className="p-1 text-black hover:bg-zinc-100 rounded-full">
          <svg className="w-6 h-6 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" /></svg>
        </button>
        <div className="w-10 h-10 bg-black text-[#C5911B] rounded-full flex items-center justify-center font-black text-lg">
          {group.name.charAt(0)}
        </div>
        <div className="flex-1">
          <h2 className="font-bold text-black text-sm">{group.name}</h2>
          <span className="text-[10px] text-green-600 font-bold block">متصل الآن</span>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-2">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.senderId === currentUser.id ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[85%] p-2 px-3 rounded-lg shadow-sm relative ${msg.senderId === currentUser.id ? 'bg-[#DCF8C6] text-black' : 'bg-white text-black'}`}>
              <div className="flex flex-col">
                {msg.senderId !== currentUser.id && (
                  <span className="text-[10px] font-black text-[#C5911B] mb-1">{msg.senderName}</span>
                )}
                {msg.type === 'text' && <p className="text-[13px] leading-tight text-black whitespace-pre-wrap">{msg.text}</p>}
                {msg.type === 'image' && <img src={msg.mediaUrl} alt="media" className="rounded-md max-h-60 w-full object-cover mt-1" />}
                {msg.type === 'video' && <video src={msg.mediaUrl} controls className="rounded-md max-h-60 w-full mt-1" />}
                <div className="flex items-center justify-end gap-1 mt-1">
                  <span className="text-[9px] text-zinc-500">
                    {msg.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                  {msg.senderId === currentUser.id && (
                    <svg className="w-3 h-3 text-blue-500" fill="currentColor" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" /></svg>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-3 bg-[#F0F0F0] flex items-center gap-2 sticky bottom-0 z-10">
        <label className="p-2 text-zinc-600 cursor-pointer hover:bg-zinc-200 rounded-full">
          <input type="file" className="hidden" accept="image/*,video/*" onChange={(e) => handleFileUpload(e, e.target.files?.[0]?.type.includes('video') ? 'video' : 'image')} />
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" /></svg>
        </label>
        
        <div className="flex-1 bg-white rounded-full border border-zinc-200 shadow-sm flex items-center px-4 py-2">
          <textarea
            rows={1}
            placeholder="اكتب رسالة..."
            className="flex-1 bg-transparent border-none outline-none text-sm text-black resize-none max-h-32 placeholder-zinc-400"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), handleSendMessage())}
          />
        </div>
        
        <button 
          onClick={handleSendMessage}
          className="w-10 h-10 bg-black text-[#C5911B] rounded-full flex items-center justify-center shadow-md active:scale-90 transition-all shrink-0"
        >
          <svg className="w-5 h-5 rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
        </button>
      </div>
    </div>
  );
};

export default ChatInterface;
