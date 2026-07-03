import request from '@/utils/request'

// 查询投资项目列表
export function listProject(query: any) {
  return request({
    url: '/invest/project/list',
    method: 'get',
    params: query
  })
}

// 查询投资项目详情
export function getProject(projectId: number) {
  return request({
    url: `/invest/project/${projectId}`,
    method: 'get'
  })
}

// 新增投资项目
export function addProject(data: any) {
  return request({
    url: '/invest/project',
    method: 'post',
    data
  })
}

// 修改投资项目
export function updateProject(data: any) {
  return request({
    url: '/invest/project',
    method: 'put',
    data
  })
}

// 删除投资项目
export function delProject(projectIds: number[]) {
  return request({
    url: `/invest/project/${projectIds}`,
    method: 'delete'
  })
}

// 提交项目审批
export function submitProject(projectId: number) {
  return request({
    url: `/invest/project/submit/${projectId}`,
    method: 'post'
  })
}

// 项目合规性校验
export function validateCompliance(projectId: number) {
  return request({
    url: `/invest/project/compliance/${projectId}`,
    method: 'get'
  })
}

// 项目状态流转
export function transitionProjectStatus(projectId: number, targetStatus: string) {
  return request({
    url: `/invest/project/status/${projectId}/${targetStatus}`,
    method: 'put'
  })
}
