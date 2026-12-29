import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  orderBy,
  limit,
  updateDoc,
  writeBatch,
  onSnapshot,
  Timestamp,
  serverTimestamp,
  QuerySnapshot,
  QueryDocumentSnapshot,
  DocumentData,
  Unsubscribe,
  QueryConstraint,
} from 'firebase/firestore';
import { db } from './firebase';

export interface NotificationOptions {
  isActive?: boolean;
  limit?: number;
  orderBy?: string;
  orderDirection?: 'asc' | 'desc';
}

export interface Notification {
  id?: string;
  _id?: string;
  title?: string;
  description?: string;
  body?: string;
  isRead?: boolean;
  isActive?: boolean;
  createdAt?: Timestamp | Date | { seconds: number; nanoseconds: number };
  readAt?: Timestamp | Date | { seconds: number; nanoseconds: number };
  [key: string]: any;
}

class FirebaseNotificationService {
  private unsubscribeListeners: Unsubscribe[] = [];

  /**
   * Convert a Firestore snapshot into a normalized notification list and apply
   * standard filtering/limiting. This keeps filtering logic consistent across
   * all read and subscribe code paths.
   */
  private toNotificationList(
    snapshot: QuerySnapshot<DocumentData>,
    isActiveFilter: boolean | null | undefined,
    limitCount: number
  ): Notification[] {
    const notifications: Notification[] = [];

    snapshot.forEach((docSnapshot: QueryDocumentSnapshot<DocumentData>) => {
      const data = docSnapshot.data();
      if (isActiveFilter === null || isActiveFilter === undefined || data.isActive === isActiveFilter) {
        notifications.push({
          id: docSnapshot.id,
          _id: docSnapshot.id,
          ...data,
        });
      }
    });

    // Keep only the requested number of items and filter out stale ones
    return this.filterOldNotifications(notifications.slice(0, limitCount), 2);
  }

  /**
   * Get user's notifications collection reference
   * @param userId - User ID (required)
   * @returns Collection reference
   */
  getUserNotificationsCollection(userId: string) {
    if (!userId) {
      throw new Error('User ID is required to access notifications');
    }
    return collection(db, 'notifications', userId.toString(), 'notifications');
  }

  /**
   * Get all notifications from Firestore for a specific user
   * @param userId - User ID (required)
   * @param options - Query options
   * @returns Promise<Array> Array of notification documents
   */
  async getAllNotifications(userId: string, options: NotificationOptions = {}): Promise<Notification[]> {
    try {
      if (!userId) {
        throw new Error('User ID is required to fetch notifications');
      }

      const {
        isActive = true,
        limit: limitCount = 50,
        orderBy: orderByField = 'createdAt',
        orderDirection = 'desc',
      } = options;

      const userNotificationsRef = this.getUserNotificationsCollection(userId);
      const constraints: QueryConstraint[] = [];

      // Filter by active status
      if (isActive !== null && isActive !== undefined) {
        constraints.push(where('isActive', '==', isActive));
      }

      // Order by specified field
      constraints.push(orderBy(orderByField, orderDirection));

      // Limit results
      constraints.push(limit(limitCount * 2)); // Get more to filter

      const q = query(userNotificationsRef, ...constraints);
      const snapshot = await getDocs(q);
      return this.toNotificationList(snapshot, isActive, limitCount);
    } catch (error: any) {
      // If index error, fetch all and filter in memory
      if (error.code === 'failed-precondition') {
        const {
          limit: limitCount = 50,
          orderDirection = 'desc',
        } = options;
        const userNotificationsRef = this.getUserNotificationsCollection(userId);
        const fallbackQuery = query(
          userNotificationsRef,
          orderBy('createdAt', orderDirection),
          limit(limitCount * 2)
        );
        const snapshot = await getDocs(fallbackQuery);
        return this.toNotificationList(snapshot, options.isActive, options.limit || 50);
      }
      throw error;
    }
  }

  /**
   * Get a single notification by ID for a specific user
   * @param userId - User ID (required)
   * @param notificationId - Notification document ID
   * @returns Promise<Object|null> Notification document or null
   */
  async getNotificationById(userId: string, notificationId: string): Promise<Notification | null> {
    try {
      if (!userId) {
        throw new Error('User ID is required to fetch notification');
      }

      const userNotificationsRef = this.getUserNotificationsCollection(userId);
      const notificationDoc = doc(userNotificationsRef, notificationId);
      const docSnapshot = await getDoc(notificationDoc);

      if (!docSnapshot.exists()) {
        return null;
      }

      return {
        id: docSnapshot.id,
        _id: docSnapshot.id,
        ...docSnapshot.data(),
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get unread notifications for a user
   * @param userId - User ID (required)
   * @param limitCount - Limit number of results (default: 50)
   * @returns Promise<Array> Array of unread notifications
   */
  async getUnreadNotifications(userId: string, limitCount: number = 50): Promise<Notification[]> {
    try {
      if (!userId) {
        throw new Error('User ID is required to fetch unread notifications');
      }

      const userNotificationsRef = this.getUserNotificationsCollection(userId);
      const q = query(
        userNotificationsRef,
        where('isRead', '==', false),
        where('isActive', '==', true),
        orderBy('createdAt', 'desc'),
        limit(limitCount)
      );

      const snapshot = await getDocs(q);
      const notifications: Notification[] = [];
      snapshot.forEach((doc: QueryDocumentSnapshot<DocumentData>) => {
        notifications.push({
          id: doc.id,
          _id: doc.id,
          ...doc.data(),
        });
      });

      return notifications;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Mark a notification as read
   * @param userId - User ID (required)
   * @param notificationId - Notification document ID
   * @returns Promise<boolean> Success status
   */
  async markAsRead(userId: string, notificationId: string): Promise<boolean> {
    try {
      if (!userId) {
        throw new Error('User ID is required to mark notification as read');
      }

      const userNotificationsRef = this.getUserNotificationsCollection(userId);
      const notificationDoc = doc(userNotificationsRef, notificationId);

      await updateDoc(notificationDoc, {
        isRead: true,
        readAt: serverTimestamp(),
      });
      return true;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Mark all notifications as read for a user
   * @param userId - User ID (required)
   * @returns Promise<number> Number of notifications marked as read
   */
  async markAllAsRead(userId: string): Promise<number> {
    try {
      if (!userId) {
        throw new Error('User ID is required to mark all notifications as read');
      }

      const userNotificationsRef = this.getUserNotificationsCollection(userId);
      const q = query(userNotificationsRef, where('isRead', '==', false));
      const snapshot = await getDocs(q);

      if (snapshot.empty) {
        return 0;
      }

      const batch = writeBatch(db);
      let count = 0;

      snapshot.forEach((docSnapshot: QueryDocumentSnapshot<DocumentData>) => {
        batch.update(docSnapshot.ref, {
          isRead: true,
          readAt: serverTimestamp(),
        });
        count++;
      });

      await batch.commit();
      return count;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Set up real-time listener for notifications
   * @param userId - User ID (required)
   * @param callback - Callback function to receive notifications
   * @param options - Query options
   * @returns Function Unsubscribe function
   */
  subscribeToNotifications(
    userId: string,
    callback: (notifications: Notification[], error?: any) => void,
    options: NotificationOptions = {}
  ): Unsubscribe {
    try {
      if (!userId) {
        throw new Error('User ID is required to subscribe to notifications');
      }

      const {
        isActive = true,
        limit: limitCount = 50,
        orderBy: orderByField = 'createdAt',
        orderDirection = 'desc',
      } = options;

      const userNotificationsRef = this.getUserNotificationsCollection(userId);

      const buildConstraints = (applyActiveFilter: boolean): QueryConstraint[] => {
        const constraints: QueryConstraint[] = [];
        if (applyActiveFilter && isActive !== null && isActive !== undefined) {
          constraints.push(where('isActive', '==', isActive));
        }
        constraints.push(orderBy(orderByField, orderDirection));
        constraints.push(limit(limitCount * 2));
        return constraints;
      };

      const handleSnapshot = (snapshot: QuerySnapshot<DocumentData>) => {
        const filteredNotifications = this.toNotificationList(snapshot, isActive, limitCount);
        if (callback) {
          callback(filteredNotifications);
        }
      };

      let activeUnsubscribe: Unsubscribe | null = null;

      const attachListener = (applyActiveFilter: boolean, isFallback = false) => {
        // Stop any existing listener before creating a fallback listener
        if (activeUnsubscribe) {
          activeUnsubscribe();
        }

        const q = query(userNotificationsRef, ...buildConstraints(applyActiveFilter));
        activeUnsubscribe = onSnapshot(
          q,
          handleSnapshot,
          (error: any) => {
            // If Firestore requires an index, retry without the filter to avoid breaking the UI
            if (error?.code === 'failed-precondition' && !isFallback) {
              attachListener(false, true);
              return;
            }
            if (callback) {
              callback([], error);
            }
          }
        );
      };

      attachListener(true);

      const unsubscribeWrapper: Unsubscribe = () => {
        if (activeUnsubscribe) {
          activeUnsubscribe();
          activeUnsubscribe = null;
        }
      };

      this.unsubscribeListeners.push(unsubscribeWrapper);
      return unsubscribeWrapper;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Get notification count for a user
   * @param userId - User ID (required)
   * @param unreadOnly - Count only unread notifications (default: true)
   * @returns Promise<number> Notification count
   */
  async getNotificationCount(userId: string, unreadOnly: boolean = true): Promise<number> {
    try {
      if (!userId) {
        throw new Error('User ID is required to get notification count');
      }

      const userNotificationsRef = this.getUserNotificationsCollection(userId);
      const constraints: QueryConstraint[] = [where('isActive', '==', true)];

      if (unreadOnly) {
        constraints.push(where('isRead', '==', false));
      }

      const q = query(userNotificationsRef, ...constraints);
      const snapshot = await getDocs(q);
      return snapshot.size;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Delete notifications older than specified days
   * @param userId - User ID (required)
   * @param daysOld - Number of days old (default: 2)
   * @returns Promise<number> Number of notifications deleted
   */
  async deleteOldNotifications(userId: string, daysOld: number = 2): Promise<number> {
    try {
      if (!userId) {
        throw new Error('User ID is required to delete old notifications');
      }

      const userNotificationsRef = this.getUserNotificationsCollection(userId);

      // Calculate the cutoff date (2 days ago)
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - daysOld);
      const cutoffTimestamp = Timestamp.fromDate(cutoffDate);

      // Query for notifications older than cutoff date
      const q = query(userNotificationsRef, where('createdAt', '<', cutoffTimestamp));
      const snapshot = await getDocs(q);

      if (snapshot.empty) {
        return 0;
      }

      // Delete in batches (Firestore batch limit is 500)
      const batch = writeBatch(db);
      let count = 0;
      const batchLimit = 500;

        snapshot.forEach((docSnapshot: QueryDocumentSnapshot<DocumentData>) => {
        if (count < batchLimit) {
          batch.delete(docSnapshot.ref);
          count++;
        }
      });

      if (count > 0) {
        await batch.commit();
      }

      // If there are more than 500, delete remaining in another batch
      if (snapshot.size > batchLimit) {
        const remainingQ = query(
          userNotificationsRef,
          where('createdAt', '<', cutoffTimestamp),
          limit(snapshot.size - batchLimit)
        );
        const remainingSnapshot = await getDocs(remainingQ);

        const remainingBatch = writeBatch(db);
        let remainingCount = 0;

        remainingSnapshot.forEach((docSnapshot: QueryDocumentSnapshot<DocumentData>) => {
          remainingBatch.delete(docSnapshot.ref);
          remainingCount++;
        });

        if (remainingCount > 0) {
          await remainingBatch.commit();
          count += remainingCount;
        }
      }

      return count;
    } catch (error: any) {
      // If deletion fails due to permissions, silently fail
      console.log('Could not delete old notifications (may be due to Firestore rules):', error.message);
      return 0;
    }
  }

  /**
   * Filter out notifications older than specified days
   * @param notifications - Array of notifications
   * @param daysOld - Number of days old (default: 2)
   * @returns Array Filtered notifications
   */
  filterOldNotifications(notifications: Notification[], daysOld: number = 2): Notification[] {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);

    return notifications.filter((notification) => {
      if (!notification.createdAt) {
        return true; // Keep notifications without createdAt
      }

      let notificationDate: Date;
      if (notification.createdAt instanceof Timestamp) {
        notificationDate = notification.createdAt.toDate();
      } else if (notification.createdAt instanceof Date) {
        notificationDate = notification.createdAt;
      } else if (typeof notification.createdAt === 'object' && 'seconds' in notification.createdAt) {
        notificationDate = new Date(notification.createdAt.seconds * 1000);
      } else {
        notificationDate = new Date(notification.createdAt as any);
      }

      return notificationDate >= cutoffDate;
    });
  }

  /**
   * Clean up all active listeners
   */
  cleanup(): void {
    this.unsubscribeListeners.forEach((unsubscribe: Unsubscribe) => {
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    });
    this.unsubscribeListeners = [];
  }
}

// Export singleton instance
const firebaseNotification = new FirebaseNotificationService();
export default firebaseNotification;
