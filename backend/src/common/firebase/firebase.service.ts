import { Injectable, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as admin from 'firebase-admin';
import * as fs from 'fs';
import * as path from 'path';

@Injectable()
export class FirebaseService implements OnModuleInit {
  private firebaseApp: admin.app.App;

  constructor(private configService: ConfigService) { }

  onModuleInit() {
    this.initializeFirebase();
  }

  private initializeFirebase() {
    try {
      // Check if Firebase is already initialized
      if (admin.apps.length > 0) {
        this.firebaseApp = admin.apps[0];
        return;
      }

      // Priority 1: Check for service account file path
      const serviceAccountPath = this.configService.get<string>('FIREBASE_SERVICE_ACCOUNT_PATH');

      if (serviceAccountPath) {
        const resolvedPath = path.isAbsolute(serviceAccountPath)
          ? serviceAccountPath
          : path.join(process.cwd(), serviceAccountPath);

        if (fs.existsSync(resolvedPath)) {
          const serviceAccount = require(resolvedPath);
          this.firebaseApp = admin.initializeApp({
            credential: admin.credential.cert(serviceAccount),
          });
          console.log('Firebase Admin SDK initialized successfully from file:', resolvedPath);
          return;
        } else {
          console.warn(`Firebase service account file not found at: ${resolvedPath}`);
        }
      }

      // Priority 2: Check for service account JSON string in environment variable
      const serviceAccount = this.configService.get<string>('FIREBASE_SERVICE_ACCOUNT');

      if (serviceAccount) {
        // If service account JSON is provided as string
        const serviceAccountJson = JSON.parse(serviceAccount);
        this.firebaseApp = admin.initializeApp({
          credential: admin.credential.cert(serviceAccountJson),
        });
        console.log('Firebase Admin SDK initialized successfully from environment variable');
        return;
      }

      // Priority 3: Use individual environment variables
      const projectId = this.configService.get<string>('FIREBASE_PROJECT_ID');
      const clientEmail = this.configService.get<string>('FIREBASE_CLIENT_EMAIL');
      const privateKey = this.configService.get<string>('FIREBASE_PRIVATE_KEY')?.replace(/\\n/g, '\n');

      if (projectId && clientEmail && privateKey) {
        this.firebaseApp = admin.initializeApp({
          credential: admin.credential.cert({
            projectId,
            clientEmail,
            privateKey,
          }),
        });
        console.log('Firebase Admin SDK initialized successfully from individual environment variables');
        return;
      }

      // Priority 4: Try default location (config/firebase-service-account.json)
      const defaultPath = path.join(process.cwd(), 'config', 'firebase-service-account.json');
      if (fs.existsSync(defaultPath)) {
        const serviceAccount = require(defaultPath);
        this.firebaseApp = admin.initializeApp({
          credential: admin.credential.cert(serviceAccount),
        });
        console.log('Firebase Admin SDK initialized successfully from default path:', defaultPath);
        return;
      }

      // Fallback: Use default credentials (for Google Cloud environments)
      this.firebaseApp = admin.initializeApp({
        credential: admin.credential.applicationDefault(),
      });
      console.log('Firebase Admin SDK initialized with application default credentials');
    } catch (error) {
      console.error('Error initializing Firebase Admin SDK:', error);
      throw error;
    }
  }

  getMessaging(): admin.messaging.Messaging {
    if (!this.firebaseApp) {
      throw new Error('Firebase Admin SDK not initialized');
    }
    return admin.messaging(this.firebaseApp);
  }

  getApp(): admin.app.App {
    if (!this.firebaseApp) {
      throw new Error('Firebase Admin SDK not initialized');
    }
    return this.firebaseApp;
  }

  getFirestore(): admin.firestore.Firestore {
    if (!this.firebaseApp) {
      throw new Error('Firebase Admin SDK not initialized');
    }
    return admin.firestore(this.firebaseApp);
  }
}

