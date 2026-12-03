export const LEGACY_CLASS_PATTERNS: RegExp[] = [
  /(?<![\w-])bg-black(?:\/[\w.]+)?(?![\w-])/g,
  /(?<![\w-])text-white(?:\/[\w.]+)?(?![\w-])/g,
  /(?<![\w-])text-black(?:\/[\w.]+)?(?![\w-])/g,
  /(?<![\w-])bg-white\/[\w.]+(?![\w-])/g,
  /(?<![\w-])border-white\/[\w.]+(?![\w-])/g,
  /(?<![\w-])decoration-white\/[\w.]+(?![\w-])/g,
  /(?<![\w-])ring-white\/[\w.]+(?![\w-])/g,
  /(?<![\w-])divide-white\/[\w.]+(?![\w-])/g,
  /(?<![\w-])from-black(?:\/[\w.]+)?(?![\w-])/g,
  /(?<![\w-])to-black(?:\/[\w.]+)?(?![\w-])/g,
];

export const findLegacyClasses = (source: string): string[] =>
  LEGACY_CLASS_PATTERNS.flatMap((pattern) =>
    [...source.matchAll(pattern)].map((match) => ({
      className: match[0],
      index: match.index ?? 0,
    })),
  )
    .sort((first, second) => first.index - second.index)
    .map((match) => match.className);
