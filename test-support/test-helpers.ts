const EM_DASH_CODE_POINT = 0x2014;

export const EM_DASH = String.fromCodePoint(EM_DASH_CODE_POINT);

export const toClasses = (value: string | undefined): string[] => (value ?? '').split(' ');
