import { Module } from '@nestjs/common';
import { BookingService } from './booked.service';

@Module({
    providers: [BookingService],
    exports: [BookingService],
})
export class BookingModule {}