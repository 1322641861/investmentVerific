import request from '@/utils/request'

// 查询配套率汇总列表
export function listMatching(query?: any) {
  return request({
    url: '/plan/fund/matching/list',
    method: 'get',
    params: query
  })
}

// 查询配套率趋势
export function getMatchingTrend(planId: number) {
  return request({
    url: `/plan/fund/matching/trend/${planId}`,
    method: 'get'
  })
}

// 查询资金来源配套明细
export function getSourceMatching(planId: number) {
  return request({
    url: `/plan/fund/matching/source/${planId}`,
    method: 'get'
  })
}

// 获取统计卡片数据
export function getMatchingDashboard() {
  return request({
    url: '/plan/fund/matching/dashboard',
    method: 'get'
  })
}
