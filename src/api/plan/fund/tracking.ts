import request from '@/utils/request'

export function listTracking(query?: any) {
  return request({ url: '/plan/fund/tracking/list', method: 'get', params: query })
}
export function getTrackingDashboard(query?: any) {
  return request({ url: '/plan/fund/tracking/dashboard', method: 'get', params: query })
}
export function getPaymentSplits(paymentId: number) {
  return request({ url: `/plan/fund/tracking/splits/${paymentId}`, method: 'get' })
}
