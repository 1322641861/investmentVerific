import request from '@/utils/request'

// 查询投后跟踪列表
export function listPostInvest(query: any) {
  return request({
    url: '/invest/postinvest/list',
    method: 'get',
    params: query
  })
}

// 查询投后跟踪详情
export function getPostInvest(trackingId: number) {
  return request({
    url: `/invest/postinvest/${trackingId}`,
    method: 'get'
  })
}

// 根据项目查询投后跟踪
export function getPostInvestByProject(projectId: number) {
  return request({
    url: `/invest/postinvest/byProject/${projectId}`,
    method: 'get'
  })
}

// 新增投后跟踪
export function addPostInvest(data: any) {
  return request({
    url: '/invest/postinvest',
    method: 'post',
    data
  })
}

// 修改投后跟踪
export function updatePostInvest(data: any) {
  return request({
    url: '/invest/postinvest',
    method: 'put',
    data
  })
}

// 删除投后跟踪
export function delPostInvest(ids: number[]) {
  return request({
    url: `/invest/postinvest/${ids}`,
    method: 'delete'
  })
}
