import request from '@/utils/request'

export function listWidget(query: any) {
  return request({
    url: '/invest/report/widget/list',
    method: 'get',
    params: query
  })
}

export function getEnabledWidgets() {
  return request({
    url: '/invest/report/widget/enabled',
    method: 'get'
  })
}

export function getWidget(id: number) {
  return request({
    url: `/invest/report/widget/${id}`,
    method: 'get'
  })
}

export function addWidget(data: any) {
  return request({
    url: '/invest/report/widget',
    method: 'post',
    data
  })
}

export function updateWidget(data: any) {
  return request({
    url: '/invest/report/widget',
    method: 'put',
    data
  })
}

export function deleteWidget(ids: number[]) {
  return request({
    url: `/invest/report/widget/${ids}`,
    method: 'delete'
  })
}
