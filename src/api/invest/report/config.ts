import request from '@/utils/request'

export function listConfig(query: any) {
  return request({
    url: '/invest/report/config/list',
    method: 'get',
    params: query
  })
}

export function getConfig(id: number) {
  return request({
    url: `/invest/report/config/${id}`,
    method: 'get'
  })
}

export function addConfig(data: any) {
  return request({
    url: '/invest/report/config',
    method: 'post',
    data
  })
}

export function updateConfig(data: any) {
  return request({
    url: '/invest/report/config',
    method: 'put',
    data
  })
}

export function deleteConfig(ids: number[]) {
  return request({
    url: `/invest/report/config/${ids}`,
    method: 'delete'
  })
}
