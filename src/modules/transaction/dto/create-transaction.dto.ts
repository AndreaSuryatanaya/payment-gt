import { z } from 'zod'
const createTransactionSchema = z.object({
    user_id: z.number(),
    payment_method: z.string(),
    type_payment: z.string(),
    date: z.date(),
    package_id: z.number(),
    product_id: z.number(),
})

export class CreateTransactionDto {
    static schema = createTransactionSchema;

    user_id: number;
    payment_method: string;
    type_payment: string;
    date: Date;
    package_id: number;
    product_id: number;
}


