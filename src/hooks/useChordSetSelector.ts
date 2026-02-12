'use client';

import { useCallback, useMemo } from 'react';
import { useApp } from '@/context/AppContext';
import { getChordSetsByGenre, getUniqueGenres } from '@/data/genres';

export function useChordSetSelector() {
  const { state, dispatch, currentChordSet, allChordSets } = useApp();

  const genres = useMemo(() => getUniqueGenres(), []);

  const setsByGenre = useMemo(
    () => genres.map(genre => ({
      genre,
      sets: getChordSetsByGenre(genre),
    })),
    [genres]
  );

  const setChordSet = useCallback((id: number) => {
    dispatch({ type: 'SET_CHORD_SET', id });
  }, [dispatch]);

  const nextSet = useCallback(() => {
    const next = state.activeChordSet < 100 ? state.activeChordSet + 1 : 1;
    dispatch({ type: 'SET_CHORD_SET', id: next });
  }, [dispatch, state.activeChordSet]);

  const prevSet = useCallback(() => {
    const prev = state.activeChordSet > 1 ? state.activeChordSet - 1 : 100;
    dispatch({ type: 'SET_CHORD_SET', id: prev });
  }, [dispatch, state.activeChordSet]);

  return {
    currentSet: currentChordSet,
    genre: currentChordSet.genre,
    activeId: state.activeChordSet,
    setChordSet,
    nextSet,
    prevSet,
    setsByGenre,
    genres,
    allSets: allChordSets,
  };
}
