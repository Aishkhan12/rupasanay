import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import * as admin from 'firebase-admin';
import { Model, Types } from 'mongoose';
import { FirebaseService } from './firebase.service';
import { Amount, AmountDocument } from '../../users/amount.schema';

@Injectable()
export class AmountService {
  private readonly COLLECTION_NAME = 'amounts';

  constructor(
    private firebaseService: FirebaseService,
    @InjectModel(Amount.name) private amountModel: Model<AmountDocument>,
  ) { }

  private get firestore(): admin.firestore.Firestore {
    return this.firebaseService.getFirestore();
  }

  /**
   * Get user balance from Firebase (with MongoDB sync)
   * @param userId - User ID
   * @returns Balance amount (default: 0)
   */
  async getBalance(userId: string): Promise<number> {
    try {
      const userIdObjectId = new Types.ObjectId(userId);
      
      // Try to get from MongoDB first
      const mongoAmount = await this.amountModel.findOne({ userId: userIdObjectId });
      if (mongoAmount) {
        return mongoAmount.balance || 0;
      }

      // If not in MongoDB, get from Firebase
      const docRef = this.firestore
        .collection(this.COLLECTION_NAME)
        .doc(userId);

      const doc = await docRef.get();

      if (!doc.exists) {
        // If document doesn't exist, create it with balance 0 in both
        await this.setBalance(userId, 0);
        return 0;
      }

      const data = doc.data();
      const balance = data?.balance || 0;

      // Sync to MongoDB if not exists
      await this.amountModel.findOneAndUpdate(
        { userId: userIdObjectId },
        { userId: userIdObjectId, balance },
        { upsert: true, new: true }
      );

      return balance;
    } catch (error) {
      console.error(`Error getting balance for user ${userId}:`, error);
      throw error;
    }
  }

  /**
   * Set user balance in Firebase and MongoDB
   * @param userId - User ID
   * @param balance - Balance amount
   */
  async setBalance(userId: string, balance: number): Promise<void> {
    try {
      const userIdObjectId = new Types.ObjectId(userId);
      
      // Save to Firebase
      const docRef = this.firestore
        .collection(this.COLLECTION_NAME)
        .doc(userId);

      await docRef.set(
        {
          userId,
          balance,
          updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        },
        { merge: true }
      );

      // Save to MongoDB
      await this.amountModel.findOneAndUpdate(
        { userId: userIdObjectId },
        { userId: userIdObjectId, balance },
        { upsert: true, new: true }
      );
    } catch (error) {
      console.error(`Error setting balance for user ${userId}:`, error);
      throw error;
    }
  }

  /**
   * Update user balance (add or subtract)
   * @param userId - User ID
   * @param amount - Amount to add (positive) or subtract (negative)
   * @returns New balance
   */
  async updateBalance(userId: string, amount: number): Promise<number> {
    try {
      const currentBalance = await this.getBalance(userId);
      const newBalance = currentBalance + amount;

      if (newBalance < 0) {
        throw new Error('Insufficient balance');
      }

      await this.setBalance(userId, newBalance);
      return newBalance;
    } catch (error) {
      console.error(`Error updating balance for user ${userId}:`, error);
      throw error;
    }
  }

  /**
   * Add balance to user account
   * @param userId - User ID
   * @param amount - Amount to add
   * @returns New balance
   */
  async addBalance(userId: string, amount: number): Promise<number> {
    return this.updateBalance(userId, amount);
  }

  /**
   * Deduct balance from user account
   * @param userId - User ID
   * @param amount - Amount to deduct
   * @returns New balance
   */
  async deductBalance(userId: string, amount: number): Promise<number> {
    return this.updateBalance(userId, -amount);
  }

  /**
   * Check if user has sufficient balance
   * @param userId - User ID
   * @param requiredAmount - Required amount
   * @returns True if balance is sufficient
   */
  async hasSufficientBalance(userId: string, requiredAmount: number): Promise<boolean> {
    const balance = await this.getBalance(userId);
    return balance >= requiredAmount;
  }
}

