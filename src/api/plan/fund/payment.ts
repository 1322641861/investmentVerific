import request from '@/utils/request'

export function listFundPayment(query: any) { return request({ url: '/plan/fund/payment/list', method: 'get', params: query }) }
export function getFundPayment(paymentId: number) { return request({ url: `/plan/fund/payment/${paymentId}`, method: 'get' }) }
export function addFundPayment(data: any) { return request({ url: '/plan/fund/payment', method: 'post', data }) }
export function updateFundPayment(data: any) { return request({ url: '/plan/fund/payment', method: 'put', data }) }
export function delFundPayment(paymentIds: number[]) { return request({ url: `/plan/fund/payment/${paymentIds}`, method: 'delete' }) }
export function submitFundPayment(paymentId: number) { return request({ url: `/plan/fund/payment/submit/${paymentId}`, method: 'post' }) }
export function payFundPayment(paymentId: number) { return request({ url: `/plan/fund/payment/pay/${paymentId}`, method: 'post' }) }
export function writeOffFundPayment(paymentId: number) { return request({ url: `/plan/fund/payment/write-off/${paymentId}`, method: 'post' }) }
