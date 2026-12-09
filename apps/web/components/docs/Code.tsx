import { FRAMEWORKS, type Framework } from '@/lib/install';
import { highlight, type Lang } from '@/lib/docs/highlight';
import { TabbedCode } from './TabbedCode';

/** The file type each framework's examples are written in. */
const LANG: Record<Framework, Lang> = { react: 'tsx', vue: 'vue', svelte: 'svelte', angular: 'ts', vanilla: 'js' };

/**
 * One example per framework, as tabs: React, Vue, Svelte, Angular, Vanilla JS.
 * `lang` overrides the language for every tab (e.g. `sh` for install commands).
 */
export async function CodeTabs({ snippets, label, lang }: { snippets: Record<Framework, string>; label: string; lang?: Lang }) {
  const panes = await Promise.all(
    FRAMEWORKS.map(async (f) => {
      const l = lang ?? LANG[f.id];
      return { id: f.id, label: f.label, lang: l, code: snippets[f.id], html: await highlight(snippets[f.id], l) };
    }),
  );
  return <TabbedCode panes={panes} label={label} />;
}

/** A single highlighted code block. */
export async function Code({ code, lang, label }: { code: string; lang: Lang; label: string }) {
  const html = await highlight(code, lang);
  return <TabbedCode panes={[{ id: 'single', label, lang, code, html }]} label={label} />;
}
