
import React, { useState } from 'react';
import { ChatGroup, User } from '../types';

interface ChatListProps {
  groups: ChatGroup[];
  users: User[];
  onSelectChat: (id: string) => void;
  onCreateGroup: (name: string, members: string[]) => void;
}

const ChatList: React.FC<ChatListProps> = ({ groups, users, onSelectChat, onCreateGroup }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);

  const handleCreate = () => {
    if (newGroupName.trim()) {
      onCreateGroup(newGroupName, selectedUsers);
      setNewGroupName('');
      setSelectedUsers([]);
      setIsModalOpen(false);
    }
  };

  const toggleUser = (userId: string) => {
    setSelectedUsers(prev => 
      prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
    );
  };

  return (
    <div className="flex flex-col h-full bg-white">
      <div className="p-4 flex items-center justify-between border-b border-zinc-100 sticky top-0 bg-white z-10">
        <div className="flex items-center gap-3">
           <div className="w-8 h-8 bg-black text-[#C5911B] flex items-center justify-center rotate-45 rounded-sm">
             <span className="-rotate-45 font-black text-xs">A</span>
           </div>
           <h1 className="text-xl font-black text-black tracking-tight">أركان</h1>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="text-[#C5911B] hover:text-black p-1 transition-colors"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>

      <div className="overflow-y-auto flex-1">
        {groups.map((group) => (
          <div
            key={group.id}
            onClick={() => onSelectChat(group.id)}
            className="flex items-center p-4 hover:bg-zinc-50 cursor-pointer border-b border-zinc-50 transition-colors"
          >
            <div className={`w-14 h-14 rounded-full flex items-center justify-center text-white text-xl font-black shrink-0 ${group.isGroup ? 'bg-black text-[#C5911B]' : 'bg-[#C5911B]'}`}>
              {group.name.charAt(0)}
            </div>
            <div className="mr-4 flex-1">
              <div className="flex justify-between items-center mb-1">
                <h3 className="font-bold text-black text-[15px]">{group.name}</h3>
                <span className="text-[10px] font-bold text-zinc-400">الآن</span>
              </div>
              <p className="text-[13px] text-zinc-500 truncate font-medium">
                {group.lastMessage || 'لا توجد رسائل جديدة'}
              </p>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-[150]">
          <div className="bg-white rounded-2xl w-full max-w-md p-6 shadow-2xl animate-in fade-in zoom-in duration-200">
            <h2 className="text-xl font-black mb-6 text-black border-b border-zinc-100 pb-2">إنشاء مجموعة رسمية</h2>
            
            <label className="text-xs font-bold text-zinc-400 uppercase mb-2 block tracking-wider mr-1">اسم المجموعة</label>
            <input
              type="text"
              placeholder="مثال: الفريق الهندسي"
              className="w-full p-3 bg-zinc-50 border border-zinc-200 rounded-xl mb-6 focus:ring-2 focus:ring-[#C5911B] outline-none text-black font-bold"
              value={newGroupName}
              onChange={(e) => setNewGroupName(e.target.value)}
            />

            <label className="text-xs font-bold text-zinc-400 uppercase mb-2 block tracking-wider mr-1">اختيار الأعضاء</label>
            <div className="max-h-48 overflow-y-auto space-y-2 mb-8 pr-1">
              {users.map(u => (
                <div 
                  key={u.id} 
                  onClick={() => toggleUser(u.id)}
                  className={`flex items-center p-3 rounded-xl cursor-pointer transition-all border ${selectedUsers.includes(u.id) ? 'bg-zinc-100 border-black' : 'bg-white border-zinc-100'}`}
                >
                  <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-black ml-3 ${selectedUsers.includes(u.id) ? 'bg-black text-[#C5911B]' : 'bg-zinc-200 text-zinc-500'}`}>
                    {u.name.charAt(0)}
                  </div>
                  <span className="font-bold text-sm text-black">{u.name}</span>
                  {selectedUsers.includes(u.id) && <svg className="w-5 h-5 text-black mr-auto" fill="currentColor" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/></svg>}
                </div>
              ))}
            </div>

            <div className="flex gap-4">
              <button 
                onClick={handleCreate}
                className="flex-1 bg-black text-[#C5911B] py-3 rounded-xl font-bold shadow-lg hover:bg-zinc-900 transition-all"
              >
                تأكيد
              </button>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="flex-1 bg-zinc-100 text-zinc-500 py-3 rounded-xl font-bold hover:bg-zinc-200 transition-all"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ChatList;
