import React, { useState } from 'react';
import { generateTopics } from '../services/gemini';
import { Sparkles, ArrowRight, Loader2, RefreshCw } from 'lucide-react';
import { motion } from 'motion/react';

export function TopicSelection({ onSelectTopic }: { onSelectTopic: (topic: string) => void }) {
  const [topics, setTopics] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    try {
      const newTopics = await generateTopics();
      setTopics(newTopics);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <header className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">智能选题中心</h2>
        <p className="text-gray-500 mt-1">基于全网数据，AI 自动挖掘今日最具潜力的科技资讯选题。</p>
      </header>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6 mb-8">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Sparkles className="text-amber-500" size={20} />
            今日推荐选题
          </h3>
          <button 
            onClick={handleGenerate}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-70"
          >
            {loading ? <Loader2 size={16} className="animate-spin" /> : <RefreshCw size={16} />}
            {topics.length > 0 ? '重新生成' : 'AI 一键挖掘选题'}
          </button>
        </div>

        {topics.length === 0 && !loading && (
          <div className="text-center py-16 text-gray-400 border-2 border-dashed border-gray-100 rounded-xl">
            点击右上角按钮，让 AI 为你寻找灵感
          </div>
        )}

        {loading && (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-16 bg-gray-50 animate-pulse rounded-xl" />
            ))}
          </div>
        )}

        {!loading && topics.length > 0 && (
          <div className="space-y-4">
            {topics.map((topic, idx) => (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                key={idx} 
                className="group flex items-center justify-between p-4 rounded-xl border border-gray-100 hover:border-indigo-200 hover:shadow-md transition-all bg-white"
              >
                <div className="flex items-center gap-4">
                  <div className="w-8 h-8 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm">
                    {idx + 1}
                  </div>
                  <span className="font-medium text-gray-800 text-lg">{topic}</span>
                </div>
                <button 
                  onClick={() => onSelectTopic(topic)}
                  className="opacity-0 group-hover:opacity-100 flex items-center gap-1 text-indigo-600 font-medium px-3 py-1.5 rounded-md hover:bg-indigo-50 transition-all"
                >
                  采用此选题 <ArrowRight size={16} />
                </button>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
