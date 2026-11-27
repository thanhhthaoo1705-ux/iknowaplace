import { describe, expect, it } from 'vitest'
import { parseSavedIds, restoreId, toggleId } from './storage.ts'

describe('parseSavedIds', () => {
  it('reads a saved list', () => {
    expect(parseSavedIds('["a","b"]')).toEqual(['a', 'b'])
  })

  it('survives empty, broken or unexpected data', () => {
    expect(parseSavedIds(null)).toEqual([])
    expect(parseSavedIds('not json')).toEqual([])
    expect(parseSavedIds('{"a":1}')).toEqual([])
    expect(parseSavedIds('["a",2,"a",null]')).toEqual(['a'])
  })
})

describe('toggleId', () => {
  it('saves new places first and removes saved ones', () => {
    expect(toggleId(['a'], 'b')).toEqual(['b', 'a'])
    expect(toggleId(['b', 'a'], 'b')).toEqual(['a'])
  })
})

describe('restoreId', () => {
  it('puts an undone removal back where it was', () => {
    expect(restoreId(['a', 'c'], 'b', 1)).toEqual(['a', 'b', 'c'])
    expect(restoreId(['a'], 'b', 5)).toEqual(['a', 'b'])
    expect(restoreId(['a', 'b'], 'b', 0)).toEqual(['a', 'b'])
  })
})
