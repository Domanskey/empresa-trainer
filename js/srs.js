// Leitner boxes. Before the 2nd parcial no interval is longer than 3 days.
import { DAY, EXAM_2 } from './util.js';

export const INTERVALS = [0, 1, 2, 4, 8, 16]; // days, by box

export function intervalDays(box, now) {
  const days = INTERVALS[Math.min(box, INTERVALS.length - 1)];
  return now < Date.parse(EXAM_2) ? Math.min(days, 3) : days;
}

export function review(card = {}, correct, conf, now = Date.now()) {
  let box = card.box || 0;
  if (!correct) box = 1;
  else if (conf === 'sure') box = Math.min(box + 1, INTERVALS.length - 1);
  else box = Math.max(box, 1);
  const days = correct ? intervalDays(box, now) : 0;
  return {
    ...card,
    box,
    last: now,
    due: now + days * DAY,
    seen: (card.seen || 0) + 1,
    right: (card.right || 0) + (correct ? 1 : 0),
    wrong: (card.wrong || 0) + (correct ? 0 : 1),
    lastCorrect: correct,
    conf,
  };
}

// Lower number = review sooner.
export function priority(card, now = Date.now()) {
  if (!card || !card.seen) return 3;
  if (!card.lastCorrect) return card.conf === 'sure' ? 0 : 1;
  return card.due <= now ? 2 : 4;
}

export const isMistake = card => !!card && card.wrong > 0 && (!card.lastCorrect || card.box < 3);
