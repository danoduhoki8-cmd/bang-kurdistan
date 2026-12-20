import test from 'node:test';
import assert from 'node:assert/strict';
import { KURDISTAN_CITIES } from '../data/kurdistanCities';
import {
  extractCompassHeading,
  findNearestKurdistanCity,
  isAlignedWithQibla,
  normalizeDegrees,
  quaternionToCompassHeading,
  relativeQiblaAngle,
  smoothCompassAngle,
  unwrapAngle,
} from './compassMath';

test('normalizeDegrees wraps negative and >360 angles cleanly', () => {
  assert.equal(normalizeDegrees(0), 0);
  assert.equal(normalizeDegrees(360), 0);
  assert.equal(normalizeDegrees(-90), 270);
  assert.equal(normalizeDegrees(545), 185);
});

test('extractCompassHeading converts Android deviceorientationabsolute alpha to clockwise heading', () => {
  // alpha = 0 -> facing North (0°)
  assert.equal(extractCompassHeading({ alpha: 0, absolute: true }), 0);
  // alpha = 270 -> facing East (90°)
  assert.equal(extractCompassHeading({ alpha: 270, absolute: true }), 90);
  // alpha = 180 -> facing South (180°)
  assert.equal(extractCompassHeading({ alpha: 180, absolute: true }), 180);
  // alpha = 90 -> facing West (270°)
  assert.equal(extractCompassHeading({ alpha: 90, absolute: true }), 270);
  // Non-absolute relative events are ignored
  assert.equal(extractCompassHeading({ alpha: 90, absolute: false }), null);
});

test('extractCompassHeading uses iOS webkitCompassHeading and applies screen rotation', () => {
  assert.equal(
    extractCompassHeading({ alpha: null, webkitCompassHeading: 191 }),
    191
  );
  assert.equal(
    extractCompassHeading({ alpha: null, webkitCompassHeading: 350, screenAngle: 90 }),
    80
  );
});

test('relativeQiblaAngle and isAlignedWithQibla compute shortest turn and tolerance', () => {
  // Duhok Qibla ~191°, facing North (0°) -> shortest turn is -169° (left)
  assert.equal(relativeQiblaAngle(191, 0), -169);
  // Facing 180° -> turn right +11°
  assert.equal(relativeQiblaAngle(191, 180), 11);
  // Facing 194° -> within 5° tolerance
  assert.equal(relativeQiblaAngle(191, 194), -3);
  assert.equal(isAlignedWithQibla(191, 194), true);
  assert.equal(isAlignedWithQibla(191, 180), false);
});

test('unwrapAngle and smoothCompassAngle cross 0/360 boundary without spinning backwards', () => {
  assert.equal(unwrapAngle(358, 2), 362);
  assert.equal(unwrapAngle(2, 358), -2);

  // Small delta (< 25 deg) applies smoothing
  const smoothedSmall = smoothCompassAngle(358, 2, 0.5);
  assert.equal(smoothedSmall, 360);

  // Large jump (>= 25 deg) tracks immediately to unwrapped target
  const fastTurn = smoothCompassAngle(0, 191);
  assert.equal(fastTurn, -169);
});

test('findNearestKurdistanCity matches GPS coordinates to closest city accurately', () => {
  assert.equal(findNearestKurdistanCity(36.86, 42.99, KURDISTAN_CITIES).id, 'duhok');
  assert.equal(findNearestKurdistanCity(36.19, 44.01, KURDISTAN_CITIES).id, 'erbil');
  assert.equal(findNearestKurdistanCity(35.56, 45.43, KURDISTAN_CITIES).id, 'sulaymaniyah');
  assert.equal(findNearestKurdistanCity(37.14, 42.68, KURDISTAN_CITIES).id, 'zakho');
});

test('quaternionToCompassHeading converts identity and -90deg Z-rotation quaternions accurately', () => {
  assert.equal(quaternionToCompassHeading([0, 0, 0, 1]), 0);
  const sinNeg45 = Math.sin(-Math.PI / 4);
  const cosNeg45 = Math.cos(-Math.PI / 4);
  const east = quaternionToCompassHeading([0, 0, sinNeg45, cosNeg45]);
  assert.ok(east !== null && Math.abs(east - 90) < 0.01);
});
