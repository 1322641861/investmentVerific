import request from '@/utils/request'

// 查询尽职调查列表
export function listDueDiligence(query: any) {
  return request({
    url: '/invest/duediligence/list',
    method: 'get',
    params: query
  })
}

// 查询尽职调查详情
export function getDueDiligence(dueDiligenceId: number) {
  return request({
    url: `/invest/duediligence/${dueDiligenceId}`,
    method: 'get'
  })
}

// 根据项目查询尽职调查
export function getDueDiligenceByProject(projectId: number) {
  return request({
    url: `/invest/duediligence/byProject/${projectId}`,
    method: 'get'
  })
}

// 新增尽职调查
export function addDueDiligence(data: any) {
  return request({
    url: '/invest/duediligence',
    method: 'post',
    data
  })
}

// 修改尽职调查
export function updateDueDiligence(data: any) {
  return request({
    url: '/invest/duediligence',
    method: 'put',
    data
  })
}

// 删除尽职调查
export function delDueDiligence(ids: number[]) {
  return request({
    url: `/invest/duediligence/${ids}`,
    method: 'delete'
  })
}
