import type { Teacher } from './teachers';

export const MAX_GOAL = 240;

export function cleanGoal(goal: string): string {
  return goal.replace(/\s+/g, ' ').trim().slice(0, MAX_GOAL);
}

/** Compact prompt — the shared gateway caps request bodies. */
export function buildPrompt(t: Teacher, goal: string): string {
  return [
    'You write one-sentence teacher recommendations for a language-lesson marketplace.',
    `Teacher: ${t.name}, teaches ${t.languages.join(' & ')}; specialties: ${t.specialties.join(', ')}.`,
    `About: ${t.headline}`,
    `Student goal: "${cleanGoal(goal)}"`,
    `Reply with ONE sentence (max 30 words) addressed to the student explaining why ${t.firstName} fits this goal. Mention ${t.firstName} by name. No preamble, no quotes.`,
  ].join('\n');
}

const THEMES: { re: RegExp; specialty: string; phrase: string }[] = [
  { re: /trip|travel|vacation|holiday|abroad|tourist|visit/i, specialty: 'Travel', phrase: 'travel-ready phrases for real situations like ordering food and asking directions' },
  { re: /business|work|job|interview|meeting|career|office|client/i, specialty: 'Business', phrase: 'workplace vocabulary for meetings, emails and interviews' },
  { re: /exam|test|ielts|toefl|dele|delf|jlpt|hsk|certif/i, specialty: 'Exam prep', phrase: 'focused exam strategy and timed practice' },
  { re: /kid|child|son|daughter|school/i, specialty: 'Kids', phrase: 'playful, game-based lessons that keep kids engaged' },
  { re: /grammar|writing|accurate|mistake/i, specialty: 'Grammar', phrase: 'clear grammar explanations tied to your own mistakes' },
  { re: /begin|start|zero|scratch|basic|new to/i, specialty: 'Beginners', phrase: 'a structured path from your very first words' },
  { re: /speak|talk|convers|fluent|chat|confiden/i, specialty: 'Conversational', phrase: 'lots of speaking time to build confidence' },
];

/** Deterministic, seeded blurb used when no live AI is available (FR8). Never throws. */
export function fallbackBlurb(t: Teacher, goal: string): string {
  const g = cleanGoal(goal);
  const theme = THEMES.find((th) => th.re.test(g));
  const lang = t.languages[0];
  if (theme && t.specialties.includes(theme.specialty as Teacher['specialties'][number])) {
    return `${t.firstName} specialises in ${theme.specialty.toLowerCase()} ${lang}, so your trial will focus on ${theme.phrase}.`;
  }
  if (theme) {
    return `${t.firstName} will adapt ${lang} lessons to your goal with ${theme.phrase}, building on strengths in ${t.specialties.slice(0, 2).join(' and ').toLowerCase()}.`;
  }
  return `${t.firstName} (${t.rating}★, ${t.reviews} reviews) tailors every ${lang} trial to the learner — ${t.headline.charAt(0).toLowerCase()}${t.headline.slice(1)}`;
}
