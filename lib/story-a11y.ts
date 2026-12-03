const FIRST_STEP = 0;
const ONE_BASED_OFFSET = 1;

export const STORY_NAV_LABELS = {
  group: 'Slide controls',
  previous: 'Previous slide',
  next: 'Next slide',
};

export function getStoryLabel(year: number): string {
  return `Your ${year} wrap`;
}

export function getSlidePositionLabel(step: number, lastStep: number): string {
  return `Slide ${step + ONE_BASED_OFFSET} of ${lastStep + ONE_BASED_OFFSET}`;
}

export function isFirstSlide(step: number): boolean {
  return step <= FIRST_STEP;
}

export function isLastSlide(step: number, lastStep: number): boolean {
  return step >= lastStep;
}
