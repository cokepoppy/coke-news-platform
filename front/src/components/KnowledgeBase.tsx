import React from 'react';
import { Database, Upload, FileText, Tag, Trash2 } from 'lucide-react';

export function KnowledgeBase() {
  const documents = [
    { id: 1, name: '2026 Q1 品牌公关指南.pdf', size: '2.4 MB', date: '2026-03-01', tags: ['品牌', '公关'] },
    { id: 2, name: 'AI 行业术语标准词典.docx', size: '1.1 MB', date: '2026-02-15', tags: ['术语', '标准'] },
    { id: 3, name: '竞品分析报告_汇总.pptx', size: '5.8 MB', date: '2026-02-10', tags: ['竞品', '分析'] },
    { id: 4, name: '历史爆款文章合集.txt', size: '450 KB', date: '2026-01-20', tags: ['爆款', '参考'] },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      <header className="mb-8 flex items-end justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">企业知识库 (RAG)</h2>
          <p className="text-gray-500 mt-1">上传品牌指南、历史文章和行业资料，让 AI 更懂你的业务。</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors shadow-sm">
          <Upload size={18} />
          上传新资料
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-200 text-sm text-gray-500">
                <th className="p-4 font-medium">文件名称</th>
                <th className="p-4 font-medium">大小</th>
                <th className="p-4 font-medium">标签</th>
                <th className="p-4 font-medium">上传日期</th>
                <th className="p-4 font-medium text-right">操作</th>
              </tr>
            </thead>
            <tbody className="text-sm divide-y divide-gray-100">
              {documents.map((doc) => (
                <tr key={doc.id} className="hover:bg-gray-50/50 transition-colors group">
                  <td className="p-4 font-medium text-gray-900 flex items-center gap-3">
                    <FileText size={16} className="text-indigo-500" />
                    {doc.name}
                  </td>
                  <td className="p-4 text-gray-500">{doc.size}</td>
                  <td className="p-4">
                    <div className="flex gap-1">
                      {doc.tags.map(tag => (
                        <span key={tag} className="bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded text-xs">{tag}</span>
                      ))}
                    </div>
                  </td>
                  <td className="p-4 text-gray-500">{doc.date}</td>
                  <td className="p-4 text-right">
                    <button className="p-1.5 text-gray-400 hover:text-rose-600 hover:bg-rose-50 rounded opacity-0 group-hover:opacity-100 transition-all">
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                <Database size={20} />
              </div>
              <div>
                <h3 className="font-bold text-gray-900">向量数据库状态</h3>
                <p className="text-xs text-emerald-600 font-medium">运行正常 (已索引)</p>
              </div>
            </div>
            <div className="space-y-3 pt-4 border-t border-gray-100">
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">总文档数</span>
                <span className="font-medium text-gray-900">128 份</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">总字符数</span>
                <span className="font-medium text-gray-900">4.2M</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">存储空间</span>
                <span className="font-medium text-gray-900">45.8 MB / 1 GB</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Tag size={16} className="text-indigo-600" />
              热门知识标签
            </h3>
            <div className="flex flex-wrap gap-2">
              {['品牌', '公关', '术语', '标准', '竞品', '分析', '爆款', '参考', '用户画像', '合规'].map(tag => (
                <span key={tag} className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs hover:bg-gray-200 cursor-pointer transition-colors">
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
