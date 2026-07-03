import request from '@/utils/request'
export function listFinancial(query?: any) { return request({ url: '/invest/benefit/financial/list', method: 'get', params: query }) }
export function calculateNpvIrr(calcId: number, discountRate?: number) { return request({ url: `/invest/benefit/financial/calculate/${calcId}`, method: 'get', params: { discountRate } }) }
export function batchCalculate(discountRate?: number) { return request({ url: '/invest/benefit/financial/batch', method: 'get', params: { discountRate } }) }
