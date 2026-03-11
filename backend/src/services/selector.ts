import type { ArticleCandidate } from '../types.js';
import { deepseekJson } from './deepseek.js';

interface SelectionResponse {
  selectedIndex: number;
  reason: string;
}

export async function selectTopCandidate(candidates: ArticleCandidate[]) {
  const shortlist = candidates.slice(0, 6);

  try {
    const response = await deepseekJson<SelectionResponse>(
      [
        {
          role: 'system',
          content:
            '你是中文 AI 资讯主编，只能依据候选资讯的时效性、行业影响力、讨论热度潜力、产品/资本/模型发布级别来选出最值得写公众号的一条。返回 JSON。',
        },
        {
          role: 'user',
          content: JSON.stringify(
            shortlist.map((candidate, index) => ({
              index,
              sourceName: candidate.sourceName,
              title: candidate.title,
              publishedAt: candidate.publishedAt,
              heuristicScore: candidate.score,
              summary: candidate.summary,
              contentPreview: candidate.content.slice(0, 1200),
            })),
          ),
        },
      ],
      0.2,
    );

    const selected = shortlist[response.selectedIndex] || shortlist[0]!;
    return {
      candidate: selected,
      reason: response.reason || 'DeepSeek 认为这条资讯最具传播价值和行业影响力',
    };
  } catch {
    return {
      candidate: shortlist[0]!,
      reason: '按时效性、关键词命中和正文完整度的综合评分自动选出',
    };
  }
}
