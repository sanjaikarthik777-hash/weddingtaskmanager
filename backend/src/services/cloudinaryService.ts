export class CloudinaryService {
  static async uploadImage(fileBuffer: Buffer): Promise<string> {
    console.log("🌅 Cloudinary Mock: Uploading file buffer");
    return "https://images.unsplash.com/photo-1519741497674-611481863552?w=150";
  }
}
