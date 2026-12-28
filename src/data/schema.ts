import { z } from 'zod';
import { focusPresets, routineIds } from '../domain/activity';
import { mistakes, steps } from '../domain/study';

const day = z.iso.date();
const id = z.string().min(1).max(200).regex(/^[a-zA-Z0-9:-]+$/);
const title = z.string().trim().min(1).max(90);
const timestamp = z.number().int().nonnegative().max(8_640_000_000_000_000);
const unique = (items: readonly { id: string }[]) => new Set(items.map((item) => item.id)).size === items.length;

const activity = z.object({
  habits: z.array(z.object({ id, title, archived: z.boolean().optional() })).refine(unique),
  workouts: z.array(z.object({
    id, routine: z.enum(routineIds), day, finished: day.optional(),
    sets: z.array(z.object({ id, move: id, reps: z.number().int().min(1).max(100) })).refine(unique),
  })).refine((workouts) => unique(workouts) && workouts.filter((workout) => !workout.finished).length <= 1),
  focus: z.object({ id, lessonId: id, endsAt: timestamp, endDay: day, minutes: z.literal(focusPresets).optional() }).nullable(),
  restUntil: timestamp.nullable(),
  reduceMotion: z.boolean(),
});

export const stateSchema = z.object({
  drafts: z.record(id, z.object({
    step: z.enum(steps), mistake: z.enum(mistakes).nullable(), mistakeChosen: z.boolean().optional(), revealed: z.boolean(), attempt: z.number().int().nonnegative(), retryOn: day.optional(),
  })),
  events: z.array(z.object({
    id, day, kind: z.enum(['newStarted', 'sheet', 'fresh', 'return2', 'return7', 'reviewAttempt', 'workout', 'habit', 'focus']), lessonId: id.optional(), trailSize: z.number().int().positive().optional(), minutes: z.literal(focusPresets).optional(), imported: z.boolean().optional(),
  })).refine(unique),
  personal: z.array(z.object({ id: id.regex(/^own-/), subject: z.enum(['english', 'cooking']), title, prompt: z.string().trim().min(1).max(500) })).refine(unique),
  activity: activity.optional(),
  checks: z.record(id, z.object({
    round: z.number().int().positive().optional(),
    answers: z.array(z.object({ skill: id, right: z.boolean(), sure: z.boolean() })),
    work: z.record(id, z.object({ marks: z.record(id, z.boolean()), streak: z.number().int().nonnegative(), tries: z.number().int().nonnegative() })),
  })).optional(),
  path: z.object({
    steps: z.record(id, z.object({
      stage: z.number().int().nonnegative(), marks: z.record(id, z.boolean()), second: z.boolean().optional(), guess: z.string().max(200).optional(), seconds: z.number().nonnegative().optional(), startedOn: day, doneOn: day.optional(), warm: z.array(id).optional(),
    })),
    cold: z.record(id, z.array(z.object({ day, right: z.boolean() }))),
    rest: z.array(day).optional(),
    papers: z.record(id, z.object({
      answers: z.record(id, z.array(z.string().max(200))), seconds: z.number().nonnegative(), startedOn: day, doneOn: day.optional(), at: z.number().int().nonnegative().optional(), flagged: z.array(id).optional(), unseen: z.array(id).optional(), short: z.boolean().optional(),
    })).optional(),
    code: z.record(id, z.string().max(20_000)).optional(),
  }).optional(),
});

export const backupSchema = z.object({ app: z.literal('ridgeline'), version: z.literal(1), savedAt: z.iso.datetime(), data: stateSchema });
export type Backup = z.infer<typeof backupSchema>;

export function parseBackup(contents: string): Backup {
  return backupSchema.parse(JSON.parse(contents));
}
