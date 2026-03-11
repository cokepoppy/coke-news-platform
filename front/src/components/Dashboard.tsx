import React from 'react';
import { BarChart3, TrendingUp, Users, Eye, ArrowUpRight, Clock } from 'lucide-react';
import { motion } from 'motion/react';

export function Dashboard() {
  const stats = [
    { label: '今日全网阅读量', value: '128.4K', change: '+12.5%', icon: Eye, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: '新增互动评论', value: '3,421', change: '+5.2%', icon: Users, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'AI 自动发稿数', value: '42', change: '+18.1%', icon: TrendingUp, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { label: '节省人工时间', value: '156h', change: '+8.4%', icon: Clock, color: 'text-purple-600', bg: 'bg-purple-50' },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      <header className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">数据看板</h2>
        <p className="text-gray-500 mt-1">实时监控 AI 运营效果与全网数据表现。</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              key={idx} 
              className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl ${stat.bg} ${stat.color} flex items-center justify-center`}>
                  <Icon size={24} />
                </div>
                <span className="flex items-center gap-1 text-sm font-medium text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full">
                  <ArrowUpRight size={14} />
                  {stat.change}
                </span>
              </div>
              <h3 className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</h3>
              <p className="text-sm text-gray-500 font-medium">{stat.label}</p>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-900">阅读量趋势 (近7天)</h3>
            <select className="text-sm border-gray-200 rounded-lg text-gray-600">
              <option>全部平台</option>
              <option>微信公众号</option>
              <option>X (Twitter)</option>
            </select>
          </div>
          <div className="h-64 flex items-end gap-2">
            {[40, 55, 45, 70, 65, 85, 100].map((height, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2 group">
                <div className="w-full bg-indigo-100 rounded-t-md relative group-hover:bg-indigo-200 transition-colors" style={{ height: `${height}%` }}>
                  <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-gray-900 text-white text-xs py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                    {height}k
                  </div>
                </div>
                <span className="text-xs text-gray-400">周{['一','二','三','四','五','六','日'][i]}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-gray-200 shadow-sm">
          <h3 className="text-lg font-bold text-gray-900 mb-6">热门爆款文章</h3>
          <div className="space-y-4">
            {[
              { title: 'GPT-5 传闻再起，AGI 还有多远？', views: '45.2K' },
              { title: 'Sora 开放内测，影视行业大地震', views: '38.9K' },
              { title: '开源模型性能首次超越闭源巨头', views: '31.5K' },
              { title: 'AI 编程助手评测：谁是效率之王', views: '28.1K' },
            ].map((article, i) => (
              <div key={i} className="flex items-start gap-3 pb-4 border-b border-gray-100 last:border-0 last:pb-0">
                <div className="w-6 h-6 rounded-full bg-gray-100 text-gray-600 flex items-center justify-center text-xs font-bold flex-shrink-0 mt-0.5">
                  {i + 1}
                </div>
                <div>
                  <h4 className="text-sm font-medium text-gray-900 line-clamp-2 hover:text-indigo-600 cursor-pointer">{article.title}</h4>
                  <p className="text-xs text-gray-500 mt-1 flex items-center gap-1">
                    <Eye size={12} /> {article.views}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
