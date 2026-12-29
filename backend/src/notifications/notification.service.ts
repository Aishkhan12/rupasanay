import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import * as admin from 'firebase-admin';
import { Model } from 'mongoose';
import { FirebaseService } from '../common/firebase/firebase.service';
import { FcmTokenService } from '../fcm-tokens/fcm-token.service';
import { UserService } from '../users/user.service';
import { CreateNotificationDto } from './dto/create-notification.dto';
import { UpdateNotificationDto } from './dto/update-notification.dto';
import { Notification, NotificationDocument } from './notification.schema';

// Max writes Firestore accepts in a single batch
const FIRESTORE_BATCH_LIMIT = 500;

@Injectable()
export class NotificationService {
  private readonly logger = new Logger(NotificationService.name);

  constructor(
    @InjectModel(Notification.name)
    private notificationModel: Model<NotificationDocument>,
    private firebaseService: FirebaseService,
    private fcmTokenService: FcmTokenService,
    private userService: UserService,
  ) { }

  /**
   * Get Firestore instance (lazy initialization)
   */
  private get firestore(): admin.firestore.Firestore {
    return this.firebaseService.getFirestore();
  }

  /**
   * Refs of this notification in the given users' collections, only where it exists.
   * Reads the documents in chunks with getAll instead of one request per user.
   */
  private async findExistingNotificationRefs(
    userIds: string[],
    notificationId: string,
  ): Promise<admin.firestore.DocumentReference[]> {
    const refs = userIds.map((userId) =>
      this.firestore
        .collection('notifications')
        .doc(userId)
        .collection('notifications')
        .doc(notificationId),
    );

    const existing: admin.firestore.DocumentReference[] = [];
    for (let i = 0; i < refs.length; i += FIRESTORE_BATCH_LIMIT) {
      const docs = await this.firestore.getAll(...refs.slice(i, i + FIRESTORE_BATCH_LIMIT));
      docs.forEach((doc) => {
        if (doc.exists) existing.push(doc.ref);
      });
    }
    return existing;
  }

  /**
   * Firestore allows at most 500 writes per batch, so commit the writes in chunks of 500.
   */
  private async commitInBatches(
    writes: Array<(batch: admin.firestore.WriteBatch) => void>,
  ): Promise<void> {
    for (let i = 0; i < writes.length; i += FIRESTORE_BATCH_LIMIT) {
      const batch = this.firestore.batch();
      writes.slice(i, i + FIRESTORE_BATCH_LIMIT).forEach((write) => write(batch));
      await batch.commit();
    }
  }

  async create(createNotificationDto: CreateNotificationDto, createdBy: string): Promise<any> {
    const notificationId = this.firestore.collection('_temp').doc().id;
    const notificationData = {
      title: createNotificationDto.title,
      description: createNotificationDto.description,
      type: createNotificationDto.type || 'announcement',
      createdBy,
      isActive: true,
      isRead: false,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    };

    // Get all active users
    const userIds = await this.userService.findAllIds('active');

    // Save notification to Firestore under each user's notifications collection
    await this.commitInBatches(
      userIds.map((userId) => (batch) => {
        const userNotificationRef = this.firestore
          .collection('notifications')
          .doc(userId)
          .collection('notifications')
          .doc(notificationId);
        batch.set(userNotificationRef, notificationData);
      }),
    );
    this.logger.log(`Notification saved to Firestore for ${userIds.length} users`);

    // Send push notification to all users after creating notification
    // Run this asynchronously so it doesn't block the response
    // Skip Firestore save since we already saved it above
    this.sendPushNotificationToAllUsers(
      createNotificationDto.title,
      createNotificationDto.description,
      undefined,
      true, // skipFirestoreSave = true
    ).catch((error) => {
      this.logger.error('Failed to send push notifications after creating notification:', error);
    });

    return {
      ...notificationData,
      _id: notificationId,
      userIds: userIds.length,
    };
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    isActive?: boolean,
    userId?: string,
    type?: string,
  ): Promise<{ data: any[]; pagination: any }> {
    try {
      // If userId is provided, fetch from that user's notifications
      if (userId) {
        const userNotificationsRef = this.firestore
          .collection('notifications')
          .doc(userId)
          .collection('notifications');

        let query: admin.firestore.Query = userNotificationsRef.orderBy('createdAt', 'desc');

        if (isActive !== undefined) {
          query = query.where('isActive', '==', isActive);
        }

        const snapshot = await query.get();
        let allNotifications: any[] = snapshot.docs.map(doc => {
          const data = doc.data();
          // Remove id field if it exists
          const { id, ...notificationData } = data;
          return {
            _id: doc.id,
            ...notificationData,
          };
        });

        // Filter by type if provided
        if (type) {
          allNotifications = allNotifications.filter((notif: any) => notif.type === type);
        }

        const total = allNotifications.length;
        const skip = (page - 1) * limit;
        const paginatedNotifications = allNotifications.slice(skip, skip + limit);

        return {
          data: paginatedNotifications,
          pagination: {
            page,
            limit,
            total,
            totalPages: Math.ceil(total / limit),
          },
        };
      }

      // For admin view, get notifications from first user (or aggregate from all users)
      // This is a simplified approach - in production, you might want to maintain a separate admin collection
      const usersResult = await this.userService.findAll(1, 1);
      if (usersResult.data.length === 0) {
        return {
          data: [],
          pagination: {
            page,
            limit,
            total: 0,
            totalPages: 0,
          },
        };
      }

      const firstUserId = usersResult.data[0]._id.toString();
      const userNotificationsRef = this.firestore
        .collection('notifications')
        .doc(firstUserId)
        .collection('notifications');

      let query: admin.firestore.Query = userNotificationsRef.orderBy('createdAt', 'desc');

      if (isActive !== undefined) {
        query = query.where('isActive', '==', isActive);
      }

      const snapshot = await query.get();
      let allNotifications: any[] = snapshot.docs.map(doc => {
        const data = doc.data();
        // Remove id field if it exists
        const { id, ...notificationData } = data;
        return {
          _id: doc.id,
          ...notificationData,
        };
      });

      // Filter by type if provided
      if (type) {
        allNotifications = allNotifications.filter((notif: any) => notif.type === type);
      }

      const total = allNotifications.length;
      const skip = (page - 1) * limit;
      const paginatedNotifications = allNotifications.slice(skip, skip + limit);

      return {
        data: paginatedNotifications,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      this.logger.error('Error fetching notifications from Firestore:', error);
      throw error;
    }
  }

  async findOne(id: string, userId?: string): Promise<any> {
    try {
      if (userId) {
        // Get notification from specific user's collection
        const notificationRef = this.firestore
          .collection('notifications')
          .doc(userId)
          .collection('notifications')
          .doc(id);

        const doc = await notificationRef.get();
        if (!doc.exists) {
          throw new NotFoundException('Notification not found');
        }

        const data = doc.data();
        // Remove id field if it exists
        const { id: _, ...notificationData } = data;
        return {
          _id: doc.id,
          ...notificationData,
        };
      }

      // For admin, search in first user's collection (or implement aggregation)
      const usersResult = await this.userService.findAll(1, 1);
      if (usersResult.data.length === 0) {
        throw new NotFoundException('Notification not found');
      }

      const firstUserId = usersResult.data[0]._id.toString();
      const notificationRef = this.firestore
        .collection('notifications')
        .doc(firstUserId)
        .collection('notifications')
        .doc(id);

      const doc = await notificationRef.get();
      if (!doc.exists) {
        throw new NotFoundException('Notification not found');
      }

      const data = doc.data();
      // Remove id field if it exists
      const { id: _, ...notificationData } = data;
      return {
        _id: doc.id,
        ...notificationData,
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error('Error fetching notification from Firestore:', error);
      throw error;
    }
  }

  async update(
    id: string,
    updateNotificationDto: UpdateNotificationDto,
    updatedBy: string,
  ): Promise<any> {
    try {
      const updateData: any = {
        updatedBy,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      };

      if (updateNotificationDto.title !== undefined) {
        updateData.title = updateNotificationDto.title;
      }
      if (updateNotificationDto.description !== undefined) {
        updateData.description = updateNotificationDto.description;
      }
      if (updateNotificationDto.isActive !== undefined) {
        updateData.isActive = updateNotificationDto.isActive;
      }
      if (updateNotificationDto.type !== undefined) {
        updateData.type = updateNotificationDto.type;
      }
      if (updateNotificationDto.isRead !== undefined) {
        updateData.isRead = updateNotificationDto.isRead;
      }

      // Get all users to update notification in all their collections
      const userIds = await this.userService.findAllIds('active');

      // Update notification in all user collections that have it
      const existingRefs = await this.findExistingNotificationRefs(userIds, id);
      if (existingRefs.length === 0) {
        throw new NotFoundException('Notification not found');
      }

      await this.commitInBatches(
        existingRefs.map((ref) => (batch) => batch.update(ref, updateData)),
      );
      this.logger.log(`Notification updated in Firestore for ${userIds.length} users`);

      // Return updated notification (fetch from a user who has it)
      return this.findOne(id, existingRefs[0].parent.parent.id);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error('Error updating notification in Firestore:', error);
      throw error;
    }
  }

  async remove(id: string): Promise<void> {
    try {
      // Get all users to delete notification from all their collections
      const userIds = await this.userService.findAllIds();

      // Delete notification from all user collections that have it
      const existingRefs = await this.findExistingNotificationRefs(userIds, id);
      if (existingRefs.length === 0) {
        throw new NotFoundException('Notification not found');
      }

      await this.commitInBatches(existingRefs.map((ref) => (batch) => batch.delete(ref)));
      this.logger.log(`Notification deleted from Firestore for ${userIds.length} users`);
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      this.logger.error('Error deleting notification from Firestore:', error);
      throw error;
    }
  }

  /**
   * Save notification to Firestore for a specific user
   * @param userId - User ID
   * @param notificationData - Notification data
   */
  private async saveNotificationToFirestore(userId: string, notificationData: any): Promise<void> {
    try {
      const notificationId = this.firestore.collection('_temp').doc().id;
      const userNotificationRef = this.firestore
        .collection('notifications')
        .doc(userId)
        .collection('notifications')
        .doc(notificationId);

      // Remove id field if it exists in notificationData
      const { id, ...dataWithoutId } = notificationData;

      await userNotificationRef.set({
        ...dataWithoutId,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    } catch (error) {
      this.logger.error(`Error saving notification to Firestore for user ${userId}:`, error);
    }
  }

  /**
   * Send push notification to a specific user
   * @param userId - User ID to send notification to
   * @param title - Notification title
   * @param body - Notification body/message
   * @param data - Optional additional data payload
   */
  async sendPushNotification(
    userId: string,
    title: string,
    body: string,
    data?: Record<string, any>,
  ): Promise<{ success: boolean; message: string }> {
    try {
      // Get FCM tokens for the user
      const fcmTokens = await this.fcmTokenService.findByUserId(userId);

      if (!fcmTokens || fcmTokens.length === 0) {
        return {
          success: false,
          message: `No FCM token found for user ${userId}`,
        };
      }

      const messaging = this.firebaseService.getMessaging();
      const results = [];

      // Send notification to all tokens for the user
      for (const fcmToken of fcmTokens) {
        try {
          const message: any = {
            notification: {
              title,
              body,
            },
            token: fcmToken.token,
          };

          // Add data payload if provided
          if (data) {
            message.data = Object.keys(data).reduce((acc, key) => {
              acc[key] = String(data[key]);
              return acc;
            }, {} as Record<string, string>);
          }

          const response = await messaging.send(message);
          results.push({ token: fcmToken.token, success: true, messageId: response });
        } catch (error) {
          this.logger.error(`Failed to send notification to token ${fcmToken.token}:`, error);

          // If token is invalid, remove it
          if (error.code === 'messaging/invalid-registration-token' ||
            error.code === 'messaging/registration-token-not-registered') {
            await this.fcmTokenService.remove(userId, fcmToken.token);
          }

          results.push({ token: fcmToken.token, success: false, error: error.message });
        }
      }

      const successCount = results.filter(r => r.success).length;
      const totalCount = results.length;

      // Save notification to Firestore for this user
      if (successCount > 0) {
        await this.saveNotificationToFirestore(userId, {
          title,
          description: body,
          type: data?.type || 'announcement',
          isActive: true,
          isRead: false,
          createdBy: 'system',
        });
      }

      return {
        success: successCount > 0,
        message: `Sent ${successCount} out of ${totalCount} notifications`,
      };
    } catch (error) {
      this.logger.error('Error sending push notification:', error);
      return {
        success: false,
        message: `Failed to send push notification: ${error.message}`,
      };
    }
  }

  /**
   * Send push notification to multiple users
   * @param userIds - Array of user IDs
   * @param title - Notification title
   * @param body - Notification body/message
   * @param data - Optional additional data payload
   */
  async sendPushNotificationToMultiple(
    userIds: string[],
    title: string,
    body: string,
    data?: Record<string, any>,
  ): Promise<{ success: number; failed: number; total: number }> {
    let successCount = 0;
    let failedCount = 0;

    for (const userId of userIds) {
      const result = await this.sendPushNotification(userId, title, body, data);
      if (result.success) {
        successCount++;
      } else {
        failedCount++;
      }
    }

    return {
      success: successCount,
      failed: failedCount,
      total: userIds.length,
    };
  }

  /**
   * Send push notification to all users (broadcast)
   * @param title - Notification title
   * @param body - Notification body/message
   * @param data - Optional additional data payload
   */
  async sendPushNotificationToAll(
    title: string,
    body: string,
    data?: Record<string, any>,
  ): Promise<{ success: number; failed: number; total: number }> {
    return this.sendPushNotificationToAllUsers(title, body, data);
  }

  /**
   * Resend an existing notification as a push to all users.
   * It is already in every user's notification list, so it is not saved to Firestore again.
   * @param title - Notification title
   * @param body - Notification body/message
   */
  async resendPushNotificationToAll(
    title: string,
    body: string,
  ): Promise<{ success: number; failed: number; total: number }> {
    return this.sendPushNotificationToAllUsers(title, body, undefined, true);
  }

  /**
   * Send push notification to all users using their FCM tokens
   * @param title - Notification title
   * @param body - Notification body/message
   * @param data - Optional additional data payload
   * @param skipFirestoreSave - Skip saving to Firestore if already saved
   */
  private async sendPushNotificationToAllUsers(
    title: string,
    body: string,
    data?: Record<string, any>,
    skipFirestoreSave: boolean = false,
  ): Promise<{ success: number; failed: number; total: number }> {
    try {
      const messaging = this.firebaseService.getMessaging();

      // Get all FCM tokens
      const allTokens = await this.fcmTokenService.findAllTokens();

      if (!allTokens || allTokens.length === 0) {
        this.logger.warn('No FCM tokens found to send push notifications');
        return {
          success: 0,
          failed: 0,
          total: 0,
        };
      }

      // Prepare data payload
      const dataPayload = data
        ? Object.keys(data).reduce((acc, key) => {
          acc[key] = String(data[key]);
          return acc;
        }, {} as Record<string, string>)
        : undefined;

      // Firebase allows sending to up to 500 tokens at once using sendMulticast
      // For larger batches, we'll split into chunks of 500
      const BATCH_SIZE = 500;
      let successCount = 0;
      let failedCount = 0;

      for (let i = 0; i < allTokens.length; i += BATCH_SIZE) {
        const tokenBatch = allTokens.slice(i, i + BATCH_SIZE);

        try {
          // Prepare base message
          const baseMessage: any = {
            notification: {
              title,
              body,
            },
          };

          if (dataPayload) {
            baseMessage.data = dataPayload;
          }

          // Create messages array for sendEach (one message per token)
          const messages = tokenBatch.map((tokenDoc) => ({
            ...baseMessage,
            token: tokenDoc.token,
          }));

          // Use sendEach to send to multiple tokens
          const response = await messaging.sendEach(messages);

          successCount += response.successCount;
          failedCount += response.failureCount;

          // Remove invalid tokens
          if (response.responses) {
            response.responses.forEach((resp, idx) => {
              if (!resp.success) {
                const error = resp.error;
                if (
                  error?.code === 'messaging/invalid-registration-token' ||
                  error?.code === 'messaging/registration-token-not-registered'
                ) {
                  // Remove invalid token
                  this.fcmTokenService
                    .remove(tokenBatch[idx].userId.toString(), tokenBatch[idx].token)
                    .catch((err) => {
                      this.logger.error(`Failed to remove invalid token: ${err.message}`);
                    });
                }
              }
            });
          }
        } catch (error) {
          this.logger.error(`Error sending batch ${i / BATCH_SIZE + 1}:`, error);
          failedCount += tokenBatch.length;
        }
      }

      this.logger.log(
        `Push notification broadcast completed: ${successCount} success, ${failedCount} failed out of ${allTokens.length} total`,
      );

      // Save notification to Firestore for all users (skip if already saved)
      if (!skipFirestoreSave && (successCount > 0 || allTokens.length > 0)) {
        try {
          const notificationId = this.firestore.collection('_temp').doc().id;
          const userIds = await this.userService.findAllIds('active');

          const notificationData = {
            title,
            description: body,
            type: data?.type || 'announcement',
            isActive: true,
            isRead: false,
            createdBy: 'system',
          };

          await this.commitInBatches(
            userIds.map((userId) => (batch) => {
              const userNotificationRef = this.firestore
                .collection('notifications')
                .doc(userId)
                .collection('notifications')
                .doc(notificationId);
              batch.set(userNotificationRef, {
                ...notificationData,
                createdAt: admin.firestore.FieldValue.serverTimestamp(),
                updatedAt: admin.firestore.FieldValue.serverTimestamp(),
              });
            }),
          );
          this.logger.log(`Notification saved to Firestore for ${userIds.length} users`);
        } catch (error) {
          this.logger.error('Error saving notification to Firestore:', error);
        }
      }

      return {
        success: successCount,
        failed: failedCount,
        total: allTokens.length,
      };
    } catch (error) {
      this.logger.error('Error sending broadcast notification to all users:', error);
      return {
        success: 0,
        failed: 0,
        total: 0,
      };
    }
  }
}

