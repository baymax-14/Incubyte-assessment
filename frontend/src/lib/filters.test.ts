import { describe, it, expect } from 'vitest';
import { toSearchParams, whenRange } from './filters';

const local = (s: string) => new Date(s); // no Z: local time, like the user's browser

describe('whenRange', () => {
  it('this weekend from a Wednesday is the coming Saturday and Sunday', () => {
    const { from, to } = whenRange('weekend', local('2027-01-06T15:00:00'))!;
    expect(from).toEqual(local('2027-01-09T00:00:00'));
    expect(to).toEqual(local('2027-01-10T23:59:59.999'));
  });

  it('on a Sunday, this weekend is the rest of today', () => {
    const now = local('2027-01-10T12:00:00');
    const { from, to } = whenRange('weekend', now)!;
    expect(from).toEqual(local('2027-01-09T00:00:00'));
    expect(to).toEqual(local('2027-01-10T23:59:59.999'));
  });

  it('this month runs to the last moment of the month', () => {
    const { to } = whenRange('month', local('2027-02-10T09:00:00'))!;
    expect(to).toEqual(local('2027-02-28T23:59:59.999'));
  });

  it('returns nothing for any time', () => expect(whenRange('', new Date())).toBeNull());

  it('this month starts at a stable time, so the search query does not change between renders', () => {
    const a = toSearchParams({ when: 'month' }, local('2027-02-10T09:00:00.100'));
    const b = toSearchParams({ when: 'month' }, local('2027-02-10T09:00:00.900'));
    expect(a).toEqual(b);
    expect(a.from).toBe(local('2027-02-10T00:00:00').toISOString());
  });
});

describe('toSearchParams', () => {
  it('maps the search box to name and keeps sort only when not the default', () => {
    expect(toSearchParams({ q: 'jazz', sort: 'date' })).toEqual({ name: 'jazz' });
    expect(toSearchParams({ sort: 'price_asc' })).toEqual({ sort: 'price_asc' });
  });

  it('turns custom dates into whole local days', () => {
    const p = toSearchParams({ from: '2027-01-05', to: '2027-01-06' });
    expect(p.from).toBe(local('2027-01-05T00:00:00').toISOString());
    expect(p.to).toBe(local('2027-01-06T23:59:59.999').toISOString());
  });

  it('lets custom dates win over a quick range', () => {
    const p = toSearchParams({ when: 'month', from: '2027-03-01' }, local('2027-01-06T15:00:00'));
    expect(p.from).toBe(local('2027-03-01T00:00:00').toISOString());
    expect(p.to).toBeUndefined();
  });

  it('applies a quick range', () => {
    const p = toSearchParams({ when: 'weekend' }, local('2027-01-06T15:00:00'));
    expect(p.from).toBe(local('2027-01-09T00:00:00').toISOString());
  });
});
