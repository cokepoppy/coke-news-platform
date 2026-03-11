import React, { useState, useEffect } from 'react';
import { createAutomationRun, getAutomationRun, type AutomationRun } from '../services/automation';
import { Loader2, CheckCircle2, X } from 'lucide-react';
import { motion } from 'motion/react';

export function OneClickModal({
  onClose,
  onComplete,
}: {
  onClose: () => void;
  onComplete: (run: AutomationRun) => void;
}) {
  const [run, setRun] = useState<AutomationRun | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let stopped = false;
    let timer: number | undefined;

    const pollRun = async (runId: number) => {
      try {
        const nextRun = await getAutomationRun(runId);
        if (stopped) return;
        setRun(nextRun);

        if (nextRun.status === 'completed') {
          onComplete(nextRun);
          return;
        }

        if (nextRun.status === 'failed') {
          setError(nextRun.errorMessage || '自动发布失败');
          return;
        }

        timer = window.setTimeout(() => {
          void pollRun(runId);
        }, 2500);
      } catch (pollError) {
        if (!stopped) {
          setError(pollError instanceof Error ? pollError.message : '查询任务状态失败');
        }
      }
    };

    const startRun = async () => {
      try {
        const createdRun = await createAutomationRun();
        if (stopped) return;
        setRun(createdRun);
        await pollRun(createdRun.id);
      } catch (createError) {
        if (!stopped) {
          setError(createError instanceof Error ? createError.message : '创建自动发布任务失败');
        }
      }
    };

    void startRun();

    return () => {
      stopped = true;
      if (timer) {
        window.clearTimeout(timer);
      }
    };
  }, [onComplete]);

  const step = getStepIndex(run);
  const topic = run?.selectedTitle || '';
  const article = run?.generatedTitle || '';
  const isFinished = run?.status === 'completed' || run?.status === 'failed' || Boolean(error);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white rounded-2xl p-8 max-w-md w-full relative shadow-2xl"
      >
        {isFinished && (
          <button onClick={onClose} className="absolute top-4 right-4 text-gray-400 hover:text-gray-600">
            <X size={20} />
          </button>
        )}
        <h2 className="text-2xl font-bold mb-6 text-gray-900">一键全自动运营</h2>
        
        <div className="space-y-6">
          <StepItem 
            title="抓取国外 AI 热点" 
            desc={topic ? `已抓到热点：${topic}` : '正在抓取 OpenAI、Claude、Gemini 与已配置的 X 源...'}
            isActive={step === 1} 
            isDone={step > 1} 
          />
          <StepItem 
            title="筛选最热正文" 
            desc={run?.selectedReason || (step === 2 ? '正在比较时效性、影响力和正文完整度...' : '等待抓取完成')}
            isActive={step === 2} 
            isDone={step > 2} 
          />
          <StepItem 
            title="DeepSeek 自动成稿" 
            desc={article ? `已生成：${article}` : step === 3 ? '正在按公众号风格写稿，去 AI 味...' : '等待热点筛选完成'}
            isActive={step === 3} 
            isDone={step > 3} 
          />
          <StepItem
            title="微信排版并推送草稿箱"
            desc={
              run?.wechatMediaId
                ? `草稿箱媒体 ID：${run.wechatMediaId}`
                : step === 4
                  ? '正在排版、上传封面与正文图片，并推送草稿箱...'
                  : '等待稿件生成完成'
            }
            isActive={step === 4}
            isDone={step > 4}
          />
        </div>

        {isFinished && (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 text-center"
          >
            {!error && run?.status === 'completed' ? (
              <>
                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 size={32} />
                </div>
                <h3 className="text-xl font-bold text-gray-900">草稿箱发布完成</h3>
                <p className="text-gray-500 mt-2">
                  {run.generatedTitle || run.selectedTitle}
                </p>
                <p className="text-xs text-gray-400 mt-2">
                  {run.selectedSource || '自动聚合源'} · {run.wechatMediaId ? `媒体 ID ${run.wechatMediaId}` : '已推送'}
                </p>
              </>
            ) : (
              <>
                <div className="w-16 h-16 bg-rose-100 text-rose-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <X size={32} />
                </div>
                <h3 className="text-xl font-bold text-gray-900">自动发布失败</h3>
                <p className="text-gray-500 mt-2">{error || '请检查后端日志与配置'}</p>
              </>
            )}
            <button 
              onClick={onClose}
              className="mt-6 w-full py-3 bg-indigo-600 text-white rounded-xl font-medium hover:bg-indigo-700 transition-colors"
            >
              返回工作台
            </button>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}

function getStepIndex(run: AutomationRun | null) {
  if (!run) return 0;

  if (run.status === 'completed') return 5;
  if (run.status === 'failed') return 5;

  switch (run.currentStep) {
    case 'fetching_sources':
      return 1;
    case 'selecting_candidate':
      return 2;
    case 'writing_article':
      return 3;
    case 'rendering_wechat':
    case 'publishing_wechat':
      return 4;
    default:
      return run.status === 'queued' ? 0 : 1;
  }
}

function StepItem({ title, desc, isActive, isDone }: { title: string, desc: string, isActive: boolean, isDone: boolean }) {
  return (
    <div className={`flex gap-4 transition-opacity duration-300 ${isActive ? 'opacity-100' : isDone ? 'opacity-100' : 'opacity-40'}`}>
      <div className="mt-1">
        {isDone ? (
          <CheckCircle2 className="text-emerald-500" size={24} />
        ) : isActive ? (
          <Loader2 className="text-indigo-600 animate-spin" size={24} />
        ) : (
          <div className="w-6 h-6 rounded-full border-2 border-gray-300" />
        )}
      </div>
      <div>
        <h4 className={`font-semibold ${isActive ? 'text-indigo-600' : isDone ? 'text-gray-900' : 'text-gray-500'}`}>
          {title}
        </h4>
        <p className="text-sm text-gray-500 mt-1">{desc}</p>
      </div>
    </div>
  );
}
