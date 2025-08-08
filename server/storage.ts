import { type LectureGroup, type InsertLectureGroup } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getLectureGroups(): Promise<LectureGroup[]>;
  getLectureGroup(id: string): Promise<LectureGroup | undefined>;
  createLectureGroup(group: InsertLectureGroup): Promise<LectureGroup>;
  updateLectureGroup(id: string, group: Partial<InsertLectureGroup>): Promise<LectureGroup | undefined>;
  deleteLectureGroup(id: string): Promise<boolean>;
}

export class MemStorage implements IStorage {
  private lectureGroups: Map<string, LectureGroup>;

  constructor() {
    this.lectureGroups = new Map();
  }

  async getLectureGroups(): Promise<LectureGroup[]> {
    return Array.from(this.lectureGroups.values());
  }

  async getLectureGroup(id: string): Promise<LectureGroup | undefined> {
    return this.lectureGroups.get(id);
  }

  async createLectureGroup(insertGroup: InsertLectureGroup): Promise<LectureGroup> {
    const id = randomUUID();
    const group: LectureGroup = { ...insertGroup, id };
    this.lectureGroups.set(id, group);
    return group;
  }

  async updateLectureGroup(id: string, updateData: Partial<InsertLectureGroup>): Promise<LectureGroup | undefined> {
    const existingGroup = this.lectureGroups.get(id);
    if (!existingGroup) {
      return undefined;
    }
    
    const updatedGroup: LectureGroup = { ...existingGroup, ...updateData };
    this.lectureGroups.set(id, updatedGroup);
    return updatedGroup;
  }

  async deleteLectureGroup(id: string): Promise<boolean> {
    return this.lectureGroups.delete(id);
  }
}

export const storage = new MemStorage();
