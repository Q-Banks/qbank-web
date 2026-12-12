// src/utils/parseQuestion.jsx

import React from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

const MATH_RE = /\$\$[\s\S]+?\$\$|\$[^$\n]+?\$/g;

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

  if (!tex) return null;

  let html;
  try {
    html = katex.renderToString(tex, {
      displayMode: display,
      output: 'html',
      throwOnError: true,
    });
  } catch {
    return (
      <span
        style={{
          color: '#c00',
          overflowWrap: 'anywhere',
          wordBreak: 'break-word',
        }}
      >
        {src}
      </span>
    );
  }

  return (
    <span
      style={{
        display: display ? 'block' : 'inline-block',
        maxWidth: '100%',
        overflowX: 'auto',
        overflowY: 'hidden',
        verticalAlign: 'middle',
      }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

function Block({ block }) {
  const rawText = block.text ?? '';
  if (!rawText.trim()) return null;

  // $\ বা ফাঁকা $ $ এর মতো broken delimiter পরিষ্কার করা
  const text = rawText.replace(/\$\s*\\\s*\$/g, ' ').replace(/\$\s+\$/g, ' ');

  const ranges = block.inlineStyleRanges ?? [];
  const stylesAt = (i) =>
    ranges.filter((r) => i >= r.offset && i < r.offset + r.length).map((r) => r.style);
  const sig = (i) => stylesAt(i).slice().sort().join('|');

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
      out.push(
        <span
          key={`${pi}m`}
          style={{
            maxWidth: '100%',
            overflowWrap: 'anywhere',
            ...cssFor(stylesAt(p.start)),
          }}
        >
          <Math_ src={p.src} />
        </span>
      );
      return;
    }

    let segStart = p.start;
    for (let i = p.start + 1; i <= p.end; i++) {
      if (i === p.end || sig(i) !== sig(segStart)) {
        out.push(
          <span
            key={`${pi}t${segStart}`}
            style={{
              whiteSpace: 'pre-wrap',
              overflowWrap: 'anywhere',
              wordBreak: 'break-word',
              ...cssFor(stylesAt(segStart)),
            }}
          >
            {text.slice(segStart, i)}
          </span>
        );
        segStart = i;
      }
    }
  });

  return (
    <div
      style={{
        minWidth: 0,
        maxWidth: '100%',
        overflowWrap: 'anywhere',
        wordBreak: 'break-word',
        ...(block.data?.['text-align'] ? { textAlign: block.data['text-align'] } : {}),
      }}
    >
      {out}
    </div>
  );
}

export function renderDraft(content) {
  if (content == null) return null;
  if (typeof content === 'string') {
    return <Block block={{ text: content, inlineStyleRanges: [] }} />;
  }
  return (content.blocks ?? []).map((b, i) => <Block key={b.key ?? i} block={b} />);
}