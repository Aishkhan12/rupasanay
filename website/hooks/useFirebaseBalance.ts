import { useEffect, useState, useCallback } from 'react';
import firebaseAmount from '@/utils/firebaseAmount';

interface UseFirebaseBalanceOptions {
  userId?: string | null;
  initialBalance?: number;
  /**
   * If provided, this balance will be used instead of fetching from Firebase.
   * Useful for cases where balance is already available from props/context.
   * When provided, no Firebase subscription will be set up.
   */
  propBalance?: number;
  /**
   * Get userId from localStorage automatically.
   * If true, userId from localStorage will be used if not provided.
   * Default: false
   */
  autoGetUserId?: boolean;
}

/**
 * Custom hook to get and subscribe to Firebase balance updates
 * @param options - Configuration options
 * @returns Object with balance and loading state
 */
export function useFirebaseBalance(options: UseFirebaseBalanceOptions = {}) {
  const { userId: providedUserId, initialBalance = 0, propBalance, autoGetUserId = false } = options;
  
  // Auto-get userId from localStorage if requested
  const userId = providedUserId || (autoGetUserId && typeof window !== 'undefined' 
    ? JSON.parse(localStorage.getItem('user_data') || '{}')?._id || 
      JSON.parse(localStorage.getItem('user_data') || '{}')?.id || 
      null
    : null);

  const [balance, setBalance] = useState<number>(propBalance ?? initialBalance);
  const [loading, setLoading] = useState<boolean>(propBalance === undefined);

  // Fetch balance from Firebase
  const fetchBalance = useCallback(async () => {
    if (!userId) {
      setBalance(0);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      const userBalance = await firebaseAmount.getBalance(userId);
      setBalance(userBalance);
    } catch (error) {
      console.error('Error fetching balance:', error);
      setBalance(0);
    } finally {
      setLoading(false);
    }
  }, [userId]);

  // Set up real-time balance listener
  useEffect(() => {
    // If propBalance is provided, use it and don't set up Firebase subscription
    if (propBalance !== undefined) {
      setBalance(propBalance);
      setLoading(false);
      return;
    }

    if (!userId) {
      setBalance(0);
      setLoading(false);
      return;
    }

    // Fetch initial balance
    fetchBalance();

    // Subscribe to real-time balance updates
    const unsubscribe = firebaseAmount.subscribeToBalance(userId, (newBalance) => {
      setBalance(newBalance);
      setLoading(false);
    });

    // Cleanup on unmount
    return () => {
      if (unsubscribe) {
        unsubscribe();
      }
    };
  }, [userId, propBalance, fetchBalance]);

  // Update balance when propBalance changes
  useEffect(() => {
    if (propBalance !== undefined) {
      setBalance(propBalance);
    }
  }, [propBalance]);

  return { balance, loading, refetch: fetchBalance };
}
