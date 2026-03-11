import React, { useState } from 'react';
import { Send, CheckCircle2, Globe, Smartphone, Twitter } from 'lucide-react';
import type { AutomationRun } from '../services/automation';

export function Publishing({
  draftContent,
  automationRun,
}: {
  draftContent: string | null;
  automationRun: AutomationRun | null;
}) {
  const [publishing, setPublishing] = useState(false);
  const [published, setPublished] = useState(false);

  const platforms = [
    { id: 'wechat', name: '微信公众号', icon: Smartphone, color: 'text-green-600', bg: 'bg-green-50' },
    { id: 'blog', name: '官方博客', icon: Globe, color: 'text-blue-600', bg: 'bg-blue-50' },
    { id: 'twitter', name: 'X (Twitter)', icon: Twitter, color: 'text-slate-800', bg: 'bg-slate-100' },
  ];

  const handlePublish = () => {
    setPublishing(true);
    // Simulate API call to publish
    setTimeout(() => {
      setPublishing(false);
      setPublished(true);
    }, 2000);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <header className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">多渠道一键发稿</h2>
        <p className="text-gray-500 mt-1">将定稿内容自动适配并分发至各大媒体平台。</p>
      </header>

      <div className="grid grid-cols-3 gap-6 mb-8">
        {platforms.map((platform) => {
          const Icon = platform.icon;
          return (
            <div key={platform.id} className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col items-center text-center">
              <div className={`w-12 h-12 rounded-full ${platform.bg} ${platform.color} flex items-center justify-center mb-4`}>
                <Icon size={24} />
              </div>
              <h4 className="font-semibold text-gray-900">{platform.name}</h4>
              <p className="text-xs text-gray-500 mt-1">已授权连接</p>
              {published && (
                <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                  <CheckCircle2 size={12} /> 已发布
                </span>
              )}
            </div>
          );
        })}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold mb-4">待发布内容预览</h3>
        {automationRun?.wechatMediaId && (
          <div className="mb-4 rounded-xl border border-emerald-100 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
            最近一次一键自动发布已推送到微信公众号草稿箱，媒体 ID：{automationRun.wechatMediaId}
          </div>
        )}
        {draftContent ? (
          <div className="bg-gray-50 p-4 rounded-xl text-gray-700 text-sm whitespace-pre-wrap max-h-64 overflow-y-auto border border-gray-100">
            {draftContent}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-400">
            暂无待发布内容，请先完成成稿
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <button 
            onClick={handlePublish}
            disabled={!draftContent || publishing || published}
            className="flex items-center gap-2 px-8 py-3 bg-indigo-600 text-white font-medium rounded-xl hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
          >
            {publishing ? (
              <>
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                正在分发至各平台...
              </>
            ) : published ? (
              <>
                <CheckCircle2 size={20} />
                发布成功
              </>
            ) : (
              <>
                <Send size={20} />
                一键全网发布
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
