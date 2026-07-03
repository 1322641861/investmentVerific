import request from '@/utils/request'

export function getSchemeReport(planYear?: number) {
  return request({ url: '/invest/report/data/scheme', method: 'get', params: { planYear } })
}
export function getProjectReport(projectStatus?: string) {
  return request({ url: '/invest/report/data/project', method: 'get', params: { projectStatus } })
}
export function getFundReport(planYear?: number) {
  return request({ url: '/invest/report/data/fund', method: 'get', params: { planYear } })
}
export function getBenefitReport(planYear?: number) {
  return request({ url: '/invest/report/data/benefit', method: 'get', params: { planYear } })
}
export function getProgressReport(planYear?: number) {
  return request({ url: '/invest/report/data/progress', method: 'get', params: { planYear } })
}
