import { dbService } from '../config/db';

export class TimelineService {
  static async getAllTimeline() {
    return dbService.timeline.find();
  }

  static async updateMilestone(id: string, updates: any) {
    return dbService.timeline.findByIdAndUpdate(id, updates);
  }
}
