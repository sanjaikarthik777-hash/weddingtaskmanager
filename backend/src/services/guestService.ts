import { dbService } from '../config/db';

export class GuestService {
  static async getAllGuests() {
    return dbService.guests.find();
  }

  static async getGuestById(id: string) {
    return dbService.guests.findById(id);
  }

  static async createGuest(data: any) {
    return dbService.guests.create(data);
  }

  static async updateGuest(id: string, updates: any) {
    return dbService.guests.findByIdAndUpdate(id, updates);
  }

  static async deleteGuest(id: string) {
    return dbService.guests.findByIdAndDelete(id);
  }
}
