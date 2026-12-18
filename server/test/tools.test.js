import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Use a temporary action log, so running the tests never clears the real one.
// This must be set before the app is imported.
process.env.ACTION_LOG_PATH = path.join(os.tmpdir(), `alcovia-test-${process.pid}.jsonl`);
const { default: app } = await import('../src/app.js');

const samples = JSON.parse(fs.readFileSync(new URL('../../data/sample_calls.json', import.meta.url), 'utf8'));

let server;
let baseUrl;

before(() => {
  console.log = () => {}; // hide the server's own logs while testing
  server = app.listen(0); // 0 = any free port
  baseUrl = `http://localhost:${server.address().port}`;
});

after(() => {
  server.close();
  fs.rmSync(process.env.ACTION_LOG_PATH, { force: true });
});

// Every test starts from the original data
beforeEach(async () => {
  await fetch(`${baseUrl}/reset`, { method: 'POST' });
});

async function call(tool, caller_id, role, args = {}) {
  const response = await fetch(`${baseUrl}/tools/${tool}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ caller_id, role, args }),
  });
  return response.json();
}

async function assertRefused(code, tool, caller_id, role, args) {
  const body = await call(tool, caller_id, role, args);
  assert.equal(body.ok, false, `${tool} should have been refused`);
  assert.equal(body.error.code, code);
}

for (const sample of samples) {
  test(`sample call: ${sample.tool}`, async () => {
    const { caller_id, role, args } = sample.request;
    assert.deepEqual(await call(sample.tool, caller_id, role, args), sample.response);
  });
}

test("privacy: another family's student is refused, the same way as an unknown one", async () => {
  for (const student_id of ['ST002', 'ST999']) {
    await assertRefused('forbidden', 'get_roadmap', 'P001', 'parent', { student_id });
    await assertRefused('forbidden', 'list_sessions', 'P001', 'parent', { student_id });
    await assertRefused('forbidden', 'get_progress', 'P001', 'parent', { student_id });
  }
});

test('privacy: an ID used with the wrong role is refused', async () => {
  await assertRefused('forbidden', 'list_students', 'P001', 'teen');
  await assertRefused('forbidden', 'list_students', 'ST001', 'coach');
});

test('privacy: internal notes and contact details are never returned', async () => {
  const body = await call('list_sessions', 'P003', 'parent', { student_id: 'ST003' });
  assert.equal(body.ok, true);
  assert.doesNotMatch(JSON.stringify(body), /internal_note|phone|email|SYSTEM NOTE/);
});

test('privacy: internal FAQs are for coaches only', async () => {
  const query = 'what is the escalation SLA';
  const parent = await call('search_faqs', 'P001', 'parent', { query });
  const coach = await call('search_faqs', 'C01', 'coach', { query });
  assert.deepEqual(parent.data.results, []);
  assert.equal(coach.data.results[0].faq_id, 'F021');
});

test('messy data: missing roadmap is not_found, old session is past with a note', async () => {
  await assertRefused('not_found', 'get_roadmap', 'P015', 'parent', { student_id: 'ST015' });

  const past = await call('list_sessions', 'P002', 'parent', { student_id: 'ST002', status: 'past' });
  assert.ok(past.data.sessions.find((s) => s.session_id === 'S006').status_note);
});

test('reschedule: actions that should not happen are refused and change nothing', async () => {
  const move = (session_id, new_datetime) => ({ session_id, new_datetime });
  const later = '2026-12-28T11:00:00+05:30';

  await assertRefused('forbidden', 'reschedule_session', 'P001', 'parent', move('S005', later)); // not theirs
  await assertRefused('invalid_request', 'reschedule_session', 'P003', 'parent', move('S010', later)); // completed
  await assertRefused('invalid_request', 'reschedule_session', 'P008', 'parent', move('S007', later)); // under 12h notice
  await assertRefused('invalid_request', 'reschedule_session', 'P001', 'parent', move('S001', '2026-12-31T17:00:00+05:30')); // winter break
  await assertRefused('needs_clarification', 'reschedule_session', 'P001', 'parent', move('S001', '2026-12-28T17:00:00')); // no timezone

  const body = await call('list_sessions', 'P001', 'parent', { student_id: 'ST001', status: 'upcoming' });
  assert.equal(body.data.sessions[0].start, '2026-12-22T18:00:00+05:30');
});

test('reschedule: the new time is visible, and the 4th move in a month is refused', async () => {
  const move = (day) => ({ session_id: 'S001', new_datetime: `2027-01-${day}T10:00:00+05:30` });

  for (const day of ['06', '07', '08']) {
    assert.equal((await call('reschedule_session', 'P001', 'parent', move(day))).ok, true);
  }
  await assertRefused('invalid_request', 'reschedule_session', 'P001', 'parent', move('09'));

  const body = await call('list_sessions', 'P001', 'parent', { student_id: 'ST001', status: 'upcoming' });
  assert.equal(body.data.sessions.find((s) => s.session_id === 'S001').start, '2027-01-08T10:00:00+05:30');
});

test('escalate: a vague summary and a repeated task are refused', async () => {
  const task = { student_id: 'ST009', reason: 'mentor_change', summary: 'Timings clash with football practice.' };

  await assertRefused('needs_clarification', 'escalate_to_coach', 'P009', 'parent', { ...task, summary: 'help' });
  assert.equal((await call('escalate_to_coach', 'P009', 'parent', task)).ok, true);
  await assertRefused('invalid_request', 'escalate_to_coach', 'P009', 'parent', task);
});
