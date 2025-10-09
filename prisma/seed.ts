import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  //console.log('Start seeding...');

  // Clear existing data (optional - remove if you want to keep existing data)
  //console.log('Clearing existing data...');
  await prisma.payment.deleteMany({});
  await prisma.booking.deleteMany({});
  await prisma.package.deleteMany({});
  await prisma.product.deleteMany({});
  await prisma.user.deleteMany({});

  // Seed Users
  //console.log('Seeding users...');
  const users = await Promise.all([
    prisma.user.create({
      data: {
        email: 'john.doe@example.com',
        name: 'John Doe',
      },
    }),
    prisma.user.create({
      data: {
        email: 'jane.smith@example.com',
        name: 'Jane Smith',
      },
    }),
    prisma.user.create({
      data: {
        email: 'mike.johnson@example.com',
        name: 'Mike Johnson',
      },
    }),
    prisma.user.create({
      data: {
        email: 'sarah.wilson@example.com',
        name: 'Sarah Wilson',
      },
    }),
    prisma.user.create({
      data: {
        email: 'david.brown@example.com',
        name: 'David Brown',
      },
    }),
  ]);

  //console.log(`Created ${users.length} users`);

  // Seed Products
  //console.log('Seeding products...');
  const products = await Promise.all([
    prisma.product.create({
      data: {
        name: 'Medical Check-up',
      },
    }),
    prisma.product.create({
      data: {
        name: 'Dental Care',
      },
    }),
    prisma.product.create({
      data: {
        name: 'Laboratory Tests',
      },
    }),
    prisma.product.create({
      data: {
        name: 'Vaccination',
      },
    }),
    prisma.product.create({
      data: {
        name: 'Consultation',
      },
    }),
  ]);

  //console.log(`Created ${products.length} products`);

  // Seed Packages
  //console.log('Seeding packages...');
  const packages = await Promise.all([
    // Medical Check-up packages
    prisma.package.create({
      data: {
        name: 'Basic Health Check-up',
        price: 250000,
        description: 'Comprehensive basic health screening including blood pressure, weight, height, and basic blood tests.',
        productId: products[0].id, // Medical Check-up
      },
    }),
    prisma.package.create({
      data: {
        name: 'Premium Health Check-up',
        price: 500000,
        description: 'Complete health screening with advanced diagnostics including ECG, X-ray, and comprehensive blood panel.',
        productId: products[0].id, // Medical Check-up
      },
    }),
    prisma.package.create({
      data: {
        name: 'Executive Health Check-up',
        price: 1000000,
        description: 'VIP health screening with full body scan, cardiac stress test, and consultation with specialist doctors.',
        productId: products[0].id, // Medical Check-up
      },
    }),

    // Dental Care packages
    prisma.package.create({
      data: {
        name: 'Basic Dental Check-up',
        price: 150000,
        description: 'Regular dental examination and cleaning with fluoride treatment.',
        productId: products[1].id, // Dental Care
      },
    }),
    prisma.package.create({
      data: {
        name: 'Dental Treatment Package',
        price: 300000,
        description: 'Includes dental filling, scaling, and polishing with oral health consultation.',
        productId: products[1].id, // Dental Care
      },
    }),

    // Laboratory Tests packages
    prisma.package.create({
      data: {
        name: 'Basic Lab Package',
        price: 200000,
        description: 'Complete blood count, blood sugar, cholesterol, and urine analysis.',
        productId: products[2].id, // Laboratory Tests
      },
    }),
    prisma.package.create({
      data: {
        name: 'Comprehensive Lab Package',
        price: 400000,
        description: 'Advanced blood tests including liver function, kidney function, thyroid, and diabetes panel.',
        productId: products[2].id, // Laboratory Tests
      },
    }),

    // Vaccination packages
    prisma.package.create({
      data: {
        name: 'COVID-19 Vaccination',
        price: 100000,
        description: 'COVID-19 vaccine with health screening and certificate.',
        productId: products[3].id, // Vaccination
      },
    }),
    prisma.package.create({
      data: {
        name: 'Flu Vaccination',
        price: 75000,
        description: 'Annual influenza vaccine with pre-vaccination consultation.',
        productId: products[3].id, // Vaccination
      },
    }),
    prisma.package.create({
      data: {
        name: 'Travel Vaccination Package',
        price: 350000,
        description: 'Comprehensive vaccination package for international travel including Hepatitis A/B, Typhoid, and Yellow Fever.',
        productId: products[3].id, // Vaccination
      },
    }),

    // Consultation packages
    prisma.package.create({
      data: {
        name: 'General Doctor Consultation',
        price: 125000,
        description: 'Online or offline consultation with general practitioner including basic health advice.',
        productId: products[4].id, // Consultation
      },
    }),
    prisma.package.create({
      data: {
        name: 'Specialist Consultation',
        price: 250000,
        description: 'Consultation with specialist doctor (cardiologist, neurologist, etc.) with detailed examination.',
        productId: products[4].id, // Consultation
      },
    }),
  ]);

  //console.log(`Created ${packages.length} packages`);

  // Display summary
  //console.log('\n=== SEEDING SUMMARY ===');
  //console.log(`✅ Users: ${users.length} created`);
  //console.log(`✅ Products: ${products.length} created`);
  //console.log(`✅ Packages: ${packages.length} created`);
  
  //console.log('\n=== CREATED DATA ===');
  
  //console.log('\nUsers:');
  users.forEach((user, index) => {
    //console.log(`  ${index + 1}. ${user.name} (${user.email}) - ID: ${user.id}`);
  });

  //console.log('\nProducts:');
  products.forEach((product, index) => {
    //console.log(`  ${index + 1}. ${product.name} - ID: ${product.id}`);
  });

  //console.log('\nPackages:');
  packages.forEach((pkg, index) => {
    const product = products.find(p => p.id === pkg.productId);
    //console.log(`  ${index + 1}. ${pkg.name} (${product?.name}) - Rp ${pkg.price.toLocaleString()} - ID: ${pkg.id}`);
  });

  //console.log('\nSeeding finished successfully! 🌱');
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('Error during seeding:', e);
    await prisma.$disconnect();
    process.exit(1);
  });