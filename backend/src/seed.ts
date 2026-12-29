import { existsSync } from 'fs';
import mongoose from 'mongoose';
import { Admin, AdminSchema } from './admin/admin.schema';

// Creates the first super admin so you can log in to the admin panel.
// Safe to run again: an existing account is left alone unless
// --reset-password is passed.
async function seed() {
  if (existsSync('.env')) {
    process.loadEnvFile('.env'); // Never overrides variables that are already set
  }

  const { MONGODB_URI, SEED_ADMIN_PASSWORD: password } = process.env;
  const email = process.env.SEED_ADMIN_EMAIL?.trim();
  const name = process.env.SEED_ADMIN_NAME || 'Super Admin';

  if (!MONGODB_URI || !email || !password) {
    throw new Error('Set MONGODB_URI, SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD in backend/.env');
  }
  if (password.length < 8) {
    throw new Error('SEED_ADMIN_PASSWORD must be at least 8 characters');
  }

  await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 15000 });
  console.log(`Connected to ${mongoose.connection.host}/${mongoose.connection.name}`);

  const adminModel = mongoose.model(Admin.name, AdminSchema);
  const existing = await adminModel.findOne({ email });

  if (!existing) {
    // The schema's pre-save hook hashes the password.
    await adminModel.create({ name, email, password, isSuperAdmin: true, status: true });
    console.log(`Super admin created: ${email}`);
  } else if (process.argv.includes('--reset-password')) {
    existing.password = password;
    await existing.save();
    console.log(`Password reset: ${email}`);
  } else {
    console.log(`Admin already exists, nothing changed: ${email} (use --reset-password to change it)`);
  }
}

seed()
  .catch((error) => {
    console.error(`Seed failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
