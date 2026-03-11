import React, { useState, useEffect } from 'react';
import { analyzeTrends } from '../services/gemini';
import { TrendingUp, TrendingDown, Activity, Flame, Globe2, MessageCircle } from 'lucide-react';
import { motion } from 'motion/react';

export function Trends() {
  const [trends, setTrends] = useState<{keyword: string, heat: number, trend: 'up'|'down'}[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    analyzeTrends().then(data => {
      setTrends(data);
      setLoading(false);
    });
  }, []);

  return (
    <div className="max-w-6xl mx-auto">
      <header className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">全网热点监测</h2>
        <p className="text-gray-500 mt-1">AI 实时分析行业动态，捕捉最新流量密码，辅助选题决策。</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
              <Flame className="text-rose-500" size={20} />
              实时热搜关键词
            </h3>
            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-md">每小时更新</span>
          </div>
          
          {loading ? (
            <div className="space-y-4">
              {[1,2,3,4,5].map(i => <div key={i} className="h-12 bg-gray-50 animate-pulse rounded-xl" />)}
            </div>
          ) : (
            <div className="space-y-3">
              {trends.map((item, idx) => (
                <motion.div 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  key={idx} 
                  className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-xl transition-colors border border-transparent hover:border-gray-100"
                >
                  <div className="flex items-center gap-4">
                    <span className={`font-bold text-lg w-6 text-center ${idx < 3 ? 'text-rose-500' : 'text-gray-400'}`}>
                      {idx + 1}
                    </span>
                    <span className="font-medium text-gray-800">{item.keyword}</span>
                  </div>
                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-2 w-32">
                      <div className="h-2 flex-1 bg-gray-100 rounded-full overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${item.heat > 90 ? 'bg-rose-500' : item.heat > 80 ? 'bg-amber-500' : 'bg-indigo-500'}`} 
                          style={{ width: `${item.heat}%` }} 
                        />
                      </div>
                      <span className="text-xs font-medium text-gray-500 w-6">{item.heat}</span>
                    </div>
                    {item.trend === 'up' ? (
                      <TrendingUp size={18} className="text-emerald-500" />
                    ) : (
                      <TrendingDown size={18} className="text-rose-500" />
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Globe2 size={16} className="text-blue-500" />
              竞品发布动态
            </h3>
            <div className="space-y-4">
              {[
                { name: '机器之心', time: '10分钟前', title: 'GPT-5 架构泄露...' },
                { name: '量子位', time: '半小时前', title: '马斯克开源 Grok...' },
                { name: '36氪', time: '2小时前', title: 'AI 独角兽融资...' }
              ].map((comp, i) => (
                <div key={i} className="border-l-2 border-blue-100 pl-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium text-gray-900">{comp.name}</span>
                    <span className="text-[10px] text-gray-400">{comp.time}</span>
                  </div>
                  <p className="text-xs text-gray-600 truncate">{comp.title}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
              <MessageCircle size={16} className="text-purple-500" />
              全网情绪指数
            </h3>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-3xl font-bold text-gray-900">78<span className="text-sm text-gray-500 font-normal">/100</span></p>
                <p className="text-xs text-emerald-600 mt-1 font-medium">积极偏向 (看好AI发展)</p>
              </div>
              <Activity size={32} className="text-purple-100" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
