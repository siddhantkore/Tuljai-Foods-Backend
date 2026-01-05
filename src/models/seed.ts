import sequelize from '../config/db.config';
import User, { UserRole } from './user.model';
import Product from './product.model';
import Category from './category.model';
import bcrypt from 'bcryptjs';

const seedDatabase = async () => {
  try {
    // Create admin users
    const admins = [
      { name: 'Admin User', email: 'admin@tuljaifoods.com', password: 'admin123' },
      { name: 'Sid', email: 'sid@gmail.com', password: 'Sid@123' },
      { name: 'Admin', email: 'admin@tuljaifoods.in', password: 'admin@123' },
    ];

    for (const admin of admins) {
      const adminExists = await User.findOne({ where: { email: admin.email } });
      if (!adminExists) {
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(admin.password, salt);

        await User.create({
          name: admin.name,
          email: admin.email,
          password: hashedPassword,
          role: UserRole.ADMIN,
        });
        console.log(`Admin user ${admin.name} created`);
      }
    }

    // Create categories
    const categories = [
      { name: 'HANDMADE_SWEETS', description: 'Traditional handmade sweets.' },
      { name: 'SNACKS', description: 'A variety of savory snacks.' },
      { name: 'PULSES_GRAINS', description: 'Essential pulses and grains.' },
      { name: 'PICKLES', description: 'Homemade pickles.' },
      { name: 'SPICES_MASALAS', description: 'Aromatic spices and masalas.' },
      { name: 'NUTS_SEEDS', description: 'Healthy nuts and seeds.' },
      { name: 'TRADITIONAL_SEEDS_HERBS', description: 'Traditional seeds and herbs.' },
      { name: 'NATURAL_OILS', description: 'Cold-pressed natural oils.' },
    ];

    const categoryMap: { [key: string]: number } = {};
    for (const cat of categories) {
      const [category] = await Category.findOrCreate({
        where: { name: cat.name },
        defaults: cat,
      });
      categoryMap[cat.name] = category.id;
    }

    // Create sample products
    const products = [
      // Handmade Sweets
      {
        name: 'Traditional Ladoo',
        description: 'Authentic handmade ladoo made with pure ghee and natural ingredients. Perfect for festivals and celebrations.',
        price: 150.00,
        categoryId: categoryMap['HANDMADE_SWEETS'],
        stock: 50,
        soldQuantity: 25,
        averageRating: 4.8,
        reviewCount: 12,
        isActive: true,
      },
      {
        name: 'Festival Barfi',
        description: 'Delicious barfi made with fresh milk and traditional recipes. Available for Diwali and other festivals.',
        price: 200.00,
        categoryId: categoryMap['HANDMADE_SWEETS'],
        stock: 30,
        soldQuantity: 18,
        averageRating: 4.7,
        reviewCount: 8,
        isActive: true,
      },
      {
        name: 'Custom Celebration Sweets',
        description: 'Custom-made sweets for weddings, birthdays, and special occasions. Minimum order required.',
        price: 300.00,
        categoryId: categoryMap['HANDMADE_SWEETS'],
        stock: 20,
        soldQuantity: 5,
        averageRating: 4.9,
        reviewCount: 15,
        isActive: true,
      },

      // Snacks
      {
        name: 'Handmade Potato Chips',
        description: 'Crispy potato chips made with fresh potatoes and natural oils. No preservatives added.',
        price: 80.00,
        categoryId: categoryMap['SNACKS'],
        stock: 100,
        soldQuantity: 67,
        averageRating: 4.5,
        reviewCount: 23,
        isActive: true,
      },
      {
        name: 'Banana Chips',
        description: 'Traditional Kerala-style banana chips fried in coconut oil. Healthy and delicious.',
        price: 120.00,
        categoryId: categoryMap['SNACKS'],
        stock: 75,
        soldQuantity: 42,
        averageRating: 4.6,
        reviewCount: 18,
        isActive: true,
      },
      {
        name: 'Handmade Biscuits',
        description: 'Freshly baked biscuits made with whole wheat flour and natural sweeteners.',
        price: 90.00,
        categoryId: categoryMap['SNACKS'],
        stock: 60,
        soldQuantity: 38,
        averageRating: 4.4,
        reviewCount: 14,
        isActive: true,
      },

      // Pulses & Grains
      {
        name: 'Organic Wheat Atta',
        description: 'Finely ground whole wheat flour from organically grown wheat. Perfect for making chapatis and parathas.',
        price: 250.00,
        categoryId: categoryMap['PULSES_GRAINS'],
        stock: 200,
        soldQuantity: 145,
        averageRating: 4.7,
        reviewCount: 31,
        isActive: true,
      },
      {
        name: 'Premium Basmati Rice',
        description: 'Long grain basmati rice grown in the fertile plains. Aromatic and perfect for biryani.',
        price: 180.00,
        categoryId: categoryMap['PULSES_GRAINS'],
        stock: 150,
        soldQuantity: 89,
        averageRating: 4.8,
        reviewCount: 27,
        isActive: true,
      },
      {
        name: 'Red Kidney Beans (Rajma)',
        description: 'High-quality red kidney beans perfect for making traditional rajma masala.',
        price: 160.00,
        categoryId: categoryMap['PULSES_GRAINS'],
        stock: 120,
        soldQuantity: 76,
        averageRating: 4.5,
        reviewCount: 19,
        isActive: true,
      },

      // Pickles
      {
        name: 'Mixed Vegetable Pickle',
        description: 'Traditional mixed vegetable pickle made with mango, lemon, and spices. No artificial colors.',
        price: 140.00,
        categoryId: categoryMap['PICKLES'],
        stock: 80,
        soldQuantity: 52,
        averageRating: 4.6,
        reviewCount: 16,
        isActive: true,
      },
      {
        name: 'Mango Pickle',
        description: 'Spicy and tangy mango pickle made with raw mangoes and authentic spices.',
        price: 130.00,
        categoryId: categoryMap['PICKLES'],
        stock: 70,
        soldQuantity: 41,
        averageRating: 4.7,
        reviewCount: 22,
        isActive: true,
      },

      // Spices & Masalas
      {
        name: 'Red Chilli Powder',
        description: 'Premium quality red chilli powder made from the finest Kashmiri chillies.',
        price: 120.00,
        categoryId: categoryMap['SPICES_MASALAS'],
        stock: 90,
        soldQuantity: 63,
        averageRating: 4.5,
        reviewCount: 17,
        isActive: true,
      },
      {
        name: 'Turmeric Powder (Haldi)',
        description: 'Pure turmeric powder with natural curcumin. No additives or preservatives.',
        price: 80.00,
        categoryId: categoryMap['SPICES_MASALAS'],
        stock: 110,
        soldQuantity: 78,
        averageRating: 4.4,
        reviewCount: 25,
        isActive: true,
      },
      {
        name: 'Garam Masala',
        description: 'Authentic blend of spices including cinnamon, cardamom, cloves, and more.',
        price: 150.00,
        categoryId: categoryMap['SPICES_MASALAS'],
        stock: 85,
        soldQuantity: 49,
        averageRating: 4.8,
        reviewCount: 21,
        isActive: true,
      },

      // Nuts & Seeds
      {
        name: 'Premium Almonds',
        description: 'California almonds, rich in nutrients and perfect for snacking or cooking.',
        price: 450.00,
        categoryId: categoryMap['NUTS_SEEDS'],
        stock: 60,
        soldQuantity: 34,
        averageRating: 4.9,
        reviewCount: 28,
        isActive: true,
      },
      {
        name: 'Cashew Nuts',
        description: 'Whole cashew nuts, perfect for making kaju katli or as a healthy snack.',
        price: 500.00,
        categoryId: categoryMap['NUTS_SEEDS'],
        stock: 55,
        soldQuantity: 29,
        averageRating: 4.8,
        reviewCount: 24,
        isActive: true,
      },
      {
        name: 'Peanuts',
        description: 'Fresh groundnuts, perfect for making peanut butter or as a snack.',
        price: 100.00,
        categoryId: categoryMap['NUTS_SEEDS'],
        stock: 150,
        soldQuantity: 98,
        averageRating: 4.3,
        reviewCount: 15,
        isActive: true,
      },

      // Traditional Seeds & Herbs
      {
        name: 'Javas Seeds',
        description: 'Traditional javas seeds used in Ayurvedic medicine and cooking.',
        price: 200.00,
        categoryId: categoryMap['TRADITIONAL_SEEDS_HERBS'],
        stock: 40,
        soldQuantity: 18,
        averageRating: 4.6,
        reviewCount: 12,
        isActive: true,
      },
      {
        name: 'Sabja Seeds (Basil Seeds)',
        description: 'Nutritious basil seeds, perfect for drinks and desserts.',
        price: 180.00,
        categoryId: categoryMap['TRADITIONAL_SEEDS_HERBS'],
        stock: 45,
        soldQuantity: 22,
        averageRating: 4.5,
        reviewCount: 14,
        isActive: true,
      },
      {
        name: 'Methi Seeds',
        description: 'Fenugreek seeds known for their health benefits and culinary uses.',
        price: 70.00,
        categoryId: categoryMap['TRADITIONAL_SEEDS_HERBS'],
        stock: 80,
        soldQuantity: 51,
        averageRating: 4.4,
        reviewCount: 19,
        isActive: true,
      },

      // Natural Oils
      {
        name: 'Cold Pressed Peanut Oil',
        description: 'Pure peanut oil extracted using traditional cold press method. Rich in healthy fats.',
        price: 280.00,
        categoryId: categoryMap['NATURAL_OILS'],
        stock: 35,
        soldQuantity: 17,
        averageRating: 4.7,
        reviewCount: 13,
        isActive: true,
      },
      {
        name: 'Sesame Oil (Til Oil)',
        description: 'Traditional sesame oil perfect for cooking and Ayurvedic treatments.',
        price: 220.00,
        categoryId: categoryMap['NATURAL_OILS'],
        stock: 40,
        soldQuantity: 23,
        averageRating: 4.6,
        reviewCount: 16,
        isActive: true,
      },
      {
        name: 'Javas Oil',
        description: 'Rare javas oil extracted from traditional seeds. Used in aromatherapy and cooking.',
        price: 350.00,
        categoryId: categoryMap['NATURAL_OILS'],
        stock: 25,
        soldQuantity: 8,
        averageRating: 4.9,
        reviewCount: 9,
        isActive: true,
      },
    ];

    for (const productData of products) {
      const existingProduct = await Product.findOne({
        where: { name: productData.name }
      });

      if (!existingProduct) {
        await Product.create(productData);
        console.log(`Created product: ${productData.name}`);
      }
    }

    console.log('Database seeded successfully');
  } catch (error) {
    console.error('Error seeding database:', error);
  }
};

export default seedDatabase;