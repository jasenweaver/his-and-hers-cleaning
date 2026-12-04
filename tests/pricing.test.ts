import { describe, expect, it } from 'vitest'
import { estimate, getWindows, initialQuote } from '../src/data'
describe('demo pricing and availability',()=>{
  it('returns a price range for the selected home size',()=>{
    expect(estimate(initialQuote)).toEqual({low:145,high:175,duration:2.5})
    expect(estimate({...initialQuote,beds:4}).low).toBeGreaterThan(145)
  })
  it('applies recurring savings and add-ons only where applicable',()=>{
    expect(estimate({...initialQuote,frequency:'weekly'}).low).toBeLessThan(145)
    expect(estimate({...initialQuote,extras:['oven']}).low).toBe(180)
    const turnover={...initialQuote,service:'turnover' as const}
    expect(estimate({...turnover,frequency:'weekly'})).toEqual(estimate(turnover))
  })
  it('offers weekday, Saturday and Sunday demo schedules',()=>{
    expect(getWindows('2027-01-04')).toHaveLength(3)
    expect(getWindows('2027-01-02')).toHaveLength(2)
    expect(getWindows('2027-01-03')).toEqual([])
  })
})
