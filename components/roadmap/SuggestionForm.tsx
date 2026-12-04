'use client';

import { Loader2, Plus } from 'lucide-react';
import { useId, useState, useTransition, type ChangeEvent, type FormEvent } from 'react';

import { submitSuggestion } from '@/app/actions/submitSuggestion';
import {
  SUGGESTION_INPUT_LABEL,
  SUGGESTION_PENDING_PLACEHOLDER,
  SUGGESTION_PLACEHOLDER,
  SUGGESTION_REVIEW_NOTE,
  SUGGESTION_SUBMIT_LABEL,
  SUGGESTION_SUBMITTING_LABEL,
} from '@/lib/copy/roadmap-copy';
import { validateSuggestionTitle } from '@/lib/roadmap-guard';
import {
  getSuggestionNotice,
  SUGGESTION_ACCEPTED_NOTICE,
  type TRoadmapNotice,
} from '@/lib/copy/roadmap-messages';
import {
  ROADMAP_ICON_SIZE_PX,
  SUBMIT_BUTTON_CLASS,
  SUBMIT_ICON_STROKE_WIDTH,
  SUBMIT_SPINNER_CLASS,
  SUGGESTION_CONTROLS_CLASS,
  SUGGESTION_FIELD_CLASS,
  SUGGESTION_FORM_CLASS,
  SUGGESTION_INPUT_CLASS,
  SUGGESTION_LABEL_CLASS,
  SUGGESTION_NOTE_CLASS,
  SUGGESTION_NOTICE_CLASS,
} from '@/lib/styles/roadmap-styles';
import { EYEBROW_CLASS } from '@/lib/styles/public-screen-styles';
import { FOCUS_RING_CLASS, getButtonClass } from '@/lib/styles/ui-styles';
import { cn } from '@/lib/utils';

import RoadmapNotice from './RoadmapNotice';

const SuggestionForm = () => {
  const inputId = useId();
  const [suggestion, setSuggestion] = useState('');
  const [notice, setNotice] = useState<TRoadmapNotice | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    setSuggestion(event.target.value);
    setNotice(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!suggestion || isPending) return;

    const validation = validateSuggestionTitle(suggestion);
    if (!validation.ok) {
      setNotice(getSuggestionNotice(validation.error));
      return;
    }

    setNotice(null);
    startTransition(async () => {
      try {
        const result = await submitSuggestion(validation.title);
        if (result.ok) {
          setSuggestion('');
          setNotice(SUGGESTION_ACCEPTED_NOTICE);
          return;
        }
        setNotice(getSuggestionNotice(result.error));
      } catch (error) {
        console.error('SUGGESTION_REQUEST_FAILED', error);
        setNotice(getSuggestionNotice('server_error'));
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className={SUGGESTION_FORM_CLASS}>
      <div className={SUGGESTION_FIELD_CLASS}>
        <label htmlFor={inputId} className={cn(SUGGESTION_LABEL_CLASS, EYEBROW_CLASS)}>
          {SUGGESTION_INPUT_LABEL}
        </label>
        <div className={SUGGESTION_CONTROLS_CLASS}>
          <input
            id={inputId}
            value={suggestion}
            onChange={handleChange}
            disabled={isPending}
            required
            className={cn(SUGGESTION_INPUT_CLASS, FOCUS_RING_CLASS)}
            placeholder={isPending ? SUGGESTION_PENDING_PLACEHOLDER : SUGGESTION_PLACEHOLDER}
          />
          <button
            type='submit'
            disabled={isPending}
            className={cn(getButtonClass('primary'), SUBMIT_BUTTON_CLASS)}
          >
            {isPending ? (
              <>
                <Loader2
                  className={SUBMIT_SPINNER_CLASS}
                  size={ROADMAP_ICON_SIZE_PX.md}
                  aria-hidden='true'
                />
                <span className='sr-only'>{SUGGESTION_SUBMITTING_LABEL}</span>
              </>
            ) : (
              <>
                <span>{SUGGESTION_SUBMIT_LABEL}</span>
                <Plus
                  size={ROADMAP_ICON_SIZE_PX.md}
                  strokeWidth={SUBMIT_ICON_STROKE_WIDTH}
                  aria-hidden='true'
                />
              </>
            )}
          </button>
        </div>
      </div>
      <RoadmapNotice notice={notice} className={SUGGESTION_NOTICE_CLASS} />
      <p className={SUGGESTION_NOTE_CLASS}>{SUGGESTION_REVIEW_NOTE}</p>
    </form>
  );
};

export default SuggestionForm;
