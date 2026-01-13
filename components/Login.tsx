
import React, { useState } from 'react';

interface LoginProps {
  onLogin: (username: string) => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (username.trim()) {
      onLogin(username.trim());
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-white p-8 text-black">
      {/* Official Branded Logo */}
      <div className="relative w-28 h-28 mb-12 transform rotate-45 border-4 border-black flex items-center justify-center bg-white shadow-2xl overflow-hidden group">
        <div className="transform -rotate-45 font-black text-3xl text-black tracking-tighter">
          ARKAN
        </div>
        <div className="absolute top-0 right-0 w-3 h-3 bg-arkan-gold"></div>
        <div className="absolute bottom-0 left-0 w-3 h-3 bg-arkan-gold"></div>
      </div>
      
      <h1 className="text-4xl font-black mb-1 text-black tracking-tighter">بوابة الفريق</h1>
      <p className="text-zinc-400 mb-12 font-bold uppercase tracking-widest text-[10px]">Arkan Official Platform</p>
      
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-6">
        <div className="space-y-1">
          <label className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mr-2">اسم المستخدم</label>
          <input
            type="text"
            className="w-full p-4 rounded-xl bg-zinc-50 border border-zinc-200 text-black placeholder-zinc-300 font-bold focus:ring-2 focus:ring-black outline-none transition-all"
            placeholder="ادخل الاسم الكامل..."
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </div>
        <button
          type="submit"
          className="w-full py-5 bg-black text-white font-black text-xl rounded-xl shadow-2xl shadow-black/10 hover:bg-zinc-800 active:scale-95 transition-all"
        >
          دخول النظام
        </button>
      </form>
      
      <div className="mt-20 flex flex-col items-center">
         <div className="w-1 h-12 bg-zinc-100 mb-4"></div>
         <p className="text-zinc-300 text-[10px] font-black uppercase tracking-[0.3em]">Official Arkan Connect v1.0</p>
      </div>
    </div>
  );
};

export default Login;
