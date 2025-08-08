import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const lectureGroups = pgTable("lecture_groups", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  url: text("url").notNull(),
  username: text("username").notNull(),
});

export const insertLectureGroupSchema = createInsertSchema(lectureGroups).pick({
  title: true,
  url: true,
  username: true,
}).extend({
  title: z.string().min(1, "강의명을 입력해주세요"),
  url: z.string().url("올바른 URL을 입력해주세요"),
  username: z.string().min(1, "사용자명을 입력해주세요"),
});

export type InsertLectureGroup = z.infer<typeof insertLectureGroupSchema>;
export type LectureGroup = typeof lectureGroups.$inferSelect;
