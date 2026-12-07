import assert from 'node:assert/strict';
import test from 'node:test';
import {
  isFestivalBlessingMessage,
  resolveActiveFestivalState,
} from './festivalTheme';

test('resolveActiveFestivalState activates newyear theme on Dec 31 and Jan 1', () => {
  const dec31 = resolveActiveFestivalState({
    anniversaryDate: '2025-05-20',
    nowDateStr: '2026-12-31',
    partnerAName: '阿泽',
    partnerBName: '小糯',
  });
  assert.equal(dec31.active, true);
  assert.equal(dec31.theme, 'newyear');
  assert.equal(dec31.isPreview, false);
  assert.ok(dec31.badgeLabel.includes('2026 跨年夜'));
  assert.ok(typeof dec31.countdownTargetMs === 'number');

  const jan1 = resolveActiveFestivalState({
    anniversaryDate: '2025-05-20',
    nowDateStr: '2027-01-01',
  });
  assert.equal(jan1.active, true);
  assert.equal(jan1.theme, 'newyear');
  assert.ok(jan1.badgeLabel.includes('2027 新年快乐'));
});

test('resolveActiveFestivalState distinguishes anniversary, birthday, milestone, and ordinary days', () => {
  const oneYear = resolveActiveFestivalState({
    anniversaryDate: '2025-05-20',
    nowDateStr: '2026-05-20',
  });
  assert.equal(oneYear.active, true);
  assert.equal(oneYear.theme, 'anniversary');

  const birthday = resolveActiveFestivalState({
    anniversaryDate: '2025-05-20',
    nowDateStr: '2026-08-15',
    customAnniversaries: [
      { id: 'b1', title: '小糯的生日', date: '2002-08-15' },
    ],
  });
  assert.equal(birthday.active, true);
  assert.equal(birthday.theme, 'birthday');

  const day100 = resolveActiveFestivalState({
    anniversaryDate: '2026-01-01',
    nowDateStr: '2026-04-10', // Day 100 inclusive
  });
  assert.equal(day100.active, true);
  assert.equal(day100.theme, 'milestone');

  const ordinary = resolveActiveFestivalState({
    anniversaryDate: '2025-05-20',
    nowDateStr: '2026-12-03',
  });
  assert.equal(ordinary.active, false);
  assert.equal(ordinary.theme, null);
});

test('resolveActiveFestivalState respects manual preview overrides and off mode', () => {
  const previewNewYear = resolveActiveFestivalState({
    anniversaryDate: '2025-05-20',
    nowDateStr: '2026-12-03',
    overrideMode: 'newyear',
  });
  assert.equal(previewNewYear.active, true);
  assert.equal(previewNewYear.theme, 'newyear');
  assert.equal(previewNewYear.isPreview, true);

  const forcedOff = resolveActiveFestivalState({
    anniversaryDate: '2025-05-20',
    nowDateStr: '2026-12-31',
    overrideMode: 'off',
  });
  assert.equal(forcedOff.active, false);
  assert.equal(forcedOff.theme, null);
});

test('isFestivalBlessingMessage matches festive blessing phrases cleanly', () => {
  assert.equal(isFestivalBlessingMessage('亲爱的跨年快乐呀'), true);
  assert.equal(isFestivalBlessingMessage('周年快乐 520'), true);
  assert.equal(isFestivalBlessingMessage('今天中午吃什么'), false);
});
