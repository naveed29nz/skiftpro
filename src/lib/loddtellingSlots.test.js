import test from 'node:test';
import assert from 'node:assert/strict';
import { CUSTOM_KEYS, emptyCustomNames, resolveCustomNames, savedSeasonalNames } from './loddtellingSlots.js';

const store = 'team1';

function row(overrides) {
  return { butikk: store, team: store, uke_nummer: 48, year: 2026, ...overrides };
}

test('there are four seasonal slots and a missing one starts empty', () => {
  assert.deepEqual(CUSTOM_KEYS, ['custom_1', 'custom_2', 'custom_3', 'custom_4']);
  assert.deepEqual(emptyCustomNames(), {
    custom_1: '',
    custom_2: '',
    custom_3: '',
    custom_4: '',
  });
});

test('a week saved before custom_4 existed loads that slot empty', () => {
  const names = savedSeasonalNames([
    row({ loddtype: 'custom_1', loddtype_label: 'Adventskalender' }),
    row({ loddtype: 'custom_2', loddtype_label: 'Julekalender' }),
    row({ loddtype: 'custom_3', loddtype_label: 'Skrapelodd' }),
    row({ loddtype: 'Flax Million' }),
    row({ butikk: 'team2', team: 'team2', loddtype: 'custom_4', loddtype_label: 'Annen butikk' }),
    row({ uke_nummer: 47, loddtype: 'custom_4', loddtype_label: 'Forrige uke' }),
  ], { butikk: store, weekNum: 48, year: 2026 });

  assert.equal(names.custom_1, 'Adventskalender');
  assert.equal(names.custom_2, 'Julekalender');
  assert.equal(names.custom_3, 'Skrapelodd');
  assert.equal(names.custom_4, '');
});

test('custom_4 loads when that row is saved, including by team when butikk differs', () => {
  const names = savedSeasonalNames([
    { team: store, butikk: 'Gammel etikett', uke_nummer: 49, year: 2026, loddtype: 'custom_4', loddtype_label: 'Nyttårslodd' },
  ], { butikk: store, weekNum: 49, year: 2026 });

  assert.equal(names.custom_4, 'Nyttårslodd');
  assert.equal(names.custom_1, '');
});

test('opening another week drops an unsaved fourth name and keeps saved names', () => {
  const previous = { ...emptyCustomNames(), custom_1: 'Ikke lagret', custom_4: 'Julekalender' };
  const opened = resolveCustomNames({
    records: [row({ loddtype: 'custom_1', loddtype_label: 'Adventskalender' })],
    butikk: store,
    weekNum: 48,
    year: 2026,
    previousNames: previous,
    sameWeek: false,
  });

  assert.equal(opened.custom_1, 'Adventskalender');
  assert.equal(opened.custom_2, '');
  assert.equal(opened.custom_4, '');
});

test('staying on the same week keeps an unsaved name until a saved label replaces it', () => {
  const previous = { ...emptyCustomNames(), custom_4: 'Julekalender', custom_1: 'Kladd' };
  const stayed = resolveCustomNames({
    records: [row({ loddtype: 'custom_1', loddtype_label: 'Adventskalender' })],
    butikk: store,
    weekNum: 48,
    year: 2026,
    previousNames: previous,
    sameWeek: true,
  });

  assert.equal(stayed.custom_1, 'Adventskalender');
  assert.equal(stayed.custom_4, 'Julekalender');
});
