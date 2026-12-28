/**
 * Deterministic text-wrapping utility for PDF-safe SVG typography
 * ("Helvetica", Arial, sans-serif and "Times", Georgia, serif).
 */

export interface SvgWrapOptions {
  maxLines: number;
  fontWeight?: number;
  isSerif?: boolean;
  letterSpacing?: number;
}

function estimateCharFactor(ch: string, isSerif: boolean): number {
  if (ch === ' ') return 0.28;
  if ('ilI1.,:;\'|!`'.includes(ch)) return isSerif ? 0.29 : 0.27;
  if ('fjt()[]{}'.includes(ch)) return 0.34;
  if ('r-"/\\'.includes(ch)) return 0.38;
  if ('sckvxyzJ?'.includes(ch)) return isSerif ? 0.47 : 0.5;
  if ('abdeghnopqu023456789$#&'.includes(ch)) return isSerif ? 0.51 : 0.56;
  if ('mwMW@%'.includes(ch)) return isSerif ? 0.78 : 0.84;
  if (ch >= 'A' && ch <= 'Z') return isSerif ? 0.66 : 0.68;
  return 0.55;
}

export function estimateSvgTextWidth(
  text: string,
  fontSizePt: number,
  fontWeight = 400,
  isSerif = false,
  letterSpacing = 0
): number {
  const weightScale = fontWeight >= 700 ? 1.055 : fontWeight >= 600 ? 1.03 : 1;
  let width = 0;
  for (let i = 0; i < text.length; i += 1) {
    width += estimateCharFactor(text[i], isSerif) * fontSizePt * weightScale;
    if (i > 0 && letterSpacing !== 0) {
      width += letterSpacing;
    }
  }
  return width;
}

function truncateLineWithEllipsis(
  line: string,
  maxWidthPt: number,
  fontSizePt: number,
  fontWeight: number,
  isSerif: boolean,
  letterSpacing: number
): string {
  const trimmed = line.trimEnd();
  if (
    estimateSvgTextWidth(trimmed, fontSizePt, fontWeight, isSerif, letterSpacing) <=
    maxWidthPt
  ) {
    return trimmed;
  }
  let candidate = trimmed;
  while (
    candidate.length > 1 &&
    estimateSvgTextWidth(`${candidate}…`, fontSizePt, fontWeight, isSerif, letterSpacing) >
      maxWidthPt
  ) {
    candidate = candidate.slice(0, -1).trimEnd();
  }
  return `${candidate}…`;
}

export function wrapSvgText(
  rawText: string,
  maxWidthPt: number,
  fontSizePt: number,
  options: SvgWrapOptions
): string[] {
  const {
    maxLines,
    fontWeight = 400,
    isSerif = false,
    letterSpacing = 0,
  } = options;

  const normalized = rawText.replace(/\r\n/g, '\n').trim();
  if (!normalized || maxLines <= 0) {
    return [];
  }

  const paragraphs = normalized.split('\n');
  const lines: string[] = [];
  let overflowed = false;

  for (let pIdx = 0; pIdx < paragraphs.length; pIdx += 1) {
    const words = paragraphs[pIdx].trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      continue;
    }

    let current = '';
    for (let wIdx = 0; wIdx < words.length; wIdx += 1) {
      const word = words[wIdx];
      const next = current ? `${current} ${word}` : word;
      const nextWidth = estimateSvgTextWidth(
        next,
        fontSizePt,
        fontWeight,
        isSerif,
        letterSpacing
      );

      if (nextWidth <= maxWidthPt || !current) {
        current = next;
      } else {
        if (lines.length < maxLines - 1) {
          lines.push(current);
          current = word;
        } else {
          // Last allowed line: append remaining words to trigger clean ellipsis truncation
          const remainder = words.slice(wIdx).join(' ');
          lines.push(
            truncateLineWithEllipsis(
              `${current} ${remainder}`,
              maxWidthPt,
              fontSizePt,
              fontWeight,
              isSerif,
              letterSpacing
            )
          );
          overflowed = true;
          current = '';
          break;
        }
      }
    }

    if (overflowed) {
      break;
    }

    if (current) {
      if (lines.length < maxLines - 1) {
        lines.push(current);
      } else {
        const hasMoreParagraphs = paragraphs
          .slice(pIdx + 1)
          .some((part) => part.trim().length > 0);
        const finalCandidate = hasMoreParagraphs ? `${current}…` : current;
        lines.push(
          truncateLineWithEllipsis(
            finalCandidate,
            maxWidthPt,
            fontSizePt,
            fontWeight,
            isSerif,
            letterSpacing
          )
        );
        break;
      }
    }
  }

  return lines.slice(0, maxLines);
}
