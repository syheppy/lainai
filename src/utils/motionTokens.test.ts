import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeShellMorphTransform,
  getMorphTargetIdForRoute,
  getSecondaryShellKey,
  isMorphCapableRoute,
  resolveTabDirection,
  unscaleRectAroundOrigin,
} from './motionTokens';

test('resolveTabDirection returns forward and backward matching bottom nav order', () => {
  assert.equal(resolveTabDirection('home', 'chat'), 'forward');
  assert.equal(resolveTabDirection('home', 'more'), 'forward');
  assert.equal(resolveTabDirection('more', 'order'), 'backward');
  assert.equal(resolveTabDirection('pet', 'home'), 'backward');
  assert.equal(resolveTabDirection('order', 'order'), 'none');
});

test('isMorphCapableRoute and getMorphTargetIdForRoute identify album and coupon detail routes', () => {
  assert.equal(
    isMorphCapableRoute({ type: 'memory-detail', memoryId: 'mem-1' }),
    true
  );
  assert.equal(
    isMorphCapableRoute({ type: 'menu-detail', menuId: 'coupon-1' }),
    true
  );
  assert.equal(isMorphCapableRoute({ type: 'calendar' }), false);
  assert.equal(isMorphCapableRoute(null), false);

  assert.equal(
    getMorphTargetIdForRoute({ type: 'memory-detail', memoryId: 'mem-42' }),
    'memory:mem-42'
  );
  assert.equal(
    getMorphTargetIdForRoute({ type: 'menu-detail', menuId: 'menu-7' }),
    'menu:menu-7'
  );
  assert.equal(getMorphTargetIdForRoute({ type: 'blind-box' }), null);
});

test('getSecondaryShellKey keeps memory-detail shell stable across sibling flips', () => {
  assert.equal(
    getSecondaryShellKey({ type: 'memory-detail', memoryId: 'mem-1' }),
    'memory-detail'
  );
  assert.equal(
    getSecondaryShellKey({ type: 'memory-detail', memoryId: 'mem-2' }),
    'memory-detail'
  );
  assert.equal(
    getSecondaryShellKey({ type: 'menu-detail', menuId: 'c-1' }),
    'menu-detail-c-1'
  );
  assert.equal(
    getSecondaryShellKey({ type: 'plan-detail', planId: 'p-9' }),
    'plan-detail-p-9'
  );
  assert.equal(getSecondaryShellKey(null), '');
});

test('unscaleRectAroundOrigin recovers exact scale=1 coordinates from a scaled base stage', () => {
  const scale = 0.955;
  const origBase = { left: 0, top: 0, width: 390, height: 844 };
  const ox = origBase.left + origBase.width * 0.5;
  const oy = origBase.top + origBase.height * 0.42;

  const scaledBase = {
    left: ox + (origBase.left - ox) * scale,
    top: oy + (origBase.top - oy) * scale,
    width: origBase.width * scale,
    height: origBase.height * scale,
  };

  const origCard = { left: 203, top: 420, width: 167, height: 238 };
  const scaledCard = {
    left: ox + (origCard.left - ox) * scale,
    top: oy + (origCard.top - oy) * scale,
    width: origCard.width * scale,
    height: origCard.height * scale,
  };

  const recovered = unscaleRectAroundOrigin(scaledCard, scaledBase, scale, 0.5, 0.42);
  assert.ok(Math.abs(recovered.left - origCard.left) < 1e-6);
  assert.ok(Math.abs(recovered.top - origCard.top) < 1e-6);
  assert.ok(Math.abs(recovered.width - origCard.width) < 1e-6);
  assert.ok(Math.abs(recovered.height - origCard.height) < 1e-6);
});

test('computeShellMorphTransform aligns detail photo center and width to origin photo at 0px error', () => {
  const shellRect = { left: 400, top: 20, width: 390, height: 844 };
  const detailMediaRect = { left: 436, top: 139, width: 318, height: 238 };
  const originMediaRect = { left: 428, top: 332, width: 152, height: 114 };

  const tf = computeShellMorphTransform(originMediaRect, detailMediaRect, shellRect);

  const localCx = detailMediaRect.left - shellRect.left + detailMediaRect.width / 2;
  const localCy = detailMediaRect.top - shellRect.top + detailMediaRect.height / 2;
  const landedCx = shellRect.left + tf.x + localCx * tf.scale;
  const landedCy = shellRect.top + tf.y + localCy * tf.scale;
  const landedW = detailMediaRect.width * tf.scale;

  assert.ok(Math.abs(landedCx - (originMediaRect.left + originMediaRect.width / 2)) < 1e-6);
  assert.ok(Math.abs(landedCy - (originMediaRect.top + originMediaRect.height / 2)) < 1e-6);
  assert.ok(Math.abs(landedW - originMediaRect.width) < 1e-6);
});

test('computeShellMorphTransform produces identical landing transform when exiting mid-drag', () => {
  const restingShell = { left: 0, top: 0, width: 390, height: 844 };
  const restingDetailMedia = { left: 36, top: 119, width: 318, height: 238 };
  const originMediaRect = { left: 28, top: 312, width: 152, height: 114 };

  const expected = computeShellMorphTransform(originMediaRect, restingDetailMedia, restingShell);

  // Simulate mid-drag state: transformOrigin '0 0', x=64, y=92, scale=0.82
  const cur = { x: 64, y: 92, scale: 0.82 };
  const draggedShell = {
    left: restingShell.left + cur.x,
    top: restingShell.top + cur.y,
    width: restingShell.width * cur.scale,
    height: restingShell.height * cur.scale,
  };
  const draggedDetailMedia = {
    left: draggedShell.left + (restingDetailMedia.left - restingShell.left) * cur.scale,
    top: draggedShell.top + (restingDetailMedia.top - restingShell.top) * cur.scale,
    width: restingDetailMedia.width * cur.scale,
    height: restingDetailMedia.height * cur.scale,
  };

  const fromDrag = computeShellMorphTransform(
    originMediaRect,
    draggedDetailMedia,
    draggedShell,
    cur
  );

  assert.ok(Math.abs(fromDrag.x - expected.x) < 1e-6);
  assert.ok(Math.abs(fromDrag.y - expected.y) < 1e-6);
  assert.ok(Math.abs(fromDrag.scale - expected.scale) < 1e-6);
});

test('computeShellMorphTransform aligns hero Polaroid card directly to grid card without scaling full viewport', () => {
  // Polaroid card (<article data-morph-hero-card>) resting inside viewport at (20, 108, 350x500)
  const heroCardRect = { left: 20, top: 108, width: 350, height: 500 };
  const detailMediaRect = { left: 36, top: 124, width: 318, height: 238 };
  const originMediaRect = { left: 208, top: 410, width: 154, height: 115 };

  const tf = computeShellMorphTransform(originMediaRect, detailMediaRect, heroCardRect);

  const localCx = detailMediaRect.left - heroCardRect.left + detailMediaRect.width / 2;
  const localCy = detailMediaRect.top - heroCardRect.top + detailMediaRect.height / 2;
  const landedCx = heroCardRect.left + tf.x + localCx * tf.scale;
  const landedCy = heroCardRect.top + tf.y + localCy * tf.scale;

  assert.ok(Math.abs(landedCx - (originMediaRect.left + originMediaRect.width / 2)) < 1e-6);
  assert.ok(Math.abs(landedCy - (originMediaRect.top + originMediaRect.height / 2)) < 1e-6);
  assert.ok(Math.abs(detailMediaRect.width * tf.scale - originMediaRect.width) < 1e-6);
});
