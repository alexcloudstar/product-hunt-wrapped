import type { ReactNode } from 'react';

import LaunchList from '@/components/LaunchList';
import YearCard, { type YearCardVariant } from '@/components/YearCard';
import YearTabs from '@/components/YearTabs';
import { getPersonaDataProps } from '@/lib/persona-theme';
import { SECONDARY_TEXT_CLASS } from '@/lib/profile-styles';
import { PAST_YEARS_LABEL } from '@/lib/profile-ui';
import { shouldShowYearTabs, type YearCardModel } from '@/lib/profile-view';
import { cn } from '@/lib/utils';
import { getYearCardPersona } from '@/lib/year-card-persona';

type TYearsPanelProps = {
  models: YearCardModel[];
  selectedYear: number;
  onSelectYear: (year: number) => void;
  pastVariant: YearCardVariant;
  renderAction?: (model: YearCardModel) => ReactNode;
};

const renderLaunchList = ({ summary, launchRows }: YearCardModel) => (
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
  const tabModel =
    models.find(model => model.summary.year === selectedYear) ?? featuredModel;

  return (
    <section className='order-2 lg:order-none'>
      <div className='lg:hidden' {...getPersonaDataProps(getYearCardPersona(tabModel))}>
        {shouldShowYearTabs(models.length) && (
          <YearTabs
            years={models.map(model => model.summary.year)}
            selectedYear={tabModel.summary.year}
            onSelect={onSelectYear}
          />
        )}
        <YearCard
          model={tabModel}
          variant='full'
          action={renderAction?.(tabModel)}
          launchList={renderLaunchList(tabModel)}
        />
      </div>

      <div className='hidden lg:flex lg:flex-col lg:gap-6'>
        <YearCard
          model={featuredModel}
          variant='full'
          action={renderAction?.(featuredModel)}
          launchList={renderLaunchList(featuredModel)}
        />
        {pastModels.length > 0 && (
          <div>
            <h2
              className={cn(
                'mb-3 text-[9px] font-black uppercase tracking-[0.3em]',
                SECONDARY_TEXT_CLASS
              )}
            >
              {PAST_YEARS_LABEL}
            </h2>
            <div className='grid grid-cols-2 gap-5'>
              {pastModels.map(model => (
                <YearCard
                  key={model.summary.year}
                  model={model}
                  variant={pastVariant}
                  action={renderAction?.(model)}
                  launchList={renderLaunchList(model)}
                />
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

export default YearsPanel;
