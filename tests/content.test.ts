import { describe, expect, test } from 'bun:test';
import pong from '../src/content/games/pong.json';

describe('pong.json schema', () => {
  test('name is a non-empty string', () => {
    expect(typeof pong.name).toBe('string');
    expect(pong.name.length).toBeGreaterThan(0);
  });

  test('number is a positive integer equal to 1', () => {
    expect(Number.isInteger(pong.number)).toBe(true);
    expect(pong.number).toBeGreaterThan(0);
    expect(pong.number).toBe(1);
  });

  test('engineJs is a non-empty string', () => {
    expect(typeof pong.engineJs).toBe('string');
    expect(pong.engineJs.length).toBeGreaterThan(0);
    expect(pong.engineJs).toBe('index.js');
  });

  test('game display metadata is present in JSON', () => {
    expect(pong.icon).toBe('/images/games/game.svg');
    expect(pong.en.genre).toBe('Sports');
    expect(pong.players).toEqual({ min: 2, max: 2 });
    expect(pong.platforms).toEqual(['Windows', 'Linux', 'Web']);
    expect(pong.releaseDate).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(pong.en.description.length).toBeGreaterThan(0);
    expect(pong.en.controls.length).toBeGreaterThan(0);
  });

  test('viewportWidth is a positive integer equal to 1152', () => {
    expect(Number.isInteger(pong.viewportWidth)).toBe(true);
    expect(pong.viewportWidth).toBeGreaterThan(0);
    expect(pong.viewportWidth).toBe(1152);
  });

  test('viewportHeight is a positive integer equal to 648', () => {
    expect(Number.isInteger(pong.viewportHeight)).toBe(true);
    expect(pong.viewportHeight).toBeGreaterThan(0);
    expect(pong.viewportHeight).toBe(648);
  });
});
