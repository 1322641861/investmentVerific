import request from '@/utils/request'

export function listFundArrival(query: any) { return request({ url: '/plan/fund/arrival/list', method: 'get', params: query }) }
export function getFundArrival(arrivalId: number) { return request({ url: `/plan/fund/arrival/${arrivalId}`, method: 'get' }) }
export function addFundArrival(data: any) { return request({ url: '/plan/fund/arrival', method: 'post', data }) }
export function updateFundArrival(data: any) { return request({ url: '/plan/fund/arrival', method: 'put', data }) }
export function voidFundArrival(arrivalId: number) { return request({ url: `/plan/fund/arrival/void/${arrivalId}`, method: 'post' }) }
export function verifyFundArrival(arrivalId: number, voucherNo?: string, attachment?: string) { return request({ url: `/plan/fund/arrival/verify/${arrivalId}`, method: 'post', params: { voucherNo, attachment } }) }
