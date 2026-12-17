import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  emptyPreferences,
  optionLabel,
  preferenceGroups,
  selectRecipient,
  selectionCount,
  togglePreference,
} from '../src/data/preferences.ts';
import { recommend, similarWines } from '../src/lib/recommendations.ts';
import { palateAxes, scaleAxes, spiderAxes, wineProfiles } from '../src/data/wineProfiles.ts';

test('multiple chips toggle independently, across categories, without mutating prior choices', () => {
  const original = emptyPreferences();
  const dry = togglePreference(original, 'taste', 'dry');
  const tannic = togglePreference(dry, 'taste', 'tannins');
  const dinner = togglePreference(tannic, 'food', 'steak');
  assert.deepEqual(dinner.taste, ['dry', 'tannins']);
  assert.equal(selectionCount(dinner), 3);
  assert.equal(selectionCount(original), 0);
  assert.deepEqual(togglePreference(dinner, 'taste', 'dry').taste, ['tannins']);
  assert.deepEqual(togglePreference(dinner, 'taste', 'not-an-option'), dinner);
});

test('taste and meal choices change the top recommendation and its explanation', () => {
  const red = recommend({ ...emptyPreferences(), taste: ['tannins', 'full'], food: ['steak'] });
  const coastal = recommend({
    ...emptyPreferences(),
    taste: ['acidic', 'mineral'],
    food: ['seafood'],
  });
  assert.equal(red[0].wineId, 'soleil');
  assert.match(red[0].reasons.join(' '), /tannins.*full-bodied/);
  assert.match(red[0].reasons.join(' '), /steak/);
  assert.equal(coastal[0].wineId, 'mare');
  assert.match(coastal[0].reasons.join(' '), /mineral/);
  assert.equal(new Set(coastal.map((item) => item.wineId)).size, Object.keys(wineProfiles).length);
});

test('mood, occasion and gift persona influence the mock shortlist with explicit context', () => {
  const celebration = recommend({
    ...emptyPreferences(),
    mood: ['excited'],
    occasion: ['promotion'],
    gift: ['celebrating'],
  });
  assert.equal(celebration[0].wineId, 'festa');
  assert.match(celebration[0].context, /excited.*promotion/);
  assert.match(celebration[0].context, /someone celebrating/);
  const adventure = recommend({ ...emptyPreferences(), mood: ['curious'], gift: ['enthusiast'] });
  assert.equal(adventure[0].wineId, 'mare');
});

test('a recipient relationship does not invent a taste preference', () => {
  const result = recommend({ ...emptyPreferences(), gift: ['mom'] });
  assert.ok(result.every((item) => item.score === 0));
  assert.ok(result.every((item) => item.context.includes('Their own taste matters most')));
});

test('unmatched and conflicting tastes are explained rather than called perfect matches', () => {
  const result = recommend({ ...emptyPreferences(), taste: ['dry', 'sweet'] });
  assert.ok(result.every((item) => item.difference.toLowerCase().includes('sweet')));
  assert.ok(result.every((item) => item.matches.taste.length < 2));
  const noMatch = recommend({ ...emptyPreferences(), food: ['chocolate'] });
  assert.ok(noMatch.every((item) => item.matchCount === 0));
});

test('empty choices produce a stable curated list with no personal match claims', () => {
  const first = recommend(emptyPreferences());
  assert.deepEqual(first, recommend(emptyPreferences()));
  assert.equal(first.length, Object.keys(wineProfiles).length);
  assert.ok(first.every((item) => item.score === 0 && item.matchCount === 0));
  assert.ok(first.every((item) => item.reasons[0].includes('starting point')));
});

test('thai and mandarin cover every chip and localize the shortlist', () => {
  for (const group of preferenceGroups) {
    for (const [id, english] of group.options) {
      assert.notEqual(optionLabel(group.id, id, 'th'), english);
      assert.notEqual(optionLabel(group.id, id, 'zh'), english);
    }
  }
  const prefs = { ...emptyPreferences(), taste: ['tannins', 'full'], food: ['steak'] };
  const thai = recommend(prefs, 'th');
  const mandarin = recommend(prefs, 'zh');
  assert.equal(thai[0].wineId, 'soleil');
  assert.equal(mandarin[0].wineId, 'soleil');
  assert.match(thai[0].reasons.join(' '), /แทนนิน/);
  assert.match(thai[0].reasons.join(' '), /สเต๊ก/);
  assert.match(mandarin[0].reasons.join(' '), /单宁/);
  assert.match(mandarin[0].reasons.join(' '), /牛排/);
  assert.equal(recommend(prefs)[0].headline, recommend(prefs, 'en')[0].headline);
  const mom = recommend({ ...emptyPreferences(), gift: ['mom'] }, 'zh');
  assert.ok(mom.every((item) => item.context.includes('对方自己的口味最重要')));
  const momThai = recommend({ ...emptyPreferences(), gift: ['mom'] }, 'th');
  assert.ok(momThai.every((item) => item.context.includes('รสชาติของเขาสำคัญที่สุด')));
});
test('more like this returns three other bottles ranked by shared profile', () => {
  const similar = similarWines('soleil');
  assert.equal(similar.length, 3);
  assert.deepEqual(
    similar.map((item) => item.wineId),
    ['cendre', 'brume', 'flora'],
  );
  assert.ok(similar.every((item, index) => index === 0 || item.score <= similar[index - 1].score));
  assert.match(similar[0].because, /^Shares /);
  assert.equal(similarWines('soleil', 'th')[0].wineId, 'cendre');
  assert.match(similarWines('soleil', 'th')[0].because, /ใกล้กันที่/);
  assert.match(similarWines('soleil', 'zh')[0].because, /同样有/);
  assert.equal(similarWines('missing').length, 0);
});

test('all mock profile references are valid chips and every category has a long rail', () => {
  for (const group of preferenceGroups) {
    assert.ok(group.id === 'gift' ? group.options.length >= 8 : group.options.length >= 12);
    for (const profile of Object.values(wineProfiles)) {
      for (const id of profile[group.id])
        assert.ok(
          group.options.some(([value]) => value === id),
          `${group.id}: ${id}`,
        );
    }
  }
  const spider = new Set<string>(spiderAxes);
  for (const key of scaleAxes) assert.equal(spider.has(key), false, key);
  for (const [id, profile] of Object.entries(wineProfiles)) {
    for (const key of palateAxes) {
      const value = profile.palate[key];
      assert.equal(typeof value, 'number', `${id} ${key}`);
      assert.ok(value >= 0 && value <= 100, `${id} ${key} ${value}`);
    }
  }
  const empty = emptyPreferences();
  const mom = selectRecipient(empty, 'mom');
  assert.deepEqual(selectRecipient(mom, 'dad').gift, ['dad']);
  assert.deepEqual(selectRecipient(mom, 'mom').gift, []);
  assert.equal(togglePreference(empty, 'gift', 'adventurer'), empty);
});
