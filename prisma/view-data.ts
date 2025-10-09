import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function viewData() {
  //console.log('=== DATABASE CONTENT ===\n');

  // Get all users
  const users = await prisma.user.findMany();
  //console.log(`👥 USERS (${users.length} total):`);
  users.forEach(user => {
    //console.log(`   ID: ${user.id} | ${user.name} | ${user.email}`);
  });

  //console.log('\n📦 PRODUCTS:');
  const products = await prisma.product.findMany({
    include: {
      Package: true
    }
  });
  
  products.forEach(product => {
    //console.log(`   ID: ${product.id} | ${product.name} (${product.Package.length} packages)`);
  });

  //console.log('\n🎁 PACKAGES WITH RELATIONSHIPS:');
  const packages = await prisma.package.findMany({
    include: {
      product: true
    }
  });

  packages.forEach(pkg => {
    //console.log(`   ID: ${pkg.id} | ${pkg.name}`);
    //console.log(`      Product: ${pkg.product.name}`);
    //console.log(`      Price: Rp ${pkg.price.toLocaleString()}`);
    //console.log(`      Description: ${pkg.description.substring(0, 60)}...`);
    //console.log('');
  });

  //console.log('=== END OF DATA ===');
}

viewData()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error('Error:', e);
    await prisma.$disconnect();
    process.exit(1);
  });