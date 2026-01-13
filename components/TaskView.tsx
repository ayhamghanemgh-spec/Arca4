
import React, { useState } from 'react';
import { Task, User } from '../types';
import { parseSmartTask } from '../services/geminiService';

interface TaskViewProps {
  tasks: Task[];
  users: User[];
  onAddTask: (task: Omit<Task, 'id'>) => void;
  onDeleteTask: (id: string) => void;
  onToggleStatus: (id: string) => void;
  onUpdateProgress: (id: string, progress: number) => void;
}

const TaskView: React.FC<TaskViewProps> = ({ tasks, users, onAddTask, onDeleteTask, onToggleStatus, onUpdateProgress }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'todo' | 'done'>('all');
  const [smartInput, setSmartInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    dueDate: '',
    dueTime: '',
    assignedToIds: [] as string[],
    progress: 0
  });

  const handleSmartAdd = async () => {
    if (!smartInput) return;
    setLoading(true);
    const parsed = await parseSmartTask(smartInput);
    if (parsed) {
      setNewTask(prev => ({
        ...prev,
        title: parsed.title || '',
        description: parsed.description || '',
        dueDate: parsed.dueDate || '',
        dueTime: parsed.dueTime || '',
      }));
      setSmartInput('');
    }
    setLoading(false);
  };

  const toggleUserSelection = (userId: string) => {
    setNewTask(prev => ({
      ...prev,
      assignedToIds: prev.assignedToIds.includes(userId)
        ? prev.assignedToIds.filter(id => id !== userId)
        : [...prev.assignedToIds, userId]
    }));
  };

  const handleManualAdd = () => {
    if (newTask.title && newTask.dueDate) {
      onAddTask({ ...newTask, status: 'pending', createdBy: 'me' });
      setNewTask({ title: '', description: '', dueDate: '', dueTime: '', assignedToIds: [], progress: 0 });
      setIsModalOpen(false);
    }
  };

  const filteredTasks = tasks.filter(t => {
    if (filter === 'all') return true;
    if (filter === 'todo') return t.status === 'pending';
    if (filter === 'done') return t.status === 'completed';
    return true;
  });

  return (
    <div className="flex flex-col h-full bg-[#f8f9fa]">
      <div className="p-6 bg-white border-b border-zinc-100 sticky top-0 z-10">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-3">
             <div className="w-8 h-8 bg-black text-arkan-gold flex items-center justify-center rotate-45">
               <span className="-rotate-45 font-black text-xs">A</span>
             </div>
             <h1 className="text-xl font-black text-black">إدارة المهام</h1>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="px-4 py-2 bg-black text-white rounded-lg font-bold text-sm shadow-md active:scale-95 transition-all"
          >
            + مهمة جديدة
          </button>
        </div>

        {/* Filters Area */}
        <div className="flex gap-2 p-1 bg-zinc-100 rounded-lg mb-4">
          {(['all', 'todo', 'done'] as const).map(f => (
            <button 
              key={f}
              onClick={() => setFilter(f)}
              className={`flex-1 py-1.5 text-xs font-bold rounded-md transition-all ${filter === f ? 'bg-white text-black shadow-sm' : 'text-zinc-400'}`}
            >
              {f === 'all' ? 'الكل' : f === 'todo' ? 'قيد العمل' : 'المنتهية'}
            </button>
          ))}
        </div>

        <div className="relative">
          <input
            type="text"
            placeholder="أضف مهمة بذكاء..."
            className="w-full p-3 pr-4 border border-zinc-200 rounded-lg bg-zinc-50 focus:ring-2 focus:ring-arkan-gold outline-none transition-all text-sm text-black"
            value={smartInput}
            onChange={(e) => setSmartInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSmartAdd()}
          />
          <button 
            onClick={handleSmartAdd}
            disabled={loading}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-arkan-gold font-bold text-xs"
          >
            {loading ? '...' : 'توليد'}
          </button>
        </div>
      </div>

      <div className="p-4 space-y-4 pb-24 overflow-y-auto">
        {filteredTasks.length === 0 && (
          <div className="text-center py-32 opacity-30">
            <p className="font-bold text-black italic">لا توجد مهام حالياً</p>
          </div>
        )}
        {filteredTasks.map(task => (
          <div key={task.id} className="bg-white p-5 rounded-xl shadow-sm border-r-4 border-black group transition-all">
            <div className="flex justify-between items-start mb-3">
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => onToggleStatus(task.id)}
                    className={`w-5 h-5 rounded-md border-2 transition-all ${task.status === 'completed' ? 'bg-black border-black' : 'border-zinc-200'}`}
                  >
                    {task.status === 'completed' && <svg className="w-full h-full text-white" fill="currentColor" viewBox="0 0 20 20"><path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"/></svg>}
                  </button>
                  <h3 className={`font-bold text-black ${task.status === 'completed' ? 'line-through text-zinc-300' : ''}`}>
                    {task.title}
                  </h3>
                </div>
                {task.description && <p className="text-xs text-zinc-500 mt-2 mr-8 leading-relaxed">{task.description}</p>}
              </div>
              <button onClick={() => onDeleteTask(task.id)} className="text-zinc-300 hover:text-red-500 transition-colors">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
              </button>
            </div>

            {/* Progress Slider Bar */}
            <div className="mr-8 mb-4">
              <div className="flex justify-between text-[10px] font-bold text-zinc-400 mb-1 uppercase tracking-tight">
                <span>الإنجاز</span>
                <span className="text-black">{task.progress}%</span>
              </div>
              <div className="h-1.5 w-full bg-zinc-100 rounded-full overflow-hidden mb-2">
                <div 
                  className="h-full bg-black transition-all duration-500" 
                  style={{ width: `${task.progress}%` }}
                />
              </div>
              <input 
                type="range" 
                min="0" max="100" 
                value={task.progress} 
                onChange={(e) => onUpdateProgress(task.id, parseInt(e.target.value))}
                className="w-full h-1 bg-transparent appearance-none cursor-pointer accent-black opacity-40 group-hover:opacity-100 transition-opacity"
              />
            </div>
            
            <div className="flex items-center gap-3 mr-8 text-[10px] font-bold text-zinc-400">
               <div className="flex -space-x-1.5 rtl:space-x-reverse">
                {task.assignedToIds.map(uid => (
                  <div key={uid} className="w-5 h-5 rounded-full bg-zinc-800 border-2 border-white flex items-center justify-center text-[7px] text-white">
                    {users.find(u => u.id === uid)?.name.charAt(0) || '?'}
                  </div>
                ))}
              </div>
              <span className="flex items-center gap-1">📅 {task.dueDate}</span>
              <span className="flex items-center gap-1">⏰ {task.dueTime || '--:--'}</span>
            </div>
          </div>
        ))}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 z-[200]">
          <div className="bg-white w-full max-w-md p-6 rounded-2xl shadow-2xl">
            <h2 className="text-xl font-black mb-6 text-black border-b border-zinc-100 pb-2">تفاصيل المهمة</h2>
            
            <div className="space-y-4">
              <div>
                <label className="text-[10px] font-bold text-zinc-400 uppercase mb-1 block">عنوان المهمة</label>
                <input
                  type="text"
                  placeholder="موضوع المهمة..."
                  className="w-full p-3 bg-zinc-50 border border-zinc-100 rounded-lg outline-none font-bold text-black"
                  value={newTask.title}
                  onChange={(e) => setNewTask({...newTask, title: e.target.value})}
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-zinc-400 uppercase mb-1 block">الشرح والمطلوب</label>
                <textarea
                  placeholder="وصف تفصيلي..."
                  className="w-full p-3 bg-zinc-50 border border-zinc-100 rounded-lg h-24 outline-none resize-none font-medium text-sm text-black"
                  value={newTask.description}
                  onChange={(e) => setNewTask({...newTask, description: e.target.value})}
                ></textarea>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <input
                  type="date"
                  className="w-full p-3 bg-zinc-50 border border-zinc-100 rounded-lg outline-none font-bold text-xs"
                  value={newTask.dueDate}
                  onChange={(e) => setNewTask({...newTask, dueDate: e.target.value})}
                />
                <input
                  type="time"
                  className="w-full p-3 bg-zinc-50 border border-zinc-100 rounded-lg outline-none font-bold text-xs"
                  value={newTask.dueTime}
                  onChange={(e) => setNewTask({...newTask, dueTime: e.target.value})}
                />
              </div>

              <div>
                <label className="text-[10px] font-bold text-zinc-400 uppercase mb-2 block">إسناد إلى</label>
                <div className="flex flex-wrap gap-2">
                  {users.map(u => (
                    <button
                      key={u.id}
                      onClick={() => toggleUserSelection(u.id)}
                      className={`px-3 py-1.5 text-[10px] font-bold border rounded-md transition-all ${newTask.assignedToIds.includes(u.id) ? 'bg-black text-white border-black' : 'bg-white border-zinc-200 text-zinc-400'}`}
                    >
                      {u.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-4 mt-8">
              <button 
                onClick={handleManualAdd}
                className="flex-1 bg-black text-white py-4 rounded-xl font-bold shadow-lg shadow-black/20 hover:bg-zinc-800 transition-all"
              >
                حفظ المهمة
              </button>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="flex-1 bg-zinc-100 text-zinc-500 py-4 rounded-xl font-bold hover:bg-zinc-200 transition-all"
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

export default TaskView;
