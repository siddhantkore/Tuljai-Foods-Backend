import bcrypt from 'bcryptjs';
import User, { UserRole } from './models/user.model';
import sequelize from './config/db.config';
import dotenv from 'dotenv';

dotenv.config();

const seedAdmin = async () => {
  try {
    await sequelize.sync();

    const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'password123';

    const existingAdmin = await User.findOne({ where: { email: adminEmail } });

    if (existingAdmin) {
      console.log('Admin user already exists.');
      return;
    }

    const hashedPassword = await bcrypt.hash(adminPassword, 10);

    await User.create({
      name: 'Admin User',
      email: adminEmail,
      password: hashedPassword,
      role: UserRole.ADMIN,
    });

    console.log('Admin user created successfully.');
  } catch (error) {
    console.error('Error seeding admin user:', error);
  } finally {
    await sequelize.close();
  }
};

seedAdmin();
