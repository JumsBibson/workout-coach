// The emails. Plain ones reach the inbox more often than fancy ones.
import test from 'node:test';
import assert from 'node:assert/strict';
import { letter, codeLetter, passwordLetter } from '../site/invite.js';

const LINK = 'https://app.plusexp.com/?mode=resetPassword&oobCode=a-b_c';
for (const [name, m, links] of [['invite', letter(), 2], ['code', codeLetter('123456'), 1], ['password', passwordLetter('a&b@example.com', LINK), 2]]) test(`the ${name} email is plain and says the same in both versions`, () => {
  assert.equal((m.html.match(/<img /g) || []).length, name === 'code' ? 0 : 1, 'one small logo, and none on the code'); assert(name === 'code' || /site\/mail\/logo\.png"[^>]* alt="\+EXP"/.test(m.html)); assert(!/display:none|<script|https?:\/\/(?!(app\.)?plusexp\.com)/.test(m.html)); assert(m.html.length < 4000, `${m.html.length} letters`); assert.equal(m.html.match(/<a /g).length, links); assert(!/undefined/.test(m.html + m.text + m.subject));
  const words = m.html.replace(/<title>.*?<\/title>/, '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&'); for (const line of m.text.split('\n').map(l => l.trim()).filter(l => l && !/https:/.test(l) && !/^(Your \+EXP code: |Open this link)/.test(l))) assert(words.includes(line.replace(/^\d\. /, '')), line);
});
test('the code and the password link are in both versions', () => {
  const c = codeLetter('123456'), p = passwordLetter('a@example.com', LINK); assert([c.subject, c.html, c.text].every(t => t.includes('123456'))); assert(p.text.includes(LINK) && p.html.includes(LINK.replace('&', '&amp;')));
});
