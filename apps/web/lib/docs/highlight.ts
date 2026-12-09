import { createHighlighter, type Highlighter } from 'shiki';

/** Languages the guide shows. */
export type Lang = 'tsx' | 'ts' | 'js' | 'vue' | 'svelte' | 'sh' | 'css' | 'html' | 'diff';

let highlighter: Promise<Highlighter> | undefined;

function get() {
  highlighter ??= createHighlighter({
    themes: ['github-light', 'github-dark'],
    langs: ['tsx', 'ts', 'js', 'vue', 'svelte', 'shellscript', 'css', 'html', 'diff'],
  });
  return highlighter;
}

/**
 * Code -> highlighted <code> HTML, built at render time on the server. Tokens
 * carry both themes as CSS variables (--shiki-light / --shiki-dark) and the
 * site's CSS picks one, so a theme switch recolours code without re-rendering.
 */
export async function highlight(code: string, lang: Lang): Promise<string> {
  const h = await get();
  const html = h.codeToHtml(code, {
    lang: lang === 'sh' ? 'shellscript' : lang,
    themes: { light: 'github-light', dark: 'github-dark' },
    defaultColor: false,
  });
  // Keep only the <code> element; the block supplies its own <pre> and background.
  return html.slice(html.indexOf('<code>'), html.lastIndexOf('</code>') + '</code>'.length);
}
