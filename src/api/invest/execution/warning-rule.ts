import request from '@/utils/request'

export function listWarningRule(query?: any) {
  return request({
    url: '/invest/execution/warning-rule/list',
    method: 'get',
    params: query
  })
}

export function getWarningRule(ruleId: number) {
  return request({
    url: `/invest/execution/warning-rule/${ruleId}`,
    method: 'get'
  })
}

export function addWarningRule(data: any) {
  return request({
    url: '/invest/execution/warning-rule',
    method: 'post',
    data
  })
}

export function updateWarningRule(data: any) {
  return request({
    url: '/invest/execution/warning-rule',
    method: 'put',
    data
  })
}

export function delWarningRule(ruleIds: number[]) {
  return request({
    url: `/invest/execution/warning-rule/${ruleIds}`,
    method: 'delete'
  })
}

export function toggleWarningRule(ruleId: number, enabled: string) {
  return request({
    url: `/invest/execution/warning-rule/${ruleId}/toggle`,
    method: 'put',
    params: { enabled }
  })
}
