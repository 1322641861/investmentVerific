import request from '@/utils/request'

export function getDashboardData() {
  return request({
    url: '/invest/report/dashboard/data',
    method: 'get'
  })
}
