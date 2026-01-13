
import React, { useState, useEffect } from 'react';
import { TabType, ChatGroup, User, Task, Message } from './types';
import ChatList from './components/ChatList';
import TaskView from './components/TaskView';
import ChatInterface from './components/ChatInterface';
import Login from './components/Login';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<TabType>('chats');
  const [selectedChatId, setSelectedChatId] = useState<string | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [notifications, setNotifications] = useState<string[]>([]);
  const [messagesStore, setMessagesStore] = useState<Record<string, Message[]>>({});
  const [users, setUsers] = useState<User[]>([]);
  const [groups, setGroups] = useState<ChatGroup[]>([
    { 
      id: 'main-arkan', 
      name: 'مجموعة أركان الرسمية', 
      memberIds: [], 
      lastActive: new Date(), 
      isGroup: true, 
      lastMessage: 'أهلاً بكم في المنصة الرسمية لفريق أركان', 
      createdBy: 'system' 
    }
  ]);

  const handleLogin = (username: string) => {
    const newUser: User = {
      id: 'u-' + Date.now(),
      name: username,
      avatar: '',
      status: 'online'
    };
    setCurrentUser(newUser);
    setUsers(prev => {
        if (!prev.find(u => u.name === username)) {
            return [...prev, newUser];
        }
        return prev;
    });
  };

  const handleCreateGroup = (name: string, members: string[]) => {
    if (!currentUser) return;
    const newGroup: ChatGroup = {
      id: 'g' + Date.now(),
      name,
      memberIds: members,
      lastActive: new Date(),
      isGroup: true,
      createdBy: currentUser.id
    };
    setGroups(prev => [newGroup, ...prev]);
    addNotification(`تم إنشاء مجموعة جديدة: ${name}`);
  };

  const handleSendMessage = (groupId: string, msg: Message) => {
    setMessagesStore(prev => ({
      ...prev,
      [groupId]: [...(prev[groupId] || []), msg]
    }));
    
    setGroups(prev => prev.map(g => 
      g.id === groupId ? { ...g, lastMessage: msg.text || 'مرفق وسائط', lastActive: new Date() } : g
    ));
  };

  const handleAddTask = (taskData: Omit<Task, 'id'>) => {
    if (!currentUser) return;
    const newTask: Task = {
      ...taskData,
      id: 't' + Date.now(),
      createdBy: currentUser.id
    };
    setTasks([newTask, ...tasks]);
    addNotification(`تم إضافة مهمة جديدة: ${newTask.title}`);
  };

  const handleUpdateProgress = (id: string, progress: number) => {
    setTasks(prev => prev.map(t => 
      t.id === id ? { ...t, progress, status: progress === 100 ? 'completed' : 'pending' } : t
    ));
  };

  const addNotification = (msg: string) => {
    setNotifications(prev => [msg, ...prev]);
    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n !== msg));
    }, 4000);
  };

  if (!currentUser) {
    return <Login onLogin={handleLogin} />;
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'chats':
        return (
          <ChatList 
            groups={groups} 
            users={users.filter(u => u.id !== currentUser.id)} 
            onSelectChat={setSelectedChatId} 
            onCreateGroup={handleCreateGroup} 
          />
        );
      case 'tasks':
        return (
          <TaskView 
            tasks={tasks} 
            users={users}
            onAddTask={handleAddTask} 
            onDeleteTask={(id) => setTasks(prev => prev.filter(t => t.id !== id))} 
            onToggleStatus={(id) => setTasks(prev => prev.map(t => t.id === id ? { 
              ...t, 
              status: t.status === 'completed' ? 'pending' : 'completed',
              progress: t.status === 'completed' ? 0 : 100
            } : t))}
            onUpdateProgress={handleUpdateProgress}
          />
        );
      case 'team':
        return (
          <div className="p-6 bg-white h-full overflow-y-auto">
            <h1 className="text-2xl font-black mb-8 text-black border-b-2 border-[#C5911B] pb-2 inline-block">أعضاء الفريق</h1>
            <div className="space-y-4">
              <div className="p-4 bg-zinc-50 border border-zinc-100 flex items-center rounded-xl">
                <div className="w-12 h-12 bg-black text-[#C5911B] flex items-center justify-center font-black text-lg ml-4 rounded-full">
                  أنت
                </div>
                <div>
                  <h3 className="font-bold text-black">{currentUser.name}</h3>
                  <span className="text-[10px] text-green-600 font-bold">متصل الآن</span>
                </div>
              </div>
              {users.filter(u => u.id !== currentUser.id).map(user => (
                <div key={user.id} className="p-4 border border-zinc-100 flex items-center rounded-xl">
                  <div className="w-12 h-12 bg-zinc-200 text-zinc-500 flex items-center justify-center font-black text-lg ml-4 rounded-full">
                    {user.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-black">{user.name}</h3>
                    <span className="text-[10px] text-zinc-400 font-bold">عضو الفريق</span>
                  </div>
                </div>
              ))}
              {users.length <= 1 && (
                <p className="text-center text-zinc-400 py-10 text-sm">لا يوجد أعضاء آخرون مسجلين حالياً</p>
              )}
            </div>
          </div>
        );
      case 'notifications':
        return (
          <div className="p-6 bg-white h-full overflow-y-auto">
            <h1 className="text-2xl font-black mb-8 text-black border-b-2 border-[#C5911B] pb-2 inline-block">الإشعارات</h1>
            <div className="space-y-3">
              {notifications.length === 0 && (
                <div className="text-center py-40 opacity-30">
                   <p className="font-bold text-black italic">لا توجد إشعارات جديدة</p>
                </div>
              )}
              {notifications.map((notif, i) => (
                <div key={i} className="p-4 bg-zinc-50 border-r-4 border-[#C5911B] shadow-sm animate-in fade-in rounded-lg">
                  <p className="text-black font-bold text-sm">{notif}</p>
                </div>
              ))}
            </div>
          </div>
        );
      default:
        return null;
    }
  };

  const selectedGroup = groups.find(g => g.id === selectedChatId);

  return (
    <div className="max-w-md mx-auto h-screen flex flex-col relative bg-white border-x border-zinc-200 shadow-2xl overflow-hidden font-cairo">
      
      <main className="flex-1 overflow-hidden relative">
        {renderContent()}
      </main>

      <nav className="h-20 bg-white border-t border-zinc-100 flex justify-around items-center px-4 sticky bottom-0 z-[100] shadow-sm">
        <NavItem 
          active={activeTab === 'chats'} 
          label="الدردشات" 
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>}
          onClick={() => {setActiveTab('chats'); setSelectedChatId(null);}} 
        />
        <NavItem 
          active={activeTab === 'tasks'} 
          label="المهام" 
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>}
          onClick={() => {setActiveTab('tasks'); setSelectedChatId(null);}} 
        />
        <NavItem 
          active={activeTab === 'team'} 
          label="الفريق" 
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>}
          onClick={() => {setActiveTab('team'); setSelectedChatId(null);}} 
        />
        <NavItem 
          active={activeTab === 'notifications'} 
          label="التنبيهات" 
          icon={<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>}
          onClick={() => {setActiveTab('notifications'); setSelectedChatId(null);}} 
        />
      </nav>

      {selectedChatId && selectedGroup && currentUser && (
        <ChatInterface 
          group={selectedGroup} 
          currentUser={currentUser}
          onBack={() => setSelectedChatId(null)} 
          onSendMessage={handleSendMessage}
          messages={messagesStore[selectedChatId] || []}
        />
      )}
    </div>
  );
};

const NavItem: React.FC<{ active: boolean; label: string; icon: React.ReactNode; onClick: () => void }> = ({ active, label, icon, onClick }) => (
  <button 
    onClick={onClick}
    className={`flex flex-col items-center gap-1 transition-all ${active ? 'text-black' : 'text-zinc-300'}`}
  >
    <div className={`p-2 rounded-xl transition-all ${active ? 'bg-zinc-100' : ''}`}>
      {icon}
    </div>
    <span className={`text-[9px] font-bold ${active ? 'opacity-100' : 'opacity-70'}`}>{label}</span>
  </button>
);

export default App;
