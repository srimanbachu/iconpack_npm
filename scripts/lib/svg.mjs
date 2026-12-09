// Minimal SVG/XML helpers for the icon pipeline.
// Icons are tiny, flat documents, so a small tokenizer is enough and keeps
// the build free of heavyweight XML dependencies.

/** @typedef {{ tag: string, attrs: Record<string, string>, children: SvgNode[] }} SvgNode */

const TAG_RE = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!DOCTYPE[\s\S]*?>|<\/?([a-zA-Z][\w:.-]*)((?:\s+[\w:.-]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>/g;
const ATTR_RE = /([\w:.-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;

/**
 * Parse an SVG document into a node tree. Returns the root <svg> node.
 * @param {string} source
 * @returns {SvgNode}
 */
export function parseSvg(source) {
  /** @type {SvgNode} */
  const doc = { tag: '#document', attrs: {}, children: [] };
  const stack = [doc];
  for (const match of source.matchAll(TAG_RE)) {
    const [raw, tag, attrText = '', selfClosing] = match;
    if (!tag) continue; // comment, prolog or doctype
    if (raw.startsWith('</')) {
      if (stack.length > 1) stack.pop();
      continue;
    }
    const attrs = {};
    for (const [, name, dq, sq] of attrText.matchAll(ATTR_RE)) {
      attrs[name] = dq ?? sq ?? '';
    }
    const node = { tag, attrs, children: [] };
    stack[stack.length - 1].children.push(node);
    if (!selfClosing) stack.push(node);
  }
  const root = doc.children.find((n) => n.tag === 'svg');
  if (!root) throw new Error('No <svg> root element found');
  return root;
}

export function escapeAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export function attrsToString(attrs) {
  return Object.entries(attrs)
    .filter(([, v]) => v !== undefined && v !== null && v !== false)
    .map(([k, v]) => ` ${k}="${escapeAttr(v)}"`)
    .join('');
}

/**
 * Serialize a node tree back to markup.
 * @param {SvgNode} node
 * @param {string} indent
 */
export function serialize(node, indent = '') {
  const open = `${indent}<${node.tag}${attrsToString(node.attrs)}`;
  if (!node.children.length) return `${open} />`;
  const inner = node.children.map((c) => serialize(c, indent + '  ')).join('\n');
  return `${open}>\n${inner}\n${indent}</${node.tag}>`;
}

/** Round to at most 3 decimals and drop trailing zeros. */
export function num(n) {
  const r = Math.round(n * 1000) / 1000;
  return Object.is(r, -0) ? '0' : String(r);
}
