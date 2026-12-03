'use client';

import { motion } from 'framer-motion';
import { ArrowLeft, Zap, Plus, Loader2 } from 'lucide-react';
import { useState, useTransition, useEffect, useId } from 'react';
import Link from 'next/link';
import { submitSuggestion } from '@/app/actions/submit-suggestion';
import { addUpvote } from '@/app/actions/add-upvote';
import { FOCUS_RING_CLASS, getButtonClass } from '@/lib/ui-styles';
import { cn } from '@/lib/utils';

const GRID_BACKGROUND_CLASS =
  'bg-[linear-gradient(#fff_1px,transparent_1px),linear-gradient(90deg,#fff_1px,transparent_1px)] bg-size-[40px_40px]';
const SUBMIT_BUTTON_CLASS =
  'w-full rounded-none uppercase italic sm:absolute sm:right-4 sm:top-1/2 sm:w-auto sm:-translate-y-1/2';
const SUBMIT_GLOW_CLASS = 'shadow-[0_0_20px_rgba(255,97,84,0.3)]';
const VOTE_BUTTON_CLASS = 'size-10 lg:size-9 rounded-none border-2 px-0 duration-300';
const VOTED_CLASS =
  'border-[#FF6154] shadow-[0_0_30px_rgba(255,97,84,0.4)] disabled:cursor-default disabled:opacity-100';
const NOT_VOTED_CLASS =
  'border-white/10 bg-transparent text-white/50 hover:border-white hover:bg-transparent hover:text-white';
const SUBMIT_ICON_SIZE = 16;
const SUGGESTION_INPUT_CLASS =
  'w-full min-w-0 bg-white/[0.03] border-l-4 border-[#FF6154] p-4 text-base sm:p-6 sm:pr-36 sm:text-2xl font-black uppercase focus:bg-white/[0.07] transition-all disabled:opacity-50 placeholder:text-white/5';
const SUBMITTING_LABEL = 'Submitting';
const UPVOTE_LABEL_PREFIX = 'Upvote';
const VOTE_ICON_SIZE = 18;

type Suggestion = {
  id: string;
  title: string;
  code: string;
  status: string;
  upvotes: { id: string }[];
};

export default function Roadmap({
  initialFeatures,
}: {
  initialFeatures: Suggestion[];
}) {
  const suggestionInputId = useId();
  const [suggestion, setSuggestion] = useState('');
  const [isPending, startTransition] = useTransition();

  const [votedIds, setVotedIds] = useState<string[]>([]);

  useEffect(() => {
    const syncStorage = () => {
      const savedVotes = localStorage.getItem('user_votes');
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

    startTransition(async () => {
      const result = await submitSuggestion(suggestion);
      if (result.success) {
        setSuggestion('');
      }
    });
  };

  const handleVote = async (id: string) => {
    if (votedIds.includes(id)) return;

    const newVotes = [...votedIds, id];
    setVotedIds(newVotes);
    localStorage.setItem('user_votes', JSON.stringify(newVotes));

    await addUpvote(id);
  };

  return (
    <main className='min-h-dvh bg-black text-white font-mono selection:bg-[#FF6154] selection:text-white'>
      <div
        className={cn(
          'fixed inset-0 opacity-[0.05] pointer-events-none',
          GRID_BACKGROUND_CLASS
        )}
      />

      <div className='relative max-w-7xl mx-auto px-5 py-10 sm:px-8 sm:py-16'>
        <nav className='flex justify-between items-start gap-4 mb-20 sm:mb-32'>
          <Link
            href='/'
            className='flex items-center gap-2 border border-white/10 px-4 py-2 hover:bg-white hover:text-black transition-all group'
          >
            <ArrowLeft
              size={14}
              aria-hidden='true'
              className='group-hover:-translate-x-1 transition-transform'
            />
            <span className='text-[10px] font-bold uppercase tracking-tighter'>
              Exit_System
            </span>
          </Link>
          <div className='text-right'>
            <div className='text-[#FF6154] text-xs font-bold leading-none mb-1'>
              ROADMAP_v2.0.26
            </div>
            <div className='text-white/50 text-[10px] uppercase tracking-widest'>
              Status: Open_Protocol
            </div>
          </div>
        </nav>

        <section className='grid grid-cols-1 lg:grid-cols-2 gap-12 sm:gap-20 mb-24 sm:mb-40'>
          <div>
            <h1 className='text-hero font-black italic uppercase leading-[0.8] tracking-tighter'>
              Build <br /> <span className='text-[#FF6154]'>Next.</span>
            </h1>
          </div>
          <div className='flex flex-col justify-end gap-8'>
            <p className='text-white/50 text-sm leading-relaxed max-w-sm font-sans italic'>
              2025 was a snapshot. 2026 is the full feature. Submit your
              protocols below to influence the master build.
            </p>
            <form
              onSubmit={handleAddFeature}
              className='relative group flex flex-col gap-4'
            >
              <div className='flex flex-col'>
                <label
                  htmlFor={suggestionInputId}
                  className='text-[10px] font-black text-[#FF6154] uppercase tracking-[0.2em] mb-2 ml-1'
                >
                  Input_New_Protocol:
                </label>
                <div className='relative flex flex-col gap-3 sm:block'>
                  <input
                    id={suggestionInputId}
                    value={suggestion}
                    onChange={e => setSuggestion(e.target.value)}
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
                    className={cn(
                      getButtonClass('accent'),
                      SUBMIT_BUTTON_CLASS,
                      suggestion && !isPending && SUBMIT_GLOW_CLASS
                    )}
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
              <p className='text-[9px] text-white/50 uppercase tracking-widest px-1'>
                *All submissions are peer-reviewed by the community.
              </p>
            </form>
          </div>
        </section>

        <section className='border-t border-white/10'>
          {initialFeatures?.map((f, i) => {
            const hasVoted = votedIds.includes(f.id);
            const voteCount = f.upvotes.length;

            return (
              <motion.div
                key={f.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className='group border-b border-white/10 py-8 sm:py-12 flex flex-col md:flex-row md:items-center justify-between gap-6 sm:gap-8 hover:bg-white/[0.01] transition-all px-2 sm:px-4'
              >
                <div className='flex min-w-0 items-center gap-5 sm:gap-12'>
                  <span className='shrink-0 text-white/10 text-3xl sm:text-4xl font-black italic'>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className='min-w-0'>
                    <div className='flex flex-wrap items-center gap-3 mb-2'>
                      <span className='text-[#FF6154] text-[9px] font-bold border border-[#FF6154] px-2 py-0.5 tracking-tighter'>
                        {f.status}
                      </span>
                      <span className='text-white/50 text-[9px] font-bold tracking-widest uppercase'>
                        {f.code}
                      </span>
                    </div>
                    <h2 className='text-2xl sm:text-4xl md:text-5xl font-black italic uppercase tracking-tighter wrap-anywhere group-hover:text-[#FF6154] transition-colors leading-none'>
                      {f.title}
                    </h2>
                  </div>
                </div>

                <div className='flex shrink-0 items-center gap-6 self-end md:self-center'>
                  <div className='text-right'>
                    <motion.div
                      key={voteCount}
                      initial={{ y: -10, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      className='text-2xl font-black italic leading-none'
                    >
                      {voteCount}
                    </motion.div>
                    <div className='text-[9px] font-bold text-white/50 uppercase tracking-widest'>
                      Confirmed_Votes
                    </div>
                  </div>

                  <button
                    onClick={() => handleVote(f.id)}
                    disabled={hasVoted}
                    aria-pressed={hasVoted}
                    aria-label={`${UPVOTE_LABEL_PREFIX} ${f.title}`}
                    className={cn(
                      getButtonClass(hasVoted ? 'accent' : 'secondary'),
                      VOTE_BUTTON_CLASS,
                      hasVoted ? VOTED_CLASS : NOT_VOTED_CLASS
                    )}
                  >
                    <Zap
                      size={VOTE_ICON_SIZE}
                      fill={hasVoted ? 'currentColor' : 'none'}
                      aria-hidden='true'
                      className={
                        hasVoted ? 'scale-110 animate-pulse' : 'scale-100'
                      }
                    />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </section>

        <footer className='mt-40 grid grid-cols-2 md:grid-cols-4 gap-8 opacity-20 border-t border-white/5 pt-8'>
          <div className='space-y-2'>
            <div className='text-[10px] font-black uppercase'>System_Load</div>
            <div className='h-1 bg-white/10 w-full overflow-hidden'>
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '100%' }}
                transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
                className='h-full bg-white w-1/4'
              />
            </div>
          </div>
          <div className='space-y-2 text-[10px] font-black uppercase'>
            <div>Encryption: DISABLED</div>
            <div>Auth: OPEN_ACCESS</div>
          </div>
          <div className='space-y-2 text-[10px] font-black uppercase md:col-span-2 text-right italic'>
            Product_Hunt_Wrapped_2026
          </div>
        </footer>
      </div>
    </main>
  );
}
