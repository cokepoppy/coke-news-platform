import { GoogleGenAI, Type, Modality } from '@google/genai';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function generateTopics(): Promise<string[]> {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: '作为AI科技媒体主编，请列出今天最值得报道的5个AI领域前沿资讯选题。只返回一个JSON数组，包含5个字符串，不要有其他内容。',
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.STRING
        }
      }
    }
  });
  try {
    return JSON.parse(response.text || '[]');
  } catch (e) {
    console.error(e);
    return ['OpenAI 发布新一代模型', 'AI 视频生成技术突破', '大模型在医疗领域的应用', 'AI 算力芯片市场新动态', '开源社区的新星项目'];
  }
}

export async function generateArticle(topic: string): Promise<string> {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `请根据以下选题写一篇简短的AI资讯报道（约300字），适合发布在科技媒体上：\n\n选题：${topic}`,
  });
  return response.text || '';
}

export async function generateReply(comment: string): Promise<string> {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `你是一个科技媒体的官方账号运营。请对以下读者评论给出一个专业、友好、简短的回复（50字以内）：\n\n读者评论：${comment}`,
  });
  return response.text || '';
}

export async function polishArticle(content: string, tone: string): Promise<string> {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `请将以下文章改写为【${tone}】的风格，保持原意，字数相近：\n\n${content}`,
  });
  return response.text || content;
}

export async function generateSEO(content: string): Promise<{ title: string, keywords: string[], summary: string }> {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `请为以下文章生成SEO元数据，返回JSON格式，包含 title(吸引人的标题), keywords(3-5个关键词数组), summary(100字以内的摘要)：\n\n${content}`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          keywords: { type: Type.ARRAY, items: { type: Type.STRING } },
          summary: { type: Type.STRING }
        }
      }
    }
  });
  try {
    return JSON.parse(response.text || '{}');
  } catch (e) {
    return { title: 'AI 资讯', keywords: ['AI', '科技'], summary: '这是一篇关于AI的资讯。' };
  }
}

export async function generateCoverImage(prompt: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: `为这篇科技资讯生成一张高质量的封面图，现代科技感，不要包含任何文字。主题：${prompt}`,
    });
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
    throw new Error('No image generated');
  } catch (error) {
    console.error('Image generation failed:', error);
    return `https://picsum.photos/seed/${encodeURIComponent(prompt)}/800/400`;
  }
}

export async function generateAudio(text: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `请用专业、清晰的新闻播报语气朗读以下内容：${text.substring(0, 500)}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Puck' },
          },
        },
      },
    });
    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    return base64Audio || '';
  } catch (error) {
    console.error('Audio generation failed:', error);
    return '';
  }
}

export async function analyzeTrends(): Promise<{keyword: string, heat: number, trend: 'up'|'down'}[]> {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: '列出当前科技圈最热的5个搜索关键词，返回JSON数组，包含 keyword(字符串), heat(1-100的数字), trend("up"或"down"字符串)',
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            keyword: { type: Type.STRING },
            heat: { type: Type.NUMBER },
            trend: { type: Type.STRING }
          }
        }
      }
    }
  });
  try {
    return JSON.parse(response.text || '[]');
  } catch (e) {
    return [
      { keyword: 'AGI 突破', heat: 98, trend: 'up' },
      { keyword: '开源大模型', heat: 85, trend: 'up' },
      { keyword: 'AI 视频生成', heat: 92, trend: 'up' },
      { keyword: '算力短缺', heat: 76, trend: 'down' },
      { keyword: '端侧 AI', heat: 88, trend: 'up' }
    ];
  }
}

export async function researchTopic(topic: string): Promise<string> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `请利用搜索引擎深度调研以下主题，并总结最新的相关资讯、数据和关键事件，字数500字左右：${topic}`,
    config: { tools: [{ googleSearch: {} }] },
  });
  return response.text || '';
}

export async function translateArticle(content: string, lang: string): Promise<string> {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `请将以下文章翻译为【${lang}】，保持专业的新闻报道语气：\n\n${content}`,
  });
  return response.text || content;
}

export async function generateSocialSnippets(content: string): Promise<{twitter: string, linkedin: string}> {
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `请根据以下文章，分别生成一条适合发布在 Twitter (X) 上的推文（带emoji和tag，简短吸引人）和一条适合发布在 LinkedIn 上的职场动态（更专业、注重行业洞察）。返回JSON格式：{ "twitter": "...", "linkedin": "..." }\n\n${content}`,
    config: {
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          twitter: { type: Type.STRING },
          linkedin: { type: Type.STRING }
        }
      }
    }
  });
  try {
    return JSON.parse(response.text || '{}');
  } catch (e) {
    return { twitter: 'Check out this new AI article! 🚀 #AI #Tech', linkedin: 'Excited to share our latest insights on AI development. Read more below.' };
  }
}

export async function generateVideoBlob(prompt: string): Promise<string> {
  try {
    let operation = await ai.models.generateVideos({
      model: 'veo-3.1-fast-generate-preview',
      prompt: `A cinematic, high-quality b-roll video about: ${prompt}. Modern technology vibe.`,
      config: {
        numberOfVideos: 1,
        resolution: '720p',
        aspectRatio: '16:9'
      }
    });

    while (!operation.done) {
      await new Promise(resolve => setTimeout(resolve, 10000));
      operation = await ai.operations.getVideosOperation({operation: operation});
    }

    const downloadLink = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!downloadLink) return '';
    
    const response = await fetch(downloadLink, {
      method: 'GET',
      headers: {
        'x-goog-api-key': process.env.GEMINI_API_KEY || '',
      },
    });
    const blob = await response.blob();
    return URL.createObjectURL(blob);
  } catch (error) {
    console.error('Video generation failed:', error);
    return '';
  }
}
