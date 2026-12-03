const countFormatter = new Intl.NumberFormat('en-US');

export const formatCount = (count: number): string => countFormatter.format(count);
