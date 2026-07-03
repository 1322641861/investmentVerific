import request from '@/utils/request'

// 查询风险评估列表
export function listRisk(query: any) {
  return request({
    url: '/invest/risk/list',
    method: 'get',
    params: query
  })
}

// 查询风险评估详情
export function getRisk(riskId: number) {
  return request({
    url: `/invest/risk/${riskId}`,
    method: 'get'
  })
}

// 根据项目查询风险评估
export function getRiskByProject(projectId: number) {
  return request({
    url: `/invest/risk/byProject/${projectId}`,
    method: 'get'
  })
}

// 新增风险评估
export function addRisk(data: any) {
  return request({
    url: '/invest/risk',
    method: 'post',
    data
  })
}

// 修改风险评估
export function updateRisk(data: any) {
  return request({
    url: '/invest/risk',
    method: 'put',
    data
  })
}

// 删除风险评估
export function delRisk(ids: number[]) {
  return request({
    url: `/invest/risk/${ids}`,
    method: 'delete'
  })
}
