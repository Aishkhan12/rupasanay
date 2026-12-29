import {
  doc,
  getDoc,
  onSnapshot,
  DocumentReference,
  DocumentSnapshot,
  Unsubscribe
} from 'firebase/firestore';
import { db } from './firebase';

export interface AmountDocument {
  balance?: number;
  [key: string]: any;
}

class FirebaseAmountService {
  private unsubscribeListeners: Unsubscribe[] = [];

  /**
   * Get user's amount document reference
   * @param {string} userId - User ID (required)
   * @returns {DocumentReference} Document reference
   */
  getUserAmountDoc(userId: string): DocumentReference<AmountDocument> {
    if (!userId) {
      throw new Error('User ID is required to access amount');
    }
    return doc(db, 'amounts', userId.toString());
  }

  /**
   * Get user balance from Firebase
   * @param {string} userId - User ID (required)
   * @returns {Promise<number>} User balance (default: 0)
   */
  async getBalance(userId: string): Promise<number> {
    try {
      if (!userId) {
        throw new Error('User ID is required to fetch balance');
      }

      if (typeof window === 'undefined') {
        // Server-side rendering - return 0
        return 0;
      }

      const amountDoc = this.getUserAmountDoc(userId);
      const docSnapshot = await getDoc(amountDoc);

      if (!docSnapshot.exists()) {
        // If document doesn't exist, return 0
        return 0;
      }

      const data = docSnapshot.data();
      return data?.balance || 0;
    } catch (error) {
      console.error('Error getting balance from Firebase:', error);
      // Surface a safe fallback so UI callers do not crash when Firestore errors occur
      return 0;
    }
  }

  /**
   * Subscribe to real-time balance updates
   * @param {string} userId - User ID (required)
   * @param {Function} callback - Callback function that receives balance updates
   * @returns {Unsubscribe} Unsubscribe function
   */
  subscribeToBalance(userId: string, callback: (balance: number) => void): Unsubscribe {
    try {
      if (typeof window === 'undefined') {
        // Server-side rendering - return no-op unsubscribe
        return () => {};
      }

      if (!userId) {
        throw new Error('User ID is required to subscribe to balance');
      }

      if (typeof callback !== 'function') {
        throw new Error('Callback must be a function');
      }

      const amountDoc = this.getUserAmountDoc(userId);

      const unsubscribe = onSnapshot(
        amountDoc,
        (docSnapshot: DocumentSnapshot<AmountDocument>) => {
          if (docSnapshot.exists()) {
            const data = docSnapshot.data();
            const balance = data?.balance || 0;
            callback(balance);
          } else {
            // Document doesn't exist, return 0
            callback(0);
          }
        },
        (error: unknown) => {
          console.error('Error listening to balance updates:', error);
          // Call callback with 0 on error to prevent UI issues
          callback(0);
        }
      );

      // Store unsubscribe function for cleanup
      this.unsubscribeListeners.push(unsubscribe);

      return unsubscribe;
    } catch (error) {
      console.error('Error setting up balance subscription:', error);
      throw error;
    }
  }

  /**
   * Clean up all active listeners
   */
  cleanup(): void {
    this.unsubscribeListeners.forEach((unsubscribe) => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    });
    this.unsubscribeListeners = [];
  }
}

// Export singleton instance
const firebaseAmount = new FirebaseAmountService();
export default firebaseAmount;
