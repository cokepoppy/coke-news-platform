import React from 'react';
import { Calendar as CalendarIcon, Clock, Plus, MoreHorizontal } from 'lucide-react';

export function Calendar() {
  const days = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'];
  const dates = Array.from({ length: 14 }, (_, i) => i + 1); // Mock 2 weeks

  const scheduledPosts = [
    { date: 2, time: '10:00', title: 'AI 绘画工具横评', platform: '微信' },
    { date: 4, time: '14:30', title: '大模型算力分析', platform: '博客' },
    { date: 5, time: '09:00', title: '本周 AI 资讯汇总', platform: '全平台' },
    { date: 9, time: '11:00', title: 'Sora 最新进展', platform: 'X' },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      <header className="mb-8 flex items-end justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">内容日历</h2>
          <p className="text-gray-500 mt-1">统筹规划发稿节奏，支持定时发布与多平台排期。</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors">
          <Plus size={18} />
          新建排期
        </button>
      </header>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="grid grid-cols-7 border-b border-gray-200 bg-gray-50">
          {days.map(day => (
            <div key={day} className="py-3 text-center text-sm font-medium text-gray-500 border-r border-gray-200 last:border-0">
              {day}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-7 grid-rows-2">
          {dates.map(date => {
            const posts = scheduledPosts.filter(p => p.date === date);
            const isToday = date === 3; // Mock today
            
            return (
              <div key={date} className={`min-h-[120px] p-2 border-r border-b border-gray-100 last:border-r-0 relative group ${isToday ? 'bg-indigo-50/30' : ''}`}>
                <div className="flex justify-between items-start mb-2">
                  <span className={`text-sm font-medium w-6 h-6 flex items-center justify-center rounded-full ${isToday ? 'bg-indigo-600 text-white' : 'text-gray-500'}`}>
                    {date}
                  </span>
                  <button className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-indigo-600">
                    <Plus size={14} />
                  </button>
                </div>
                
                <div className="space-y-1.5">
                  {posts.map((post, i) => (
                    <div key={i} className="bg-indigo-50 border border-indigo-100 rounded p-1.5 cursor-pointer hover:bg-indigo-100 transition-colors">
                      <div className="flex items-center justify-between mb-0.5">
                        <span className="text-[10px] font-medium text-indigo-600 flex items-center gap-0.5">
                          <Clock size={10} /> {post.time}
                        </span>
                        <span className="text-[9px] bg-white px-1 rounded text-gray-500">{post.platform}</span>
                      </div>
                      <p className="text-xs text-gray-800 truncate font-medium">{post.title}</p>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
