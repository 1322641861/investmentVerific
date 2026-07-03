import request from '@/utils/request'

export function listFundCheck(query: any) { return request({ url: '/plan/fund/check/list', method: 'get', params: query }) }
