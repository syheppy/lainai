import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSafeExportFileName,
  computeCoverCropRect,
  inferExtensionFromMime,
  parseLinearGradientSpec,
  parseRadialGradientSpec,
  wrapTextByChars,
} from './imageExport';

test('buildSafeExportFileName strips illegal characters and preserves CJK date prefix', () => {
  assert.equal(
    buildSafeExportFileName('初雪/热拿铁:清晨*', '2026.11.03 · 08:30', '拍立得', 'png'),
    '方糖小馆_20261103_初雪热拿铁清晨_拍立得.png'
  );
  assert.equal(
    buildSafeExportFileName('   ???   ', '', '原图', 'jpg'),
    '方糖小馆_心动瞬间_原图.jpg'
  );
});

test('inferExtensionFromMime identifies png, webp, and defaults cleanly to jpg', () => {
  assert.equal(inferExtensionFromMime('image/png'), 'png');
  assert.equal(inferExtensionFromMime('image/webp'), 'webp');
  assert.equal(inferExtensionFromMime('image/jpeg'), 'jpg');
  assert.equal(inferExtensionFromMime('', 'photo.png'), 'png');
  assert.equal(inferExtensionFromMime('application/octet-stream'), 'jpg');
});

test('computeCoverCropRect aligns object-position edges cleanly for cover crop', () => {
  // 2000x1000 (2:1) source cropped into 4:3 viewport -> cropW = 1333.33, slackX = 666.67
  const leftCrop = computeCoverCropRect(2000, 1000, 800, 600, 0, 50);
  assert.equal(leftCrop.sx, 0);
  assert.equal(leftCrop.sh, 1000);
  assert.ok(Math.abs(leftCrop.sw - 4000 / 3) < 0.01);

  const rightCrop = computeCoverCropRect(2000, 1000, 800, 600, 100, 50);
  assert.ok(Math.abs(rightCrop.sx - (2000 - 4000 / 3)) < 0.01);

  // 1000x2000 portrait cropped into 4:3 viewport -> cropW = 1000, cropH = 750
  const tallCenterCrop = computeCoverCropRect(1000, 2000, 800, 600, 50, 50);
  assert.equal(tallCenterCrop.sw, 1000);
  assert.equal(tallCenterCrop.sh, 750);
  assert.equal(tallCenterCrop.sx, 0);
  assert.equal(tallCenterCrop.sy, 625);
});

test('parseLinearGradientSpec parses direction and rgba color stops', () => {
  const spec = parseLinearGradientSpec(
    'linear-gradient(to bottom, rgba(0, 91, 154, 0.24), rgba(230, 193, 61, 0.16))',
    400,
    300
  );
  assert.ok(spec);
  assert.equal(spec.stops.length, 2);
  assert.equal(spec.stops[0].color, 'rgba(0, 91, 154, 0.24)');
  assert.equal(spec.stops[0].offset, 0);
  assert.equal(spec.stops[1].color, 'rgba(230, 193, 61, 0.16)');
  assert.equal(spec.stops[1].offset, 1);
  assert.ok(spec.y1 > spec.y0);

  const angled = parseLinearGradientSpec(
    'linear-gradient(155deg, rgba(246, 206, 222, 0.42), rgba(214, 198, 234, 0.24))',
    400,
    300
  );
  assert.ok(angled);
  assert.equal(angled.stops.length, 2);
});

test('parseRadialGradientSpec parses center offset and percentage stops', () => {
  const spec = parseRadialGradientSpec(
    'radial-gradient(circle at 38% 36%, rgba(238, 202, 152, 0.72), transparent 82%)',
    1000,
    1000
  );
  assert.ok(spec);
  assert.equal(spec.cx, 380);
  assert.equal(spec.cy, 360);
  assert.equal(spec.stops[0].color, 'rgba(238, 202, 152, 0.72)');
  assert.equal(spec.stops[1].color, 'rgba(0,0,0,0)');
  assert.equal(spec.stops[1].offset, 0.82);

  const centered = parseRadialGradientSpec(
    'radial-gradient(circle, rgba(235, 232, 218, 0.35) 38%, rgba(43, 42, 138, 0.38) 120%)',
    1000,
    800
  );
  assert.ok(centered);
  assert.equal(centered.cx, 500);
  assert.equal(centered.cy, 400);
  assert.equal(centered.stops[0].offset, 0.38);
  assert.equal(centered.stops[1].offset, 1);
});

test('wrapTextByChars wraps long lines and appends ellipsis at maxLines', () => {
  const fixedMeasure = (s: string) => s.length * 10;
  const lines = wrapTextByChars('一二三四五六七八九十甲乙丙', fixedMeasure, 50, 2);
  assert.equal(lines.length, 2);
  assert.equal(lines[0], '一二三四五');
  assert.ok(lines[1].endsWith('…'));
  assert.ok(fixedMeasure(lines[1]) <= 50);
});
