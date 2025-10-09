import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { TransactionModule } from './modules/transaction/transaction.module';
import { PrismaService } from './common/prisma/prisma.service';
import { BookingModule } from './common/booked/booked.module';

@Module({
  imports: [TransactionModule, BookingModule],
  controllers: [AppController],
  providers: [AppService, PrismaService],
})
export class AppModule {}
