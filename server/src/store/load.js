import fs from 'node:fs';
import path from 'node:path';
import { toIsoDate, parseDateTime, formatIst } from '../helpers/dates.js';

function readJson(dir, fileName) {
  return JSON.parse(fs.readFileSync(path.join(dir, fileName), 'utf8'));
}

// "  st003 " -> "ST003"
function cleanId(id) {
  return typeof id === 'string' ? id.trim().toUpperCase() : id;
}

// "" -> null, so missing text always looks the same
function emptyToNull(text) {
  if (text === undefined || text === null) return null;
  return typeof text === 'string' && text.trim() === '' ? null : text;
}

// " aarav khanna" -> "Aarav Khanna". Names that already have capital letters are only trimmed.
function cleanName(name) {
  const trimmed = String(name).trim().replace(/\s+/g, ' ');
  if (trimmed !== trimmed.toLowerCase()) return trimmed;
  return trimmed
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

function cleanStudent(student) {
  return {
    ...student,
    student_id: cleanId(student.student_id),
    name: cleanName(student.name),
    coach_id: cleanId(student.coach_id),
    parent_ids: student.parent_ids.map(cleanId),
  };
}

function cleanSession(session) {
  const startTime = parseDateTime(session.start);
  return {
    ...session,
    session_id: cleanId(session.session_id),
    student_id: cleanId(session.student_id),
    // "...Z" and "+05:30" times all become "+05:30"
    start: startTime ? formatIst(startTime) : session.start,
    internal_note: emptyToNull(session.internal_note),
    summary_for_family: emptyToNull(session.summary_for_family),
  };
}

function cleanProgressLog(log) {
  return {
    ...log,
    student_id: cleanId(log.student_id),
    // "17/12/2026" -> "2026-12-17"
    date: toIsoDate(log.date) ?? log.date,
  };
}

// Reads every JSON file in the data folder and returns clean collections.
export function loadData(dir) {
  const students = readJson(dir, 'students.json').map(cleanStudent);

  const parents = readJson(dir, 'parents.json').map((parent) => ({
    ...parent,
    parent_id: cleanId(parent.parent_id),
    student_ids: parent.student_ids.map(cleanId),
  }));

  const coaches = readJson(dir, 'coaches.json').map((coach) => ({
    ...coach,
    coach_id: cleanId(coach.coach_id),
    student_ids: coach.student_ids.map(cleanId),
  }));

  const roadmaps = readJson(dir, 'roadmaps.json').map((roadmap) => ({
    ...roadmap,
    student_id: cleanId(roadmap.student_id),
  }));

  // Session S057 appears twice in the file. Keep the first one only.
  const seenSessionIds = new Set();
  const sessions = [];
  for (const rawSession of readJson(dir, 'sessions.json')) {
    const session = cleanSession(rawSession);
    if (seenSessionIds.has(session.session_id)) continue;
    seenSessionIds.add(session.session_id);
    sessions.push(session);
  }

  const progressLogs = readJson(dir, 'progress_logs.json').map(cleanProgressLog);
  const faqs = readJson(dir, 'faqs.json');
  const meta = readJson(dir, 'meta.json');

  return { students, parents, coaches, roadmaps, sessions, progressLogs, faqs, meta };
}
