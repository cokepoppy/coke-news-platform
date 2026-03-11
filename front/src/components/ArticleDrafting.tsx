import React, { useState, useEffect } from 'react';
import { generateArticle, polishArticle, generateSEO, generateCoverImage, generateAudio, researchTopic, translateArticle, generateSocialSnippets, generateVideoBlob } from '../services/gemini';
import { PenTool, Loader2, CheckCircle2, FileText, Wand2, Search, ImageIcon, Sparkles, Headphones, Play, Languages, Share2, Video, Globe } from 'lucide-react';
import { motion } from 'motion/react';

export function ArticleDrafting({ topic, onDraftComplete }: { topic: string | null, onDraftComplete: (content: string) => void }) {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);
  const [isGenerated, setIsGenerated] = useState(false);

  // AI Tools State
  const [isResearching, setIsResearching] = useState(false);
  const [isPolishing, setIsPolishing] = useState(false);
  const [isGeneratingSEO, setIsGeneratingSEO] = useState(false);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [isGeneratingAudio, setIsGeneratingAudio] = useState(false);
  const [isTranslating, setIsTranslating] = useState(false);
  const [isGeneratingSnippets, setIsGeneratingSnippets] = useState(false);
  const [isGeneratingVideo, setIsGeneratingVideo] = useState(false);
  
  const [seoData, setSeoData] = useState<{title: string, keywords: string[], summary: string} | null>(null);
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [audioData, setAudioData] = useState<string | null>(null);
  const [socialSnippets, setSocialSnippets] = useState<{twitter: string, linkedin: string} | null>(null);
  const [videoUrl, setVideoUrl] = useState<string | null>(null);

  useEffect(() => {
    if (topic && !isGenerated && !loading && !content) {
      handleGenerate();
    }
  }, [topic]);

  const handleResearch = async () => {
    if (!topic) return;
    setIsResearching(true);
    try {
      const researchData = await researchTopic(topic);
      setContent((prev) => prev ? prev + '\n\n【联网调研补充】\n' + researchData : researchData);
      setIsGenerated(true);
    } catch (error) {
      console.error(error);
    } finally {
      setIsResearching(false);
    }
  };

  const handleGenerate = async () => {
    if (!topic) return;
    setLoading(true);
    try {
      const draft = await generateArticle(topic);
      setContent(draft);
      setIsGenerated(true);
      setSeoData(null);
      setCoverImage(null);
      setAudioData(null);
      setSocialSnippets(null);
      setVideoUrl(null);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handlePolish = async (tone: string) => {
    if (!content) return;
    setIsPolishing(true);
    try {
      const newContent = await polishArticle(content, tone);
      setContent(newContent);
    } catch (error) {
      console.error(error);
    } finally {
      setIsPolishing(false);
    }
  };

  const handleTranslate = async (lang: string) => {
    if (!content) return;
    setIsTranslating(true);
    try {
      const translated = await translateArticle(content, lang);
      setContent(translated);
    } catch (error) {
      console.error(error);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleGenerateSEO = async () => {
    if (!content) return;
    setIsGeneratingSEO(true);
    try {
      const data = await generateSEO(content);
      setSeoData(data);
    } catch (error) {
      console.error(error);
    } finally {
      setIsGeneratingSEO(false);
    }
  };

  const handleGenerateSnippets = async () => {
    if (!content) return;
    setIsGeneratingSnippets(true);
    try {
      const snippets = await generateSocialSnippets(content);
      setSocialSnippets(snippets);
    } catch (error) {
      console.error(error);
    } finally {
      setIsGeneratingSnippets(false);
    }
  };

  const handleGenerateImage = async () => {
    if (!topic) return;
    setIsGeneratingImage(true);
    try {
      const imgUrl = await generateCoverImage(topic);
      setCoverImage(imgUrl);
    } catch (error) {
      console.error(error);
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const handleGenerateVideo = async () => {
    if (!topic) return;
    setIsGeneratingVideo(true);
    try {
      const url = await generateVideoBlob(topic);
      setVideoUrl(url);
    } catch (error) {
      console.error(error);
    } finally {
      setIsGeneratingVideo(false);
    }
  };

  const handleGenerateAudio = async () => {
    if (!content) return;
    setIsGeneratingAudio(true);
    try {
      const audioBase64 = await generateAudio(content);
      setAudioData(audioBase64);
    } catch (error) {
      console.error(error);
    } finally {
      setIsGeneratingAudio(false);
    }
  };

  const playAudio = async (base64: string) => {
    try {
      const binaryString = window.atob(base64);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
      const float32Data = new Float32Array(bytes.length / 2);
      const dataView = new DataView(bytes.buffer);
      for (let i = 0; i < float32Data.length; i++) {
        float32Data[i] = dataView.getInt16(i * 2, true) / 32768.0;
      }
      const buffer = audioCtx.createBuffer(1, float32Data.length, 24000);
      buffer.getChannelData(0).set(float32Data);
      const source = audioCtx.createBufferSource();
      source.buffer = buffer;
      source.connect(audioCtx.destination);
      source.start();
    } catch (err) {
      console.error("Failed to play audio", err);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
      <header className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900">自动成稿与优化</h2>
        <p className="text-gray-500 mt-1">AI 自动生成初稿，并提供润色、SEO 优化及配图生成等全套辅助工具。</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Editor */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden flex flex-col h-[700px]">
          <div className="p-4 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-500 font-medium mb-1">当前选题</p>
              <h3 className="text-sm font-bold text-gray-900 truncate max-w-md">{topic || '未选择选题'}</h3>
            </div>
            {!isGenerated && topic && (
              <div className="flex gap-2">
                <button 
                  onClick={handleResearch}
                  disabled={isResearching || loading}
                  className="flex items-center gap-2 px-3 py-1.5 text-sm bg-emerald-50 text-emerald-700 rounded-lg hover:bg-emerald-100 transition-colors disabled:opacity-70"
                >
                  {isResearching ? <Loader2 size={14} className="animate-spin" /> : <Globe size={14} />}
                  {isResearching ? '调研中...' : '联网深度调研'}
                </button>
                <button 
                  onClick={handleGenerate}
                  disabled={loading || isResearching}
                  className="flex items-center gap-2 px-3 py-1.5 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-70"
                >
                  {loading ? <Loader2 size={14} className="animate-spin" /> : <PenTool size={14} />}
                  {loading ? '创作中...' : '开始成稿'}
                </button>
              </div>
            )}
          </div>

          <div className="flex-1 p-6 overflow-y-auto">
            {!topic && (
              <div className="text-center py-20 text-gray-400 flex flex-col items-center">
                <FileText size={48} className="mb-4 opacity-20" />
                <p>请先在“自动选题”中选择一个主题</p>
              </div>
            )}

            {(loading || isResearching) && (
              <div className="space-y-4 py-8">
                <div className="h-4 bg-gray-100 rounded w-3/4 animate-pulse" />
                <div className="h-4 bg-gray-100 rounded w-full animate-pulse" />
                <div className="h-4 bg-gray-100 rounded w-5/6 animate-pulse" />
                <div className="h-4 bg-gray-100 rounded w-full animate-pulse" />
                <div className="h-4 bg-gray-100 rounded w-2/3 animate-pulse" />
              </div>
            )}

            {isGenerated && !loading && !isResearching && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="h-full flex flex-col">
                <textarea 
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  className="flex-1 w-full p-4 border border-gray-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none leading-relaxed text-gray-700"
                  placeholder="文章内容..."
                />
              </motion.div>
            )}
          </div>
          
          {isGenerated && (
            <div className="p-4 border-t border-gray-100 bg-gray-50 flex justify-end gap-3">
              <button 
                onClick={handleGenerate}
                className="px-4 py-2 text-sm text-gray-600 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                重新生成
              </button>
              <button 
                onClick={() => onDraftComplete(content)}
                className="flex items-center gap-2 px-6 py-2 text-sm bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors shadow-sm"
              >
                <CheckCircle2 size={16} />
                定稿并进入发布
              </button>
            </div>
          )}
        </div>

        {/* Right: AI Tools */}
        <div className="space-y-6 overflow-y-auto h-[700px] pr-2 pb-8">
          {/* Tool 1: Polishing */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5">
            <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Wand2 size={16} className="text-indigo-600" />
              AI 智能润色
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {['更专业', '更通俗', '更幽默', '精简字数'].map(tone => (
                <button
                  key={tone}
                  onClick={() => handlePolish(tone)}
                  disabled={!isGenerated || isPolishing}
                  className="px-3 py-2 text-xs font-medium text-gray-700 bg-gray-50 border border-gray-200 rounded-lg hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
                >
                  {isPolishing ? <Loader2 size={14} className="animate-spin" /> : tone}
                </button>
              ))}
            </div>
          </div>

          {/* Tool 5: Translation */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5">
            <h3 className="text-sm font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Languages size={16} className="text-blue-600" />
              多语言翻译
            </h3>
            <div className="grid grid-cols-2 gap-2">
              {['English', '日本語', '한국어', 'Français'].map(lang => (
                <button
                  key={lang}
                  onClick={() => handleTranslate(lang)}
                  disabled={!isGenerated || isTranslating}
                  className="px-3 py-2 text-xs font-medium text-gray-700 bg-gray-50 border border-gray-200 rounded-lg hover:bg-blue-50 hover:text-blue-700 hover:border-blue-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex justify-center items-center"
                >
                  {isTranslating ? <Loader2 size={14} className="animate-spin" /> : lang}
                </button>
              ))}
            </div>
          </div>

          {/* Tool 2: SEO */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <Search size={16} className="text-emerald-600" />
                SEO 优化提取
              </h3>
              <button
                onClick={handleGenerateSEO}
                disabled={!isGenerated || isGeneratingSEO}
                className="text-xs text-emerald-600 hover:text-emerald-700 font-medium disabled:opacity-50 flex items-center gap-1"
              >
                {isGeneratingSEO ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                一键生成
              </button>
            </div>
            
            {seoData ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
                <div>
                  <p className="text-xs text-gray-500 mb-1">推荐标题</p>
                  <p className="text-sm font-medium text-gray-900">{seoData.title}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">关键词</p>
                  <div className="flex flex-wrap gap-1">
                    {seoData.keywords.map(kw => (
                      <span key={kw} className="text-[10px] bg-gray-100 text-gray-600 px-2 py-0.5 rounded">{kw}</span>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-xs text-gray-500 mb-1">摘要</p>
                  <p className="text-xs text-gray-700 leading-relaxed">{seoData.summary}</p>
                </div>
              </motion.div>
            ) : (
              <div className="text-center py-6 text-xs text-gray-400 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                点击右上角提取 SEO 元数据
              </div>
            )}
          </div>

          {/* Tool 6: Social Snippets */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <Share2 size={16} className="text-pink-500" />
                社交媒体切片
              </h3>
              <button
                onClick={handleGenerateSnippets}
                disabled={!isGenerated || isGeneratingSnippets}
                className="text-xs text-pink-600 hover:text-pink-700 font-medium disabled:opacity-50 flex items-center gap-1"
              >
                {isGeneratingSnippets ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                一键生成
              </button>
            </div>
            
            {socialSnippets ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-3">
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                  <p className="text-xs font-bold text-gray-900 mb-1">🐦 Twitter (X)</p>
                  <p className="text-xs text-gray-700 whitespace-pre-wrap">{socialSnippets.twitter}</p>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                  <p className="text-xs font-bold text-gray-900 mb-1">💼 LinkedIn</p>
                  <p className="text-xs text-gray-700 whitespace-pre-wrap">{socialSnippets.linkedin}</p>
                </div>
              </motion.div>
            ) : (
              <div className="text-center py-6 text-xs text-gray-400 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                点击右上角生成推文和动态
              </div>
            )}
          </div>

          {/* Tool 3: Cover Image */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <ImageIcon size={16} className="text-amber-500" />
                AI 封面配图
              </h3>
              <button
                onClick={handleGenerateImage}
                disabled={!isGenerated || isGeneratingImage}
                className="text-xs text-amber-600 hover:text-amber-700 font-medium disabled:opacity-50 flex items-center gap-1"
              >
                {isGeneratingImage ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                生成配图
              </button>
            </div>

            {coverImage ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-lg overflow-hidden border border-gray-200">
                <img src={coverImage} alt="Cover" className="w-full h-32 object-cover" referrerPolicy="no-referrer" />
              </motion.div>
            ) : (
              <div className="h-32 flex items-center justify-center text-xs text-gray-400 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                {isGeneratingImage ? '正在绘制中...' : '点击右上角生成文章配图'}
              </div>
            )}
          </div>

          {/* Tool 7: Video Generation */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <Video size={16} className="text-rose-500" />
                AI 短视频生成 (Veo)
              </h3>
              <button
                onClick={handleGenerateVideo}
                disabled={!isGenerated || isGeneratingVideo}
                className="text-xs text-rose-600 hover:text-rose-700 font-medium disabled:opacity-50 flex items-center gap-1"
              >
                {isGeneratingVideo ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                生成视频
              </button>
            </div>

            {videoUrl ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="rounded-lg overflow-hidden border border-gray-200 bg-black">
                <video src={videoUrl} controls className="w-full h-32 object-cover" />
              </motion.div>
            ) : (
              <div className="h-32 flex flex-col items-center justify-center text-xs text-gray-400 bg-gray-50 rounded-lg border border-dashed border-gray-200 p-4 text-center">
                {isGeneratingVideo ? (
                  <>
                    <Loader2 size={20} className="animate-spin mb-2 text-rose-500" />
                    <span>正在渲染视频...<br/>(预计需要1-2分钟)</span>
                  </>
                ) : '点击右上角生成文章配套短视频'}
              </div>
            )}
          </div>

          {/* Tool 4: Audio Podcast */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-bold text-gray-900 flex items-center gap-2">
                <Headphones size={16} className="text-purple-500" />
                AI 播客生成 (TTS)
              </h3>
              <button
                onClick={handleGenerateAudio}
                disabled={!isGenerated || isGeneratingAudio}
                className="text-xs text-purple-600 hover:text-purple-700 font-medium disabled:opacity-50 flex items-center gap-1"
              >
                {isGeneratingAudio ? <Loader2 size={12} className="animate-spin" /> : <Sparkles size={12} />}
                一键生成音频
              </button>
            </div>

            {audioData ? (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="bg-purple-50 border border-purple-100 rounded-xl p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button 
                    onClick={() => playAudio(audioData)}
                    className="w-10 h-10 bg-purple-600 text-white rounded-full flex items-center justify-center hover:bg-purple-700 transition-colors shadow-sm"
                  >
                    <Play size={18} className="ml-1" />
                  </button>
                  <div>
                    <p className="text-sm font-bold text-purple-900">AI 播报音频</p>
                    <p className="text-xs text-purple-600">点击播放试听</p>
                  </div>
                </div>
                <div className="flex gap-1 h-6 items-end">
                  {[1, 2, 3, 4, 5].map(i => (
                    <div key={i} className="w-1.5 bg-purple-300 rounded-full animate-pulse" style={{ height: `${Math.random() * 100}%`, animationDelay: `${i * 0.1}s` }} />
                  ))}
                </div>
              </motion.div>
            ) : (
              <div className="text-center py-6 text-xs text-gray-400 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                点击右上角将文章转为播客音频
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}

