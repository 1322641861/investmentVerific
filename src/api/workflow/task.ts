import request from '@/utils/request'

// 查询待办任务列表
export function listTodo(assignee: string) {
  return request({
    url: '/invest/workflow/todo',
    method: 'get',
    params: { assignee }
  })
}

// 获取待办任务数量
export function getTodoCount(assignee: string) {
  return request({
    url: '/invest/workflow/todo/count',
    method: 'get',
    params: { assignee }
  })
}

// 获取我发起的流程
export function listMyStarted(starter: string) {
  return request({
    url: '/invest/workflow/my-started',
    method: 'get',
    params: { starter }
  })
}

// 获取我的历史任务（已办）
export function listMyHistory(assignee: string) {
  return request({
    url: '/invest/workflow/my-history',
    method: 'get',
    params: { assignee }
  })
}

// 获取流程历史
export function getProcessHistory(processInstanceId: string) {
  return request({
    url: `/invest/workflow/process/${processInstanceId}/history`,
    method: 'get'
  })
}

// 获取任务详情
export function getTask(taskId: string) {
  return request({
    url: `/invest/workflow/task/${taskId}`,
    method: 'get'
  })
}

// 启动流程
export function startProcess(processKey: string, businessKey: string, variables?: any) {
  return request({
    url: '/invest/workflow/process/start',
    method: 'post',
    params: { processKey, businessKey },
    data: variables
  })
}

// 审批通过
export function approveTask(taskId: string, variables?: any) {
  return request({
    url: `/invest/workflow/task/${taskId}/approve`,
    method: 'post',
    data: variables
  })
}

// 驳回
export function rejectTask(taskId: string, variables?: any) {
  return request({
    url: `/invest/workflow/task/${taskId}/reject`,
    method: 'post',
    data: variables
  })
}

// 签收任务
export function claimTask(taskId: string, userId: string) {
  return request({
    url: `/invest/workflow/task/${taskId}/claim`,
    method: 'post',
    params: { userId }
  })
}
