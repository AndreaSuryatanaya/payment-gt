import { Module } from '@nestjs/common';
import { TransactionService } from './transaction.service';
import { TransactionController } from './transaction.controller';
import { PrismaModule } from 'src/common/prisma/prisma.module';
import { BookingModule } from 'src/common/booked/booked.module';

@Module({
  imports: [PrismaModule, BookingModule],
  controllers: [TransactionController],
  providers: [TransactionService],
})
export class TransactionModule {}
