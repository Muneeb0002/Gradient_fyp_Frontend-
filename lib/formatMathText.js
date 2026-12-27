const SUPERSCRIPTS = {
  "0": "⁰",
  "1": "¹",
  "2": "²",
  "3": "³",
  "4": "⁴",
  "5": "⁵",
  "6": "⁶",
  "7": "⁷",
  "8": "⁸",
  "9": "⁹",
  "⁰": "⁰",
  "¹": "¹",
  "²": "²",
  "³": "³",
  "⁴": "⁴",
  "⁵": "⁵",
  "⁶": "⁶",
  "⁷": "⁷",
  "⁸": "⁸",
  "⁹": "⁹",
  "+": "⁺",
  "-": "⁻",
  "=": "⁼",
  "(": "⁽",
  ")": "⁾",
  n: "ⁿ",
  i: "ⁱ",
  "ⁿ": "ⁿ",
  "ⁱ": "ⁱ",
};

const SUBSCRIPTS = {
  "0": "₀",
  "1": "₁",
  "2": "₂",
  "3": "₃",
  "4": "₄",
  "5": "₅",
  "6": "₆",
  "7": "₇",
  "8": "₈",
  "9": "₉",
  "+": "₊",
  "-": "₋",
  "=": "₌",
  "(": "₍",
  ")": "₎",
};

const BLACKBOARD = {
  Q: "ℚ",
  R: "ℝ",
  Z: "ℤ",
  N: "ℕ",
  C: "ℂ",
};

const COMMAND_SYMBOLS = [
  [/\\displaystyle\s*/g, ""],
  [/\\left\s*/g, ""],
  [/\\right\s*/g, ""],
  [/\\dots|\\ldots|\\cdots/g, "…"],
  [/\\vdots/g, "⋮"],
  [/\\ddots/g, "⋱"],
  [/\\sum/g, "∑"],
  [/\\prod/g, "∏"],
  [/\\int/g, "∫"],
  [/\\infty/g, "∞"],
  [/\\pi/g, "π"],
  [/\\theta/g, "θ"],
  [/\\alpha/g, "α"],
  [/\\beta/g, "β"],
  [/\\gamma/g, "γ"],
  [/\\delta/g, "δ"],
  [/\\lambda/g, "λ"],
  [/\\sigma/g, "σ"],
  [/\\omega/g, "ω"],
  [/\\partial/g, "∂"],
  [/\\nabla/g, "∇"],
  [/\\times/g, "×"],
  [/\\cdot/g, "·"],
  [/\\div/g, "÷"],
  [/\\pm/g, "±"],
  [/\\mp/g, "∓"],
  [/\\leq|\\le(?![a-zA-Z])/g, "≤"],
  [/\\geq|\\ge(?![a-zA-Z])/g, "≥"],
  [/\\neq|\\ne(?![a-zA-Z])/g, "≠"],
  [/\\approx/g, "≈"],
  [/\\equiv/g, "≡"],
  [/\\iff/g, "⇔"],
  [/\\implies/g, "⇒"],
  [/\\rightarrow|\\to(?![a-zA-Z])/g, "→"],
  [/\\leftarrow/g, "←"],
  [/\\degree|\^\\circ/g, "°"],
  [/\\in(?![a-zA-Z])/g, "∈"],
  [/\\notin(?![a-zA-Z])/g, "∉"],
  [/\\subset/g, "⊂"],
  [/\\cup/g, "∪"],
  [/\\cap/g, "∩"],
  [/\\forall/g, "∀"],
  [/\\exists/g, "∃"],
  [/\\ln(?![a-zA-Z])/g, "ln"],
  [/\\log(?![a-zA-Z])/g, "log"],
  [/\\det(?![a-zA-Z])/g, "det"],
  [/\\sin(?![a-zA-Z])/g, "sin"],
  [/\\cos(?![a-zA-Z])/g, "cos"],
  [/\\tan(?![a-zA-Z])/g, "tan"],
  [/\\lim(?![a-zA-Z])/g, "lim"],
];

function toUnicodeScript(value, map, prefix) {
  const chars = [...value];
  if (chars.length > 0 && chars.every((ch) => map[ch])) {
    return chars.map((ch) => map[ch]).join("");
  }
  return `${prefix}${value.length > 1 ? `(${value})` : value}`;
}

function replaceBalancedCommand(input, command, transform) {
  let result = input;
  const token = `\\${command}`;
  let guard = 0;

  while (guard < 25) {
    guard += 1;
    const idx = result.indexOf(token);
    if (idx === -1) break;

    let cursor = idx + token.length;
    while (cursor < result.length && result[cursor] === " ") cursor += 1;
    if (result[cursor] !== "{") break;

    const readGroup = (start) => {
      if (result[start] !== "{") return null;
      let depth = 0;
      for (let i = start; i < result.length; i += 1) {
        if (result[i] === "{") depth += 1;
        else if (result[i] === "}") {
          depth -= 1;
          if (depth === 0) {
            return { text: result.slice(start + 1, i), next: i + 1 };
          }
        }
      }
      return null;
    };

    const transformed = transform(readGroup, cursor);
    if (!transformed) break;

    result =
      result.slice(0, idx) + transformed.text + result.slice(transformed.next);
  }

  return result;
}

/**
 * Convert raw LaTeX math delimiters/commands into readable Unicode text.
 */
export function formatMathText(raw) {
  if (typeof raw !== "string" || !raw) return raw ?? "";

  let text = raw
    .replace(/\\\(|\\\)|\\\[|\\\]/g, "")
    .replace(/\$\$([\s\S]*?)\$\$/g, "$1")
    .replace(/\$([^$]+)\$/g, "$1");

  text = replaceBalancedCommand(text, "frac", (readGroup, cursor) => {
    const num = readGroup(cursor);
    if (!num) return null;
    let nextCursor = num.next;
    while (nextCursor < text.length && text[nextCursor] === " ") {
      nextCursor += 1;
    }
    const den = readGroup(nextCursor);
    if (!den) return null;

    const numPart = num.text.includes(" ") || num.text.includes("+") || num.text.includes("-")
      ? `(${num.text})`
      : num.text;
    const denPart = den.text.includes(" ") || den.text.includes("+") || den.text.includes("-")
      ? `(${den.text})`
      : den.text;

    return { text: `${numPart}/${denPart}`, next: den.next };
  });

  text = replaceBalancedCommand(text, "sqrt", (readGroup, cursor) => {
    const inner = readGroup(cursor);
    if (!inner) return null;
    return { text: `√(${inner.text})`, next: inner.next };
  });

  text = text.replace(/\\mathbb\{([A-Z])\}/g, (_, letter) => BLACKBOARD[letter] || letter);
  text = text.replace(/\\(?:text|mathrm|mathbf)\{([^}]*)\}/g, "$1");

  for (const [pattern, replacement] of COMMAND_SYMBOLS) {
    text = text.replace(pattern, replacement);
  }

  text = text.replace(/\^\{([^}]*)\}/g, (_, exp) =>
    toUnicodeScript(exp.trim(), SUPERSCRIPTS, "^")
  );
  text = text.replace(/\^\(([^()]*)\)/g, (_, exp) =>
    toUnicodeScript(exp.trim(), SUPERSCRIPTS, "^")
  );
  text = text.replace(/_\{([^}]*)\}/g, (_, sub) =>
    toUnicodeScript(sub.trim(), SUBSCRIPTS, "_")
  );
  text = text.replace(/\blim_\(([^)]*)\)/g, "lim ($1)");
  text = text.replace(/_\(([^)]*)\)/g, "($1)");
  // Strip any remaining unknown LaTeX backslash command prefix (e.g. \foo -> foo)
  text = text.replace(/\\([a-zA-Z]+)/g, "$1");

  return text.replace(/[ \t]{2,}/g, " ").trim();
}
