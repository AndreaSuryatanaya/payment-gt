import {z} from 'zod'
const createBookingSchema = z.object({
    id: z.number(),
    booking_code: z.string(),
    booking_date: z.date(),
    booking_time: z.date(),
    status: z.enum(["upcoming","completed","cancelled"]).default("upcoming"),
    reschedule_status: z.enum(["no_schedule", "schedule"]).default("no_schedule"),
    user_id: z.number(),
    package_id: z.number(),
})

export class CreateBookingDto {
    static schema = createBookingSchema;

    id: number;
    booking_code: string    
    booking_date: Date;
    booking_time: Date;
    status: "upcoming" | "completed" | "cancelled"
    reschedule_status: "no_schedule" | "schedule"
    user_id: number;
    package_id: number;
}

// TELOR DADAR
// OREG