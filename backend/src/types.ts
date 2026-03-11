export type AutomationRunStatus = 'queued' | 'running' | 'completed' | 'failed';

export type AutomationRunStep =
  | 'fetching_sources'
  | 'selecting_candidate'
  | 'writing_article'
  | 'rendering_wechat'
  | 'publishing_wechat';

export interface ArticleCandidate {
  id?: number;
  sourceName: string;
  title: string;
  articleUrl: string;
  publishedAt: string | null;
  score: number | null;
  summary: string | null;
  content: string;
  imageUrl: string | null;
}

export interface AutomationRun {
  id: number;
  status: AutomationRunStatus;
  currentStep: AutomationRunStep | null;
  selectedSource: string | null;
  selectedTitle: string | null;
  selectedUrl: string | null;
  selectedReason: string | null;
  generatedTitle: string | null;
  markdownContent: string | null;
  htmlContent: string | null;
  coverImageUrl: string | null;
  wechatMediaId: string | null;
  wechatThumbMediaId: string | null;
  errorMessage: string | null;
  createdAt: string;
  updatedAt: string;
  finishedAt: string | null;
  candidates: ArticleCandidate[];
}

export interface GeneratedArticle {
  title: string;
  summary: string;
  markdown: string;
}
