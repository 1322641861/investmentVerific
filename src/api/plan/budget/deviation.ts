import request from '@/utils/request'

// 查询预算执行偏差汇总列表
export function listDeviation(query?: any) {
  return request({
    url: '/plan/budget/deviation/list',
    method: 'get',
    params: query
  })
}

// 查询单个预算的汇总偏差
export function getDeviationSummary(budgetId: number) {
  return request({
    url: `/plan/budget/deviation/summary/${budgetId}`,
    method: 'get'
  })
}

// 查询项目级偏差明细
export function getDeviationDetail(budgetId: number) {
  return request({
    url: `/plan/budget/deviation/detail/${budgetId}`,
    method: 'get'
  })
}

// 查询月度执行趋势
export function getDeviationTrend(budgetId: number, year: number) {
  return request({
    url: `/plan/budget/deviation/trend/${budgetId}/${year}`,
    method: 'get'
  })
}

// 按年度统计汇总偏差
export function listDeviationByYear(planYear?: number) {
  return request({
    url: '/plan/budget/deviation/summary-by-year',
    method: 'get',
    params: { planYear }
  })
}

// 按部门维度偏差分析
export function getDeviationByDept() {
  return request({ url: '/plan/budget/deviation/by-dept', method: 'get' })
}
