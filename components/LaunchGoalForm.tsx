import { useId, useState } from 'react';
import type { FormEvent } from 'react';

import { saveLaunchGoal } from '@/app/actions/saveLaunchGoal';
import {
  LAUNCH_GOAL_MAX,
  LAUNCH_GOAL_MESSAGES,
  LAUNCH_GOAL_MIN,
  getLaunchGoalFailure,
  getLaunchGoalPrompt,
  getSavedGoalLabel,
  parseLaunchGoalInput,
  type LaunchGoalFailure,
} from '@/lib/launch-goal';
import { PAGE_MUTED_TEXT_CLASS, STORY_ERROR_TEXT_CLASS } from '@/lib/story-styles';
import { NUMBER_INPUT_CLASS, TEXT_LINK_CLASS, getButtonClass } from '@/lib/ui-styles';
import { cn } from '@/lib/utils';

const SAVE_GOAL_LOG_MESSAGE = 'Save launch goal failed';
const SIGN_IN_LINK_LABEL = 'Sign in';
const GOAL_STEP = 1;
const EMPTY_DRAFT = '';

type TLaunchGoalFormProps = {
  goalYear: number;
  savedGoal: number | null;
  loginPath: string;
  onSaved: (goal: number) => void;
  className?: string;
};

const LaunchGoalForm = ({
  goalYear,
  savedGoal,
  loginPath,
  onSaved,
  className,
}: TLaunchGoalFormProps) => {
  const promptId = useId();
  const [draft, setDraft] = useState(savedGoal === null ? EMPTY_DRAFT : String(savedGoal));
  const [isEditing, setIsEditing] = useState(savedGoal === null);
  const [isSaving, setIsSaving] = useState(false);
  const [hasJustSaved, setHasJustSaved] = useState(false);
  const [failure, setFailure] = useState<LaunchGoalFailure | null>(null);
  const isShowingSaved = !isEditing && savedGoal !== null;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const goal = parseLaunchGoalInput(draft);
    if (goal === null) {
      setFailure(getLaunchGoalFailure('invalid_goal'));
      return;
    }

    setIsSaving(true);
    setFailure(null);
    try {
      const result = await saveLaunchGoal(goal);
      if (result.ok) {
        onSaved(result.goal);
        setHasJustSaved(true);
        setIsEditing(false);
      } else {
        setFailure(getLaunchGoalFailure(result.error));
      }
    } catch (error) {
      console.error(SAVE_GOAL_LOG_MESSAGE, error);
      setFailure(getLaunchGoalFailure('thrown'));
    } finally {
      setIsSaving(false);
    }
  };

  const startEditing = () => {
    setHasJustSaved(false);
    setFailure(null);
    setIsEditing(true);
  };

  return (
    <div className={cn('flex flex-col items-center text-center', className)}>
      {isShowingSaved ? (
        <div role='status' className='flex flex-col items-center gap-1'>
          {hasJustSaved && (
            <p className='text-sm font-black text-persona-ink'>{LAUNCH_GOAL_MESSAGES.saved}</p>
          )}
          <p className={cn('text-xs font-bold', PAGE_MUTED_TEXT_CLASS)}>
            {getSavedGoalLabel(goalYear, savedGoal)}
          </p>
          <button type='button' onClick={startEditing} className={TEXT_LINK_CLASS}>
            {LAUNCH_GOAL_MESSAGES.edit}
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className='flex flex-col items-center gap-2'>
          <p id={promptId} className={cn('text-xs font-bold', PAGE_MUTED_TEXT_CLASS)}>
            {getLaunchGoalPrompt(goalYear)}
          </p>
          <div className='flex items-center gap-2'>
            <input
              type='number'
              inputMode='numeric'
              min={LAUNCH_GOAL_MIN}
              max={LAUNCH_GOAL_MAX}
              step={GOAL_STEP}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              aria-labelledby={promptId}
              aria-invalid={failure !== null}
              className={NUMBER_INPUT_CLASS}
            />
            <button type='submit' disabled={isSaving} className={getButtonClass('primary')}>
              {isSaving ? LAUNCH_GOAL_MESSAGES.saving : LAUNCH_GOAL_MESSAGES.save}
            </button>
          </div>
        </form>
      )}
      <div
        role='alert'
        className={cn(
          'mt-2 text-xs font-bold',
          STORY_ERROR_TEXT_CLASS,
          failure === null && 'sr-only'
        )}
      >
        {failure && (
          <>
            {failure.message}
            {failure.needsSignIn && (
              <>
                {' '}
                <a
                  href={loginPath}
                  className='inline-flex items-center py-1 underline underline-offset-4'
                >
                  {SIGN_IN_LINK_LABEL}
                </a>
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default LaunchGoalForm;
