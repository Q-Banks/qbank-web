// src/utils/parseQuestion.jsx

import React from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';


const MATH_RE = /\$\$[\s\S]+?\$\$|\$[^$]+?\$/g;

function cssFor(names) {
  const s = {};
  for (const n of names) {
    if (n === 'BOLD') s.fontWeight = 700;
    else if (n === 'ITALIC') s.fontStyle = 'italic';
    else if (n === 'UNDERLINE') s.textDecoration = 'underline';
    else if (n.startsWith('fontsize-')) s.fontSize = `${n.slice(9)}px`;
    else if (n.startsWith('fontfamily-')) s.fontFamily = `${n.slice(11)}, sans-serif`;
    else if (n.startsWith('color-')) s.color = n.slice(6);
    else if (n.startsWith('bgcolor-')) s.backgroundColor = n.slice(8);
  }
  return s;
}

function Math_({ src }) {
  const display = src.startsWith('$$');
  const tex = (display ? src.slice(2, -2) : src.slice(1, -1)).trim();

  let html;
  try {
    html = katex.renderToString(tex, {
      displayMode: display,
      output: 'mathml',      // browser lays out the math itself
      throwOnError: true,
    });
  } catch {
    // formula KaTeX can't parse: show the original source text
    return <span style={{ color: '#c00' }}>{src}</span>;
  }
  return <span dangerouslySetInnerHTML={{ __html: html }} />;
}

function Block({ block }) {
  const text = block.text ?? '';
  if (!text.trim()) return null;
  const ranges = block.inlineStyleRanges ?? [];
  const stylesAt = (i) =>
    ranges.filter((r) => i >= r.offset && i < r.offset + r.length).map((r) => r.style);
  const sig = (i) => stylesAt(i).slice().sort().join('|');

  // split into text/math pieces, remembering offsets
  const pieces = [];
  let last = 0;
  for (const m of text.matchAll(MATH_RE)) {
    if (m.index > last) pieces.push({ math: false, start: last, end: m.index });
    pieces.push({ math: true, start: m.index, end: m.index + m[0].length, src: m[0] });
    last = m.index + m[0].length;
  }
  if (last < text.length) pieces.push({ math: false, start: last, end: text.length });

  const out = [];
  pieces.forEach((p, pi) => {
    if (p.math) {
      out.push(<span key={`${pi}m`} style={cssFor(stylesAt(p.start))}><Math_ src={p.src} /></span>);
      return;
    }
    let segStart = p.start;
    for (let i = p.start + 1; i <= p.end; i++) {
      if (i === p.end || sig(i) !== sig(segStart)) {
        out.push(
          <span key={`${pi}t${segStart}`} style={{ whiteSpace: 'pre-wrap', ...cssFor(stylesAt(segStart)) }}>
            {text.slice(segStart, i)}
          </span>);
        segStart = i;
      }
    }
  });

  return <div style={block.data?.['text-align'] ? { textAlign: block.data['text-align'] } : undefined}>{out}</div>;
}

// question_text, an option, answer_text ... either a Draft.js object or a plain string
export function renderDraft(content) {
  if (content == null) return null;
  if (typeof content === 'string') return <Block block={{ text: content, inlineStyleRanges: [] }} />;
  return (content.blocks ?? []).map((b, i) => <Block key={b.key ?? i} block={b} />);
}