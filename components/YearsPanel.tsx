import { useState } from 'react';
import type { ReactNode } from 'react';

import LaunchList from '@/components/LaunchList';
import YearCard, { type YearCardVariant } from '@/components/YearCard';
import YearTabs from '@/components/YearTabs';
import { PAST_YEARS_LABEL } from '@/lib/profile-ui';
import { shouldShowYearTabs, type YearCardModel } from '@/lib/profile-view';

type TYearsPanelProps = {
  models: YearCardModel[];
  initialYear: number;
  pastVariant: YearCardVariant;
  renderAction?: (model: YearCardModel) => ReactNode;
};

const renderLaunchList = ({ summary, launchRows }: YearCardModel) => (
  <LaunchList key={summary.year} year={summary.year} rows={launchRows ?? []} />
);

const YearsPanel = ({
  models,
  initialYear,
  pastVariant,
  renderAction,
}: TYearsPanelProps) => {
  const [tabYear, setTabYear] = useState(initialYear);
  const [featuredModel, ...pastModels] = models;
  const tabModel =
    models.find(model => model.summary.year === tabYear) ?? featuredModel;

  return (
    <section className='order-2 lg:order-none'>
      <div className='lg:hidden'>
        {shouldShowYearTabs(models.length) && (
          <YearTabs
            years={models.map(model => model.summary.year)}
            selectedYear={tabModel.summary.year}
            onSelect={setTabYear}
          />
        )}
        <YearCard
          model={tabModel}
          variant='full'
          action={renderAction?.(tabModel)}
          launchList={renderLaunchList(tabModel)}
        />
      </div>

      <div className='hidden lg:flex lg:flex-col lg:gap-[18px]'>
        <YearCard
          model={featuredModel}
          variant='full'
          action={renderAction?.(featuredModel)}
          launchList={renderLaunchList(featuredModel)}
        />
        {pastModels.length > 0 && (
          <div>
            <h2 className='mb-2.5 text-[9px] font-black uppercase tracking-[0.3em] text-white/30'>
              {PAST_YEARS_LABEL}
            </h2>
            <div className='grid grid-cols-2 gap-3.5'>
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
