import React from 'react';
import { Lightbulb, PenTool, Send, MessageSquare, Bot, Zap, BarChart3, Archive, Activity, Calendar as CalendarIcon, Settings as SettingsIcon, Database } from 'lucide-react';
import { Tab } from '../App';

export function Sidebar({ activeTab, setActiveTab, onOneClick }: { activeTab: Tab, setActiveTab: (tab: Tab) => void, onOneClick: () => void }) {
  const navItems = [
    { id: 'dashboard', label: '数据看板', icon: BarChart3 },
    { id: 'trends', label: '全网热点', icon: Activity },
    { id: 'topics', label: '自动选题', icon: Lightbulb },
    { id: 'drafting', label: '自动成稿', icon: PenTool },
    { id: 'calendar', label: '内容日历', icon: CalendarIcon },
    { id: 'publishing', label: '自动发稿', icon: Send },
    { id: 'interaction', label: '互动处理', icon: MessageSquare },
    { id: 'knowledge', label: '企业知识库', icon: Database },
    { id: 'history', label: '内容库', icon: Archive },
    { id: 'settings', label: '系统设置', icon: SettingsIcon },
  ] as const;

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col">
      <div className="p-6 flex items-center gap-3 border-b border-gray-100">
        <div className="bg-indigo-600 p-2 rounded-lg text-white">
          <Bot size={24} />
        </div>
        <h1 className="font-bold text-lg tracking-tight text-gray-900">AI 运营工作台</h1>
      </div>
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as Tab)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors ${
                isActive 
                  ? 'bg-indigo-50 text-indigo-700' 
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <Icon size={18} className={isActive ? 'text-indigo-600' : 'text-gray-400'} />
              {item.label}
            </button>
          );
        })}
      </nav>
      <div className="p-4 border-t border-gray-100">
        <button 
          onClick={onOneClick}
          className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 rounded-xl font-medium hover:from-indigo-700 hover:to-purple-700 transition-all shadow-md hover:shadow-lg mb-4"
        >
          <Zap size={18} />
          一键全自动发布
        </button>
        <div className="flex items-center gap-3 px-4 py-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500" />
          <div className="text-sm">
            <p className="font-medium text-gray-900">Admin</p>
            <p className="text-xs text-gray-500">主编权限</p>
          </div>
        </div>
      </div>
    </div>
  );
}
