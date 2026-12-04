'use client';

import { motion } from 'framer-motion';
import { ArrowLeft, Plus, Loader2 } from 'lucide-react';
import { useState, useTransition, useEffect, useId } from 'react';
import Link from 'next/link';
import { submitSuggestion } from '@/app/actions/submit-suggestion';
import { addUpvote } from '@/app/actions/add-upvote';
import UpvoteBox from '@/components/ui/UpvoteBox';
import {
  ACCENT_HIGHLIGHT_CLASS,
  DIVIDER_CLASS,
  EYEBROW_CLASS,
  PUBLIC_SCREEN_CLASS,
  SECONDARY_TEXT_CLASS,
} from '@/lib/public-screen-styles';
import { getRoadmapIntro, type RoadmapSuggestion } from '@/lib/roadmap';
import { validateSuggestionTitle } from '@/lib/roadmap-guard';
import {
  getSuggestionNotice,
  getVoteNotice,
  SUGGESTION_ACCEPTED_NOTICE,
  type RoadmapNotice as Notice,
} from '@/lib/roadmap-messages';
import {
  RANK_ROW_BODY_CLASS,
  getRankRowClass,
} from '@/lib/ui-block-styles';
import { FOCUS_RING_CLASS, getButtonClass } from '@/lib/ui-styles';
import { cn } from '@/lib/utils';
import RoadmapNotice from './RoadmapNotice';

const SUBMIT_BUTTON_CLASS =
  'w-full sm:absolute sm:right-2 sm:top-1/2 sm:w-auto sm:-translate-y-1/2';
const VOTE_BUTTON_CLASS = cn(
  'shrink-0 rounded-upvote transition-transform enabled:hover:-translate-y-0.5 active:scale-95 disabled:cursor-default',
  FOCUS_RING_CLASS
);
const SUBMIT_ICON_SIZE = 16;
const SUGGESTION_INPUT_CLASS =
  'w-full min-w-0 rounded-xl border border-persona-ink/15 bg-white p-4 text-base font-semibold text-persona-ink transition-all placeholder:text-persona-ink/70 disabled:opacity-50 sm:pr-36 sm:text-lg';
const IDEA_INDEX_CLASS = cn('w-7 shrink-0 text-sm font-extrabold tabular-nums', SECONDARY_TEXT_CLASS);
const IDEA_TITLE_CLASS = 'text-sm font-bold leading-snug text-persona-ink wrap-anywhere sm:text-base';
const IDEA_META_CLASS = 'mt-1.5 flex flex-wrap items-center gap-2';
const IDEA_STATUS_CLASS =
  'rounded-full bg-persona-tint px-2 py-0.5 text-caption font-bold text-persona-ink';
const IDEA_CODE_CLASS = cn('text-caption font-semibold uppercase tracking-widest', SECONDARY_TEXT_CLASS);
const SUBMITTING_LABEL = 'Submitting';
const UPVOTE_LABEL_PREFIX = 'Upvote';
const VOTES_LABEL = 'Confirmed_Votes';
const VOTE_STORAGE_KEY = 'user_votes';

type VoteNotice = { id: string; notice: Notice };

export default function Roadmap({
  initialFeatures,
}: {
  initialFeatures: RoadmapSuggestion[];
}) {
  const suggestionInputId = useId();
  const [suggestion, setSuggestion] = useState('');
  const [isPending, startTransition] = useTransition();

  const [suggestionNotice, setSuggestionNotice] = useState<Notice | null>(null);
  const [votedIds, setVotedIds] = useState<string[]>([]);
  const [pendingVoteId, setPendingVoteId] = useState<string | null>(null);
  const [voteNotice, setVoteNotice] = useState<VoteNotice | null>(null);

  useEffect(() => {
    const syncStorage = () => {
      const savedVotes = localStorage.getItem(VOTE_STORAGE_KEY);
      if (savedVotes) {
        try {
          const parsed = JSON.parse(savedVotes);

          setVotedIds(parsed);
        } catch {
          console.error('STORAGE_SYNC_ERROR');
        }
      }
    };

    syncStorage();
  }, []);

  const handleAddFeature = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!suggestion || isPending) return;

    const validation = validateSuggestionTitle(suggestion);
    if (!validation.ok) {
      setSuggestionNotice(getSuggestionNotice(validation.reason));
      return;
    }

    setSuggestionNotice(null);
    startTransition(async () => {
      try {
        const result = await submitSuggestion(validation.title);
        if (result.ok) {
          setSuggestion('');
          setSuggestionNotice(SUGGESTION_ACCEPTED_NOTICE);
          return;
        }
        setSuggestionNotice(getSuggestionNotice(result.reason));
      } catch (error) {
        console.error('SUGGESTION_REQUEST_FAILED', error);
        setSuggestionNotice(getSuggestionNotice('server_error'));
      }
    });
  };

  const markVoted = (id: string) => {
    const newVotes = [...votedIds, id];
    setVotedIds(newVotes);
    localStorage.setItem(VOTE_STORAGE_KEY, JSON.stringify(newVotes));
  };

  const handleVote = async (id: string) => {
    if (votedIds.includes(id) || pendingVoteId) return;

    setPendingVoteId(id);
    setVoteNotice(null);
    try {
      const result = await addUpvote(id);
      if (result.ok) {
        markVoted(id);
        return;
      }
      if (result.reason === 'already_voted') {
        markVoted(id);
      }
      setVoteNotice({ id, notice: getVoteNotice(result.reason) });
    } catch (error) {
      console.error('VOTE_REQUEST_FAILED', error);
      setVoteNotice({ id, notice: getVoteNotice('server_error') });
    } finally {
      setPendingVoteId(null);
    }
  };

  return (
    <main className={cn(PUBLIC_SCREEN_CLASS, 'selection:bg-ph selection:text-ph-ink')}>
      <div className='relative max-w-5xl mx-auto px-5 py-8 sm:px-8 sm:py-12'>
        <nav className='flex justify-between items-start gap-4 mb-12 sm:mb-20'>
          <Link href='/' className={cn(getButtonClass('secondary'), 'group')}>
            <ArrowLeft
              size={14}
              aria-hidden='true'
              className='group-hover:-translate-x-1 transition-transform'
            />
            <span>Exit_System</span>
          </Link>
          <div className='text-right'>
            <div className='text-xs font-extrabold leading-none mb-1 text-persona-ink'>
              ROADMAP_v2.0.26
            </div>
            <div className={cn('text-caption uppercase tracking-widest', SECONDARY_TEXT_CLASS)}>
              Status: Open_Protocol
            </div>
          </div>
        </nav>

        <section className='grid grid-cols-1 lg:grid-cols-2 gap-10 sm:gap-16 mb-16 sm:mb-24'>
          <div>
            <h1 className='text-hero font-extrabold leading-hero tracking-tighter'>
              Build <br /> <span className={ACCENT_HIGHLIGHT_CLASS}>Next.</span>
            </h1>
          </div>
          <div className='flex flex-col justify-end gap-8'>
            <p className={cn('text-sm leading-relaxed max-w-sm', SECONDARY_TEXT_CLASS)}>
              {getRoadmapIntro()}
            </p>
            <form
              onSubmit={handleAddFeature}
              className='relative group flex flex-col gap-4'
            >
              <div className='flex flex-col'>
                <label htmlFor={suggestionInputId} className={cn('mb-2 ml-1', EYEBROW_CLASS)}>
                  Input_New_Protocol:
                </label>
                <div className='relative flex flex-col gap-3 sm:block'>
                  <input
                    id={suggestionInputId}
                    value={suggestion}
                    onChange={e => {
                      setSuggestion(e.target.value);
                      setSuggestionNotice(null);
                    }}
                    disabled={isPending}
                    required
                    className={cn(SUGGESTION_INPUT_CLASS, FOCUS_RING_CLASS)}
                    placeholder={
                      isPending ? 'INITIALIZING...' : 'TYPE_YOUR_IDEA_HERE'
                    }
                  />
                  <button
                    type='submit'
                    disabled={isPending}
                    className={cn(getButtonClass('primary'), SUBMIT_BUTTON_CLASS)}
                  >
                    {isPending ? (
                      <>
                        <Loader2
                          className='animate-spin'
                          size={SUBMIT_ICON_SIZE}
                          aria-hidden='true'
                        />
                        <span className='sr-only'>{SUBMITTING_LABEL}</span>
                      </>
                    ) : (
                      <>
                        <span>Submit</span>
                        <Plus
                          size={SUBMIT_ICON_SIZE}
                          strokeWidth={3}
                          aria-hidden='true'
                        />
                      </>
                    )}
                  </button>
                </div>
              </div>
              <RoadmapNotice notice={suggestionNotice} className='px-1' />
              <p className={cn('text-caption uppercase tracking-widest px-1', SECONDARY_TEXT_CLASS)}>
                *All submissions are peer-reviewed by the community.
              </p>
            </form>
          </div>
        </section>

        <section>
          <ol className='flex flex-col gap-2'>
            {initialFeatures?.map((f, i) => {
              const hasVoted = votedIds.includes(f.id);
              const isVotePending = pendingVoteId === f.id;
              const { voteCount } = f;

              return (
                <motion.li
                  key={f.id}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className='flex flex-col gap-1.5'
                >
                  <div className={getRankRowClass(false)}>
                    <span className={IDEA_INDEX_CLASS}>
                      {String(i + 1).padStart(2, '0')}
                    </span>
                    <div className={RANK_ROW_BODY_CLASS}>
                      <h2 className={IDEA_TITLE_CLASS}>{f.title}</h2>
                      <div className={IDEA_META_CLASS}>
                        <span className={IDEA_STATUS_CLASS}>{f.status}</span>
                        <span className={IDEA_CODE_CLASS}>{f.code}</span>
                        <span className='sr-only'>
                          {voteCount} {VOTES_LABEL}
                        </span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleVote(f.id)}
                      disabled={hasVoted || isVotePending}
                      aria-pressed={hasVoted}
                      aria-busy={isVotePending}
                      aria-label={`${UPVOTE_LABEL_PREFIX} ${f.title}`}
                      className={cn(VOTE_BUTTON_CLASS, isVotePending && 'animate-pulse')}
                    >
                      <UpvoteBox count={String(voteCount)} isActive={hasVoted} />
                    </button>
                  </div>
                  <RoadmapNotice
                    notice={voteNotice?.id === f.id ? voteNotice.notice : null}
                    className='px-3 text-right'
                  />
                </motion.li>
              );
            })}
          </ol>
        </section>

        <footer
          className={cn(
            'mt-24 grid grid-cols-2 md:grid-cols-4 gap-8 pt-8 text-caption font-extrabold uppercase',
            DIVIDER_CLASS,
            SECONDARY_TEXT_CLASS
          )}
        >
          <div className='space-y-2'>
            <div>System_Load</div>
            <div className='h-1 w-full overflow-hidden rounded-full bg-persona-ink/10'>
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '100%' }}
                transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
                className='h-full w-1/4 rounded-full bg-persona'
              />
            </div>
          </div>
          <div className='space-y-2'>
            <div>Encryption: DISABLED</div>
            <div>Auth: OPEN_ACCESS</div>
          </div>
          <div className='space-y-2 md:col-span-2 text-right'>
            Product_Hunt_Wrapped_2026
          </div>
        </footer>
      </div>
    </main>
  );
}
