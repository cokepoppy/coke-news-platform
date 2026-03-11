import React, { useState } from 'react';
import { generateReply } from '../services/gemini';
import { Bot, User, Loader2, Check } from 'lucide-react';
import { motion } from 'motion/react';

interface Comment {
  id: string;
  user: string;
  content: string;
  platform: string;
  time: string;
  reply?: string;
  isReplying?: boolean;
}

const initialComments: Comment[] = [
  {
    id: '1',
    user: 'TechEnthusiast',
    content: '这个新模型看起来很强大，不知道API调用成本如何？',
    platform: 'X (Twitter)',
    time: '10分钟前'
  },
  {
    id: '2',
    user: 'AI_Researcher',
    content: '文章总结得很到位，不过我觉得在多模态方面还有待观察。',
    platform: '微信公众号',
    time: '35分钟前'
  },
  {
    id: '3',
    user: 'CodeNinja',
    content: '开源社区真的是越来越卷了，期待看到更多实际应用案例！',
    platform: '官方博客',
    time: '1小时前'
  }
];

export function Interaction() {
  const [comments, setComments] = useState<Comment[]>(initialComments);

  const handleAutoReply = async (id: string) => {
    setComments(prev => prev.map(c => c.id === id ? { ...c, isReplying: true } : c));
    
    const comment = comments.find(c => c.id === id);
    if (!comment) return;

    try {
      const reply = await generateReply(comment.content);
      setComments(prev => prev.map(c => c.id === id ? { ...c, reply, isReplying: false } : c));
    } catch (error) {
      console.error(error);
      setComments(prev => prev.map(c => c.id === id ? { ...c, isReplying: false } : c));
    }
  };

  const handleAutoReplyAll = async () => {
    const unreplied = comments.filter(c => !c.reply);
    for (const comment of unreplied) {
      await handleAutoReply(comment.id);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <header className="mb-8 flex items-end justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">智能互动处理</h2>
          <p className="text-gray-500 mt-1">AI 自动监控全网评论，并生成专业回复，维护粉丝关系。</p>
        </div>
        <button 
          onClick={handleAutoReplyAll}
          className="flex items-center gap-2 px-4 py-2 bg-indigo-50 text-indigo-700 font-medium rounded-lg hover:bg-indigo-100 transition-colors"
        >
          <Bot size={18} />
          一键处理全部未读
        </button>
      </header>

      <div className="space-y-4">
        {comments.map((comment) => (
          <div key={comment.id} className="bg-white rounded-2xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                <User size={20} className="text-gray-500" />
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-gray-900">{comment.user}</span>
                    <span className="text-xs text-gray-400 bg-gray-50 px-2 py-0.5 rounded-full border border-gray-100">
                      {comment.platform}
                    </span>
                  </div>
                  <span className="text-xs text-gray-400">{comment.time}</span>
                </div>
                <p className="text-gray-700 mb-4">{comment.content}</p>

                {comment.reply ? (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="bg-indigo-50/50 rounded-xl p-4 border border-indigo-100/50 mt-4"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <Bot size={16} className="text-indigo-600" />
                      <span className="text-sm font-semibold text-indigo-900">AI 自动回复</span>
                      <span className="text-xs text-emerald-600 flex items-center gap-1 ml-auto">
                        <Check size={12} /> 已发送
                      </span>
                    </div>
                    <p className="text-sm text-indigo-800">{comment.reply}</p>
                  </motion.div>
                ) : (
                  <div className="flex justify-end">
                    <button 
                      onClick={() => handleAutoReply(comment.id)}
                      disabled={comment.isReplying}
                      className="flex items-center gap-2 px-4 py-1.5 text-sm font-medium text-indigo-600 border border-indigo-200 rounded-lg hover:bg-indigo-50 transition-colors disabled:opacity-50"
                    >
                      {comment.isReplying ? (
                        <><Loader2 size={14} className="animate-spin" /> 生成回复中...</>
                      ) : (
                        <><Bot size={14} /> AI 生成回复</>
                      )}
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
