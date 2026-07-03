import request from '@/utils/request'

// 查询投资预算列表
export function listBudget(query: any) {
  return request({ url: '/plan/budget/list', method: 'get', params: query })
}

// 查询投资预算详情
export function getBudget(budgetId: number) {
  return request({ url: `/plan/budget/${budgetId}`, method: 'get' })
}

// 根据方案查询预算
export function getBudgetByScheme(schemeId: number) {
  return request({ url: `/plan/budget/scheme/${schemeId}`, method: 'get' })
}

// 新增投资预算
export function addBudget(data: any) {
  return request({ url: '/plan/budget', method: 'post', data })
}

// 修改投资预算
export function updateBudget(data: any) {
  return request({ url: '/plan/budget', method: 'put', data })
}

// 删除投资预算
export function delBudget(budgetIds: number[]) {
  return request({ url: `/plan/budget/${budgetIds}`, method: 'delete' })
}

// 查询预算明细
export function listBudgetItems(budgetId: number) {
  return request({ url: `/plan/budget/${budgetId}/items`, method: 'get' })
}

// 保存预算明细
export function saveBudgetItems(budgetId: number, data: any[]) {
  return request({ url: `/plan/budget/${budgetId}/items`, method: 'post', data })
}

// 查询候选项目
export function listCandidateProjects(budgetId: number) {
  return request({ url: `/plan/budget/${budgetId}/candidate-projects`, method: 'get' })
}

// 校验预算
export function validateBudget(budgetId: number) {
  return request({ url: `/plan/budget/${budgetId}/validate`, method: 'post' })
}

// 查询校验历史
export function listBudgetCheckLogs(budgetId: number) {
  return request({ url: `/plan/budget/${budgetId}/check-logs`, method: 'get' })
}

// 提交审批
export function submitBudget(budgetId: number) {
  return request({ url: `/plan/budget/submit/${budgetId}`, method: 'post' })
}
