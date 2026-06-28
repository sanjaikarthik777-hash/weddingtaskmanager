import { dbService } from '../config/db';

export class VendorService {
  static async getAllVendors() {
    return dbService.vendors.find();
  }

  static async getVendorById(id: string) {
    return dbService.vendors.findById(id);
  }

  static async createVendor(data: any) {
    return dbService.vendors.create(data);
  }

  static async updateVendor(id: string, updates: any) {
    return dbService.vendors.findByIdAndUpdate(id, updates);
  }

  static async deleteVendor(id: string) {
    return dbService.vendors.findByIdAndDelete(id);
  }
}
