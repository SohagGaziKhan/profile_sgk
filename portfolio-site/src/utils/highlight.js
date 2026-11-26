// Tiny dependency-free syntax highlighter for code blocks (JS/TS, Python, Bash, JSON, CSS/HTML-ish).
const KEYWORDS = new Set(('const let var function return if else for while do switch case break continue new class extends import from export default async await try catch finally throw typeof instanceof in of null undefined true false this super ' +
  'def lambda pass None True False and or not is elif with as yield raise global nonlocal del self ' +
  'echo sudo cd ls cat grep chmod chown docker git npm npx fi then done esac select where from join ').split(' '));

const escapeHtml = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const TOKEN = /(\/\/[^\n]*|#[^\n]*|\/\*[\s\S]*?\*\/)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|`(?:\\.|[^`\\])*`)|(\b\d+(?:\.\d+)?\b)|(\b[A-Za-z_$][\w$]*\b)/g;

export function highlightCode(code) {
  let out = '';
  let last = 0;
  code.replace(TOKEN, (match, comment, string, number, word, index) => {
    out += escapeHtml(code.slice(last, index));
    last = index + match.length;
    if (comment) out += `<span class="tok-comment">${escapeHtml(match)}</span>`;
    else if (string) out += `<span class="tok-string">${escapeHtml(match)}</span>`;
    else if (number) out += `<span class="tok-number">${match}</span>`;
    else if (word && KEYWORDS.has(word)) out += `<span class="tok-keyword">${match}</span>`;
    else out += escapeHtml(match);
    return match;
  });
  return out + escapeHtml(code.slice(last));
}
