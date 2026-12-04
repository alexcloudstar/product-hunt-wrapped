import type { ReactNode } from 'react';

import LaunchList from '@/components/LaunchList';
import YearCard from '@/components/YearCard';
import YearTabs from '@/components/YearTabs';
import { PAST_YEARS_LABEL } from '@/lib/styles/profile-ui';
import { shouldShowYearTabs, type TYearCardModel } from '@/lib/profile-view';
import {
  getMobileVisibilityClass,
  getPastCardVariant,
  type TYearCardVariant,
} from '@/lib/styles/year-card-layout';
import { getYearCardScopeProps } from '@/lib/year-card-persona';

type TYearsPanelProps = {
  models: TYearCardModel[];
  selectedYear: number;
  onSelectYear: (year: number) => void;
  pastVariant: TYearCardVariant;
  renderAction?: (model: TYearCardModel) => ReactNode;
};

const PANEL_CLASS = 'order-2 flex flex-col lg:order-none lg:gap-6';
const PAST_YEARS_HEADING_CLASS =
  'mb-3 hidden text-micro font-black uppercase tracking-eyebrow lg:block text-persona-muted';
const PAST_YEARS_GRID_CLASS = 'grid gap-5 lg:grid-cols-2';

const renderLaunchList = ({ summary, launchRows }: TYearCardModel) => (
  <LaunchList key={summary.year} year={summary.year} rows={launchRows ?? []} />
);

const YearsPanel = ({
  models,
  selectedYear,
  onSelectYear,
  pastVariant,
  renderAction,
}: TYearsPanelProps) => {
  const [featuredModel, ...pastModels] = models;
  const tabModel = models.find(model => model.summary.year === selectedYear) ?? featuredModel;
  const pastCardVariant = getPastCardVariant(pastVariant);

  return (
    <section className={PANEL_CLASS}>
      {shouldShowYearTabs(models.length) && (
        <div className='lg:hidden' {...getYearCardScopeProps(tabModel)}>
          <YearTabs
            years={models.map(model => model.summary.year)}
            selectedYear={tabModel.summary.year}
            onSelect={onSelectYear}
          />
        </div>
      )}

      <div className={getMobileVisibilityClass(tabModel === featuredModel)}>
        <YearCard
          model={featuredModel}
          variant='full'
          action={renderAction?.(featuredModel)}
          launchList={renderLaunchList(featuredModel)}
        />
      </div>

      {pastModels.length > 0 && (
        <div>
          <h2 className={PAST_YEARS_HEADING_CLASS}>{PAST_YEARS_LABEL}</h2>
          <div className={PAST_YEARS_GRID_CLASS}>
            {pastModels.map(model => (
              <div
                key={model.summary.year}
                className={getMobileVisibilityClass(model === tabModel)}
              >
                <YearCard
                  model={model}
                  variant={pastCardVariant}
                  action={renderAction?.(model)}
                  launchList={renderLaunchList(model)}
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
};

export default YearsPanel;
