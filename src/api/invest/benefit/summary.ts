import request from '@/utils/request'

export function getProjectSummary(projectId: number) {
  return request({
    url: `/invest/benefit/summary/project/${projectId}`,
    method: 'get'
  })
}

export function getSummaryData() {
  return request({
    url: '/invest/benefit/summary',
    method: 'get'
  })
}

export function getProjectList(query: any) {
  return request({
    url: '/invest/benefit/summary/list',
    method: 'get',
    params: query
  })
}
