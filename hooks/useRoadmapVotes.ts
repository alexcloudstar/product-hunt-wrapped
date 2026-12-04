'use client';

import { useEffect, useState } from 'react';

import { addUpvote } from '@/app/actions/addUpvote';
import { getVoteNotice, type TRoadmapNotice } from '@/lib/copy/roadmap-messages';
import { addVotedId, parseStoredVotes, VOTE_STORAGE_KEY } from '@/lib/roadmap-votes';

type TVoteNotice = { id: string; notice: TRoadmapNotice };

const readStoredVotes = (): string[] => {
  try {
    return parseStoredVotes(localStorage.getItem(VOTE_STORAGE_KEY));
  } catch (error) {
    console.error('STORAGE_SYNC_ERROR', error);
    return [];
  }
};

const writeStoredVotes = (votedIds: string[]) => {
  try {
    localStorage.setItem(VOTE_STORAGE_KEY, JSON.stringify(votedIds));
  } catch (error) {
    console.error('STORAGE_WRITE_ERROR', error);
  }
};

export const useRoadmapVotes = () => {
  const [votedIds, setVotedIds] = useState<string[]>([]);
  const [pendingVoteId, setPendingVoteId] = useState<string | null>(null);
  const [voteNotice, setVoteNotice] = useState<TVoteNotice | null>(null);

  useEffect(() => {
    const syncStorage = () => setVotedIds(readStoredVotes());

    syncStorage();
  }, []);

  const markVoted = (id: string) => {
    const nextVotedIds = addVotedId(votedIds, id);
    setVotedIds(nextVotedIds);
    writeStoredVotes(nextVotedIds);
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
      if (result.error === 'already_voted') {
        markVoted(id);
      }
      setVoteNotice({ id, notice: getVoteNotice(result.error) });
    } catch (error) {
      console.error('VOTE_REQUEST_FAILED', error);
      setVoteNotice({ id, notice: getVoteNotice('server_error') });
    } finally {
      setPendingVoteId(null);
    }
  };

  const getNoticeFor = (id: string): TRoadmapNotice | null =>
    voteNotice?.id === id ? voteNotice.notice : null;

  return { votedIds, pendingVoteId, getNoticeFor, handleVote };
};
