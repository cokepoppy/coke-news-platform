import React from 'react';
import { Settings as SettingsIcon, User, Bell, Shield, Sliders, Key, Bot } from 'lucide-react';

export function Settings() {
  return (
    <div className="max-w-4xl mx-auto">
      <header className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">系统设置</h2>
        <p className="text-gray-500 mt-1">配置 AI 偏好、平台授权与自动化规则。</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-1">
          {[
            { id: 'ai', label: 'AI 模型配置', icon: Bot, active: true },
            { id: 'platforms', label: '发布平台授权', icon: Key, active: false },
            { id: 'rules', label: '自动化规则', icon: Sliders, active: false },
            { id: 'team', label: '团队与权限', icon: User, active: false },
            { id: 'notifications', label: '通知设置', icon: Bell, active: false },
          ].map(item => (
            <button key={item.id} className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${item.active ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-50'}`}>
              <item.icon size={18} className={item.active ? 'text-indigo-600' : 'text-gray-400'} />
              {item.label}
            </button>
          ))}
        </div>

        <div className="md:col-span-3 space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">AI 默认人设与语气</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">系统提示词 (System Prompt)</label>
                <textarea 
                  className="w-full h-24 p-3 border border-gray-200 rounded-xl text-sm focus:ring-2 focus:ring-indigo-500 outline-none resize-none"
                  defaultValue="你是一个拥有10年经验的资深科技媒体主编。你的文章风格专业、客观、深入浅出，善于用通俗的语言解释复杂的AI技术概念。"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">默认文章长度</label>
                  <select className="w-full p-2 border border-gray-200 rounded-lg text-sm outline-none">
                    <option>短资讯 (300-500字)</option>
                    <option>深度长文 (1000字以上)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">默认配图风格</label>
                  <select className="w-full p-2 border border-gray-200 rounded-lg text-sm outline-none">
                    <option>现代科技感 (3D/霓虹)</option>
                    <option>极简扁平风</option>
                    <option>写实摄影风</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-bold text-gray-900 mb-4">互动自动回复阈值</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">开启全自动回复</p>
                  <p className="text-xs text-gray-500">开启后，AI 将自动回复所有新评论，无需人工确认</p>
                </div>
                <div className="w-11 h-6 bg-gray-200 rounded-full relative cursor-pointer">
                  <div className="w-5 h-5 bg-white rounded-full absolute top-0.5 left-0.5 shadow-sm"></div>
                </div>
              </div>
              <div className="pt-4 border-t border-gray-100">
                <label className="block text-sm font-medium text-gray-700 mb-1">情感分析拦截</label>
                <p className="text-xs text-gray-500 mb-3">当评论被判定为负面或包含敏感词时，转交人工处理</p>
                <input type="range" className="w-full accent-indigo-600" defaultValue="70" />
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>严格拦截</span>
                  <span>宽松</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex justify-end">
            <button className="px-6 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm">
              保存配置
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
