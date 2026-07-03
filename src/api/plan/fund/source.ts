import request from '@/utils/request'

export function listFundSource(query: any) {
  return request({ url: '/plan/fund/source/list', method: 'get', params: query })
}

export function sourceOptions() {
  return request({ url: '/plan/fund/source/options', method: 'get' })
}

export function getFundSource(sourceId: number) {
  return request({ url: `/plan/fund/source/${sourceId}`, method: 'get' })
}

export function addFundSource(data: any) {
  return request({ url: '/plan/fund/source', method: 'post', data })
}

export function updateFundSource(data: any) {
  return request({ url: '/plan/fund/source', method: 'put', data })
}

export function delFundSource(sourceIds: number[]) {
  return request({ url: `/plan/fund/source/${sourceIds}`, method: 'delete' })
}
