const HEX_PATTERN = /^#([0-9a-f]{6})$/i;
const CHANNEL_MAX = 255;
const HEX_RADIX = 16;
const HEX_CHANNEL_WIDTH = 2;
const SRGB_LINEAR_THRESHOLD = 0.03928;
const SRGB_LINEAR_DIVISOR = 12.92;
const SRGB_GAMMA_OFFSET = 0.055;
const SRGB_GAMMA_DIVISOR = 1.055;
const SRGB_GAMMA_EXPONENT = 2.4;
const LUMINANCE_WEIGHTS = [0.2126, 0.7152, 0.0722];
const CONTRAST_OFFSET = 0.05;

type TRgb = [number, number, number];

const parseHex = (hex: string): TRgb => {
  const match = HEX_PATTERN.exec(hex);
  if (!match) throw new Error(`Invalid hex color: ${hex}`);
  const digits = match[1];
  return [0, 2, 4].map(start =>
    parseInt(digits.slice(start, start + HEX_CHANNEL_WIDTH), HEX_RADIX),
  ) as TRgb;
};

const toLinear = (channel: number): number => {
  const scaled = channel / CHANNEL_MAX;
  return scaled <= SRGB_LINEAR_THRESHOLD
    ? scaled / SRGB_LINEAR_DIVISOR
    : ((scaled + SRGB_GAMMA_OFFSET) / SRGB_GAMMA_DIVISOR) ** SRGB_GAMMA_EXPONENT;
};

const getRelativeLuminance = (hex: string): number =>
  parseHex(hex).reduce(
    (sum, channel, index) => sum + toLinear(channel) * LUMINANCE_WEIGHTS[index],
    0,
  );

export const getContrastRatio = (foreground: string, background: string): number => {
  const first = getRelativeLuminance(foreground);
  const second = getRelativeLuminance(background);
  const lighter = Math.max(first, second);
  const darker = Math.min(first, second);
  return (lighter + CONTRAST_OFFSET) / (darker + CONTRAST_OFFSET);
};

const toHexChannel = (value: number): string =>
  value.toString(HEX_RADIX).toUpperCase().padStart(HEX_CHANNEL_WIDTH, '0');

export const blendHex = (foreground: string, background: string, alpha: number): string => {
  const front = parseHex(foreground);
  const back = parseHex(background);
  const channels = front.map((channel, index) =>
    Math.floor(channel * alpha + back[index] * (1 - alpha) + 0.5),
  );
  return `#${channels.map(toHexChannel).join('')}`;
};
