export type ParsedFetchedPage = {
  title: string;
  text: string;
  questions: string[];
  sourceUrl: string;
};

function decodeHtml(input: string): string {
  return input
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function stripHtml(html: string): string {
  return decodeHtml(
    html
      .replace(/<script[\s\S]*?<\/script>/gi, ' ')
      .replace(/<style[\s\S]*?<\/style>/gi, ' ')
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
  );
}

function extractTitle(html: string, fallbackUrl: string): string {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const h1Match = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i);
  const title = stripHtml(titleMatch?.[1] || h1Match?.[1] || fallbackUrl);
  return title.slice(0, 120);
}

function extractHeadings(html: string): string[] {
  return [...html.matchAll(/<h[1-4][^>]*>([\s\S]*?)<\/h[1-4]>/gi)]
    .map((match) => stripHtml(match[1]))
    .filter((item) => item.length >= 4 && item.length <= 80);
}

function looksLikeQuestion(text: string): boolean {
  return /[?？]$/.test(text) || /^(什么是|说说|谈谈|如何|为什么|怎么|实现|手写|解释)/.test(text);
}

export function parseFetchedPage(html: string, sourceUrl: string): ParsedFetchedPage {
  const title = extractTitle(html, sourceUrl);
  const text = stripHtml(html).slice(0, 3000);
  const questions = Array.from(new Set(extractHeadings(html).filter(looksLikeQuestion))).slice(0, 20);

  return {
    title,
    text,
    questions,
    sourceUrl
  };
}
