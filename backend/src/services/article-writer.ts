import type { ArticleCandidate, GeneratedArticle } from '../types.js';
import { deepseekJson } from './deepseek.js';

interface ArticleResponse {
  title: string;
  summary: string;
  markdown: string;
}

function buildFallbackMarkdown(candidate: ArticleCandidate) {
  const preview = candidate.content.slice(0, 1200).trim();
  return `# ${candidate.title}

${candidate.summary || '这是一条值得关注的 AI 行业热点。'}

## 发生了什么

${preview}

## 为什么值得关注

- 事件仍然非常新，具备较强时效性。
- 来源本身具有较高行业关注度。
- 相关产品、模型或公司动作，容易引发从业者转发和讨论。

## 编辑部一句话

这条资讯更像是 AI 行业风向的信号，不只是单点更新。

> 原始来源：${candidate.sourceName}
> 原文链接：${candidate.articleUrl}
`;
}

export async function writeWechatArticle(candidate: ArticleCandidate): Promise<GeneratedArticle> {
  try {
    const response = await deepseekJson<ArticleResponse>(
      [
        {
          role: 'system',
          content:
            '你是资深中文 AI 科技编辑，要把英文 AI 资讯改写成适合微信公众号发布的原创稿。要求：去 AI 味、少空话、简洁直接、信息密度高、不要编造、不要写营销腔。只返回 JSON，字段为 title、summary、markdown。',
        },
        {
          role: 'user',
          content: `请根据下面素材写稿。

写作要求：
1. 中文公众号风格，800-1200 字。
2. 结构清晰，必须包含一级标题、2-4 个二级小节。
3. 开头先用 2-3 句交代事件和判断。
4. 保留关键事实、时间、产品名、公司名。
5. 用自然中文表达，避免“首先/其次/总的来说”这类 AI 痕迹。
6. 结尾增加一段“编辑点评”。
7. 在文末保留原始来源链接。

素材如下：
来源：${candidate.sourceName}
标题：${candidate.title}
发布时间：${candidate.publishedAt || '未知'}
原文链接：${candidate.articleUrl}
摘要：${candidate.summary || '无'}
正文：
${candidate.content.slice(0, 12000)}
`,
        },
      ],
      0.45,
    );

    return {
      title: response.title,
      summary: response.summary,
      markdown: response.markdown,
    };
  } catch {
    return {
      title: candidate.title,
      summary: candidate.summary || 'AI 行业热点速递',
      markdown: buildFallbackMarkdown(candidate),
    };
  }
}
