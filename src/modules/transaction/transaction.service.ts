import { Injectable } from '@nestjs/common';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { PrismaService } from 'src/common/prisma/prisma.service';
import { BookingService } from 'src/common/booked/booked.service';
import axios from 'axios';

@Injectable()
export class TransactionService {
  constructor(
    private prismaService: PrismaService,
    private bookingService: BookingService,
  ) {}

  async create(createTransactionDto: CreateTransactionDto) {
    const {user_id, payment_method, type_payment, date, package_id, product_id} = createTransactionDto;
    const bookingCode = this.bookingService.generateBookingCode(date);


    const user = await this.prismaService.user.findFirst({
      where: {
        id: user_id
      },
    })
    console.log(user);

    // normalize package_id and product_id to arrays so we can use Prisma's `in` filter
    const packageIds = Array.isArray(package_id) ? package_id.filter(Boolean) : (package_id ? [package_id] : []);
    const productIds = Array.isArray(product_id) ? product_id.filter(Boolean) : (product_id ? [product_id] : []);

    const packages = await this.prismaService.package.findMany({
      where: packageIds.length ? { id: { in: packageIds } } : {},
      include:{
        product: true
      },
    })

    // console.log(packages);
    const amount = packages.reduce((sum, pkg) => sum + (pkg.price || 0), 0);
    // console.log(amount);


    const products = await this.prismaService.product.findMany({
      where: productIds.length ? { id: { in: productIds } } : {},
      include: {
        Package: packageIds.length
          ? {
              where: { id: { in: packageIds } },
              select: { name: true, description: true, price: true },
            }
          : { select: { name: true, description: true, price: true } },
      },
    });

// console.log(products);

    const username = this.bookingService.createFirstnameLastname(user?.name || "")
    const {firstname, lastname} = username


    const items = packages.map(pkg => ({
        name: pkg.name,
        quantity: "1",
        category: pkg.product.name,
        description: pkg.description,
        unitPrice: pkg.price.toString()
    }));

    console.log(items);
    
    
     const body = {
      customer: {
         email: `${user?.email}`,
         firstName: `${firstname}`,
         lastName: `${lastname}`,
         mobilePhone: "+6281286288844"
       },
       order: {
         id: `${bookingCode}`,
         amount: `${amount}`,
         description: "Testing",
         item: items
      },
      url: {
        callbackUrl: "https://sandbox.finpay.co.id/simdev/finpay/result/resultsuccess.php",
        successUrl: "https://sandbox.finpay.co.id/simdev/finpay/result/resultsuccess.php",
        failUrl: "https://sandbox.finpay.co.id/simdev/finpay/result/resultfailed.php"
      },
      sourceOfFunds: {
        type: "dana"
      }
    }

    const authToken = this.bookingService.createAuthToken(process.env.MERCHANT_ID || "", process.env.MERCHANT_KEY || "")
    console.log(authToken);

    const response = await axios.post('https://devo.finnet.co.id/pg/payment/card/initiate', body, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${authToken}`,
    },
});

// VEVGQTY5MzpXNWVLa09hTTNncEJRRTJxUFVzNmQ3RjliSTRYdmZTQw==
    
  }

  findAll() {
    return `This action returns all transaction`;
  }

  findOne(id: number) {
    return `This action returns a #${id} transaction`;
  }

  update(id: number, updateTransactionDto: UpdateTransactionDto) {
    return `This action updates a #${id} transaction`;
  }

  remove(id: number) {
    return `This action removes a #${id} transaction`;
  }

  
}
