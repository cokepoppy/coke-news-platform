import React from 'react';
import { Archive, Search, Filter, MoreVertical, ExternalLink } from 'lucide-react';

export function History() {
  const articles = [
    { id: 1, title: '苹果发布全新 AI 芯片，算力提升300%', date: '2026-03-09', status: '已发布', platforms: ['微信', 'X'], views: '12.5K' },
    { id: 2, title: '深度解析：Transformer 架构的下一个十年', date: '2026-03-08', status: '已发布', platforms: ['博客'], views: '8.2K' },
    { id: 3, title: 'AI 绘画工具横评：Midjourney vs DALL-E 3', date: '2026-03-07', status: '草稿', platforms: [], views: '-' },
    { id: 4, title: '马斯克宣布 xAI 新一代模型开源计划', date: '2026-03-06', status: '已发布', platforms: ['微信', '博客', 'X'], views: '45.1K' },
    { id: 5, title: '具身智能机器人走进工厂，取代蓝领？', date: '2026-03-05', status: '已发布', platforms: ['微信'], views: '18.9K' },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      <header className="mb-8 flex items-end justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">内容库</h2>
          <p className="text-gray-500 mt-1">管理所有历史生成的文章与草稿。</p>
        </div>
        <div className="flex gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="搜索文章标题..." 
              className="pl-10 pr-4 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none w-64"
            />
          </div>
          <button className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50">
            <Filter size={16} />
            筛选
          </button>
        </div>
      </header>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200 text-sm text-gray-500">
              <th className="p-4 font-medium">文章标题</th>
              <th className="p-4 font-medium">状态</th>
              <th className="p-4 font-medium">发布平台</th>
              <th className="p-4 font-medium">阅读量</th>
              <th className="p-4 font-medium">生成日期</th>
              <th className="p-4 font-medium text-right">操作</th>
            </tr>
          </thead>
          <tbody className="text-sm divide-y divide-gray-100">
            {articles.map((article) => (
              <tr key={article.id} className="hover:bg-gray-50/50 transition-colors group">
                <td className="p-4 font-medium text-gray-900 max-w-md truncate">
                  {article.title}
                </td>
                <td className="p-4">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                    article.status === '已发布' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                  }`}>
                    {article.status}
                  </span>
                </td>
                <td className="p-4">
                  <div className="flex gap-1">
                    {article.platforms.length > 0 ? article.platforms.map(p => (
                      <span key={p} className="bg-gray-100 text-gray-600 px-2 py-0.5 rounded text-xs">{p}</span>
                    )) : <span className="text-gray-400">-</span>}
                  </div>
                </td>
                <td className="p-4 text-gray-600">{article.views}</td>
                <td className="p-4 text-gray-500">{article.date}</td>
                <td className="p-4 text-right">
                  <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded">
                      <ExternalLink size={16} />
                    </button>
                    <button className="p-1.5 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded">
                      <MoreVertical size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
