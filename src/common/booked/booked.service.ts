import { Injectable } from "@nestjs/common";

@Injectable()
export class BookingService {
    /**
     * Generate a booking code based on a Date (or a value coercible to Date).
     * Accepts Date | string | number. If the value cannot be parsed to a valid Date
     * a TypeError is thrown with a helpful message instead of calling Date methods
     * on invalid values.
     */
    generateBookingCode(dateInput: Date | string | number): string {
        const date = dateInput instanceof Date ? dateInput : new Date(dateInput as any);

        if (Number.isNaN(date.getTime())) {
            throw new TypeError('Invalid date passed to generateBookingCode; expected a Date or a value parsable by Date.');
        }

        const month = String(date.getMonth() + 1).padStart(2, '0'); // bulan dimulai dari 0
        const day = String(date.getDate()).padStart(2, '0');

        const formattedDate = `${month}${day}`;

        const randomLetters = Array.from({ length: 3 }, () =>
            String.fromCharCode(65 + Math.floor(Math.random() * 26))
        ).join('');

        return randomLetters + formattedDate;
    }

    createFirstnameLastname(fullname: string): { firstname: string; lastname: string } {
  const splitName: string[] = fullname?.trim().split(" ") ?? [];
  let firstname = "";
  let lastname = "";

  const divide = splitName.length / 2;

  if (splitName.length % 2 === 0) {
    // jumlah kata genap → bagi dua rata
    firstname = splitName.slice(0, divide).join(" ");
    lastname = splitName.slice(divide).join(" ");
  } else {
    // jumlah kata ganjil
    if (splitName.length === 1) {
      firstname = splitName[0];
      lastname = splitName[0];
    } else {
      firstname = splitName.slice(0, Math.ceil(divide)).join(" ");
      lastname = splitName.slice(Math.ceil(divide)).join(" ");
    }
  }

  return {
    firstname,
    lastname,
  };
    }

    createAuthToken(username: string, password: string): string {
        const raw = `${username}:${password}`;
        const encoded = Buffer.from(raw).toString('base64');
        return encoded;
    }

}

