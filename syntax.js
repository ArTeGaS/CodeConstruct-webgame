// CodeConstruct · ArTeGaS/CodeConstruct-webgame @ 70216e9. Спільна підсвітка та утиліти.
'use strict';
const PY_KEYWORDS = new Set([
  "False", "None", "True", "and", "as", "assert", "async", "await", "break", "case", "class",
  "continue", "def", "del", "elif", "else", "except", "finally", "for", "from", "global",
  "if", "import", "in", "is", "lambda", "match", "nonlocal", "not", "or", "pass", "raise",
  "return", "try", "while", "with", "yield"
]);
const PY_BUILTINS = new Set([
  "input", "print", "int", "float", "str", "bool", "len", "range", "sum", "min", "max", "abs",
  "round", "list", "dict", "set", "tuple", "enumerate", "zip", "sorted", "reversed", "map",
  "filter", "any", "all"
]);

function highlightPythonLine(text) {
  const tokenPattern =
    /#[^\n]*|(?:\b[furbFURB]{0,4})?(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b|==|!=|<=|>=|\+=|-=|\*=|\/=|%=|\/\/=|\*\*=|->|[+\-*/%<>=:()[\]{},.]|\S/gu;

  let html = "";
  let lastIndex = 0;
  let match;

  while ((match = tokenPattern.exec(text)) !== null) {
    const token = match[0];
    const start = match.index;
    const end = start + token.length;

    if (start > lastIndex) {
      html += escapeHtml(text.slice(lastIndex, start));
    }

    let cls = "";
    if (token.startsWith("#")) {
      cls = "py-token-comment";
    } else if (/^(?:[furbFURB]{0,4})?(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')$/u.test(token)) {
      cls = "py-token-string";
    } else if (/^\d+(?:\.\d+)?$/u.test(token)) {
      cls = "py-token-number";
    } else if (/^[A-Za-z_][A-Za-z0-9_]*$/u.test(token)) {
      if (PY_KEYWORDS.has(token)) {
        cls = "py-token-keyword";
      } else if (PY_BUILTINS.has(token)) {
        cls = "py-token-builtin";
      } else if (isFunctionCallAt(text, end)) {
        cls = "py-token-function";
      }
    } else if (/^(==|!=|<=|>=|\+=|-=|\*=|\/=|%=|\/\/=|\*\*=|->|[+\-*/%<>=:])$/u.test(token)) {
      cls = "py-token-operator";
    }

    if (token === ".") html += "<wbr>";
    html += cls ? `<span class="${cls}">${escapeHtml(token)}</span>` : escapeHtml(token);
    if (token === "(") html += "<wbr>";
    lastIndex = end;
  }

  if (lastIndex < text.length) {
    html += escapeHtml(text.slice(lastIndex));
  }

  return html;
}

function isFunctionCallAt(text, fromIndex) {
  const tail = text.slice(fromIndex);
  return /^\s*\(/u.test(tail);
}

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}


function shuffle(arr) {
  const array = arr.slice();
  for (let i = array.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [array[i], array[j]] = [array[j], array[i]];
  }
  return array;
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}
