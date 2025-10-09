import { Injectable } from '@nestjs/common';
import { CreateTransactionDto } from './dto/create-transaction.dto';
import { UpdateTransactionDto } from './dto/update-transaction.dto';
import { PrismaService } from 'src/common/prisma/prisma.service';
import { BookingService } from 'src/common/booked/booked.service';
import {Booking, StatusPayment} from "@prisma/client"
import axios from 'axios';
import { CreateBookingDto } from './dto/create-booking.dto';
import { PrismaClient } from '@prisma/client';
import { formatDateString, formatTimeString } from 'src/common/helper/formatDate';

@Injectable()
export class TransactionService {
  constructor(
    private prismaService: PrismaService,
    private bookingService: BookingService,
  ) {}
 async create(createTransactionDto: CreateTransactionDto) {
    const {user_id, payment_method, type_payment, date, package_id, product_id} = createTransactionDto;
    const bookingCode = this.bookingService.generateBookingCode(date);

    const formattedDate = formatDateString(date)
    const formattedTime = formatTimeString(date)
    console.log(formattedDate);
    console.log(formattedTime);
    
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

    // CREATE BOOKING
    // Normalize and validate user_id for booking (Prisma expects Int)
    const userIdForBooking = Number(user_id);

    if (!userIdForBooking || Number.isNaN(userIdForBooking)) {
      throw new Error('Invalid or missing user_id for booking');
    }

    // Normalize package_id(s) to array
    let packageIdsForBooking: number[] = [];
    if (Array.isArray(package_id)) {
      packageIdsForBooking = package_id.map(id => Number(id)).filter(id => !Number.isNaN(id));
    } else if (package_id !== undefined && package_id !== null) {
      const singleId = Number(package_id);
      if (!Number.isNaN(singleId)) {
        packageIdsForBooking = [singleId];
      }
    }

    if (packageIdsForBooking.length === 0) {
      throw new Error('Invalid or missing package_id for booking');
    }

    // Create bookings for each package
    let bookings: Booking[] = [];
    try {
      for (const packageId of packageIdsForBooking) {
        const booking = await this.prismaService.booking.create({
          data: {
            bookingCode: bookingCode, // Same booking code for all packages
            bookingDate: formattedDate,
            bookingTime: formattedTime,
            userId: userIdForBooking,
            packageId: packageId,
          },
        });
        bookings.push(booking);
        console.log(`Booking created for package ${packageId}:`, booking);
      }
      console.log(`Total bookings created: ${bookings.length} with booking code: ${bookingCode}`);
    } catch (error) {
      console.error('Failed to create booking:', error);
      throw error;
    }
    
    
    const items = packages.map(pkg => ({
        name: pkg.name,
        quantity: "1",
        category: pkg.product.name,
        description: pkg.description,
        unitPrice: pkg.price.toString()
    }));

    console.log(items);
    
    let typePayment:string = "";

    switch (payment_method) {
      case "e-money":
        console.log(payment_method,"Ini menggunakan E-money");
        if (type_payment === "dana") {
          typePayment = "dana"
          console.log(typePayment);

        } else if(type_payment === "Ovo"){
          typePayment = "ovo"
          console.log(typePayment);

        } else if(type_payment === "LinkAja Applink"){
          typePayment = "linkaja"
          console.log(typePayment);

        }

        break;
      case "virtual_account": 
      console.log(payment_method,"Ini menggunakan Virtual Account");
        if (type_payment === "Virtual Account BCA") {
          typePayment = "vabca"
          console.log(typePayment);
        } else if(type_payment === "Virtual Account Mandiri"){
          typePayment = "vamandiri"
          console.log(typePayment);
        }

      break;
      case "qris":
      console.log(payment_method,"Ini menggunakan Qris");
      if (type_payment === "QRIS") {
          typePayment = "qris"
          console.log(typePayment);
        }
      

      break
      default:typePayment="Payment type not found";
      console.log(typePayment);
      
        break;
    }
    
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
        type: `${typePayment}`
      }
    }

    

    console.log(body);
    

    const authToken = this.bookingService.createAuthToken(process.env.MERCHANT_ID || "", process.env.MERCHANT_KEY || "")
    console.log(authToken);

    const response = await axios.post('https://devo.finnet.co.id/pg/payment/card/initiate', body, {
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Basic ${authToken}`,
        },
    });

console.log(response.data);

//status = 'pending'
//payment_gateway_id = 'booking code'
//price = amount
//bookingId = booking => id
//item name = merge all data name
//checkout link = response.data.redirecturl

// CREATE PAYMENT RECORDS
// Combine all item names for the payment record
const itemNames = packages.map(pkg => pkg.name).join(', ');

// Create payment record for each booking
try {
  for (const booking of bookings) {
    const paymentData = {
      paymentGatewayId: bookingCode,
      status: StatusPayment.PENDING,
      price: amount,
      itemName: itemNames,
      checkoutLink: response.data.redirecturl || "",
      bookingId: booking.id
    };

    const payment = await this.prismaService.payment.create({
      data: paymentData
    });

    console.log(`Payment created for booking ${booking.id}:`, payment);
  }
  console.log(`Total payments created: ${bookings.length}`);
} catch (error) {
  console.error('Failed to create payment records:', error);
  throw error;
}
// VEVGQTY5MzpXNWVLa09hTTNncEJRRTJxUFVzNmQ3RjliSTRYdmZTQw==

// UPCOMING, COMPLETED, CANCELLED
    
  }

//  async createBooking(createBookDto: CreateBookingDto):Promise<Booking>{
//   return booking
// }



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
