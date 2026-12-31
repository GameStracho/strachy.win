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

  test('has a desktop Godot build with its runtime and viewport metadata', () => {
    expect(pong.webBuilds.desktop?.engineJs).toBe('index.js');
    expect(pong.webBuilds.desktop?.initJs).toBe('init.js');
    expect(pong.webBuilds.desktop?.viewportWidth).toBe(1152);
    expect(pong.webBuilds.desktop?.viewportHeight).toBe(648);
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

  test('supports one or both named build variants', () => {
    expect(Object.keys(pong.webBuilds)).toEqual(['desktop']);
  });
});
