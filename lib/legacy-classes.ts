export const LEGACY_CLASS_PATTERNS: RegExp[] = [
  /(?<![\w-])bg-black(?:\/(?:\[[\w.]+\]|[\w.]+))?(?![\w-])/,
  /(?<![\w-])text-white(?:\/(?:\[[\w.]+\]|[\w.]+))?(?![\w-])/,
  /(?<![\w-])text-black(?:\/(?:\[[\w.]+\]|[\w.]+))?(?![\w-])/,
  /(?<![\w-])bg-white\/(?:\[[\w.]+\]|[\w.]+)(?![\w-])/,
  /(?<![\w-])border-white\/(?:\[[\w.]+\]|[\w.]+)(?![\w-])/,
  /(?<![\w-])decoration-white\/(?:\[[\w.]+\]|[\w.]+)(?![\w-])/,
  /(?<![\w-])ring-white\/(?:\[[\w.]+\]|[\w.]+)(?![\w-])/,
  /(?<![\w-])divide-white\/(?:\[[\w.]+\]|[\w.]+)(?![\w-])/,
  /(?<![\w-])from-black(?:\/(?:\[[\w.]+\]|[\w.]+))?(?![\w-])/,
  /(?<![\w-])to-black(?:\/(?:\[[\w.]+\]|[\w.]+))?(?![\w-])/,
];

const GLOBAL_FLAG = 'g';

export const findLegacyClasses = (source: string): string[] =>
  LEGACY_CLASS_PATTERNS.flatMap((pattern) =>
    [...source.matchAll(new RegExp(pattern.source, GLOBAL_FLAG))].map((match) => ({
      className: match[0],
      index: match.index ?? 0,
    })),
  )
    .sort((first, second) => first.index - second.index)
    .map((match) => match.className);
