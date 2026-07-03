import request from '@/utils/request'
export function getRoiDashboard() { return request({ url: '/plan/fund/roi/dashboard', method: 'get' }) }
export function listRoiProject(query?: any) { return request({ url: '/plan/fund/roi/project-list', method: 'get', params: query }) }
export function getMonthlyTrend(year?: number) { return request({ url: '/plan/fund/roi/monthly-trend', method: 'get', params: { year } }) }
