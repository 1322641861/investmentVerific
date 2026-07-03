import request from '@/utils/request'

// 查询合同列表
export function listContract(query: any) {
  return request({
    url: '/invest/contract/list',
    method: 'get',
    params: query
  })
}

// 查询合同详情
export function getContract(contractId: number) {
  return request({
    url: `/invest/contract/${contractId}`,
    method: 'get'
  })
}

// 根据项目查询合同
export function getContractByProject(projectId: number) {
  return request({
    url: `/invest/contract/byProject/${projectId}`,
    method: 'get'
  })
}

// 新增合同
export function addContract(data: any) {
  return request({
    url: '/invest/contract',
    method: 'post',
    data
  })
}

// 修改合同
export function updateContract(data: any) {
  return request({
    url: '/invest/contract',
    method: 'put',
    data
  })
}

// 删除合同
export function delContract(ids: number[]) {
  return request({
    url: `/invest/contract/${ids}`,
    method: 'delete'
  })
}
