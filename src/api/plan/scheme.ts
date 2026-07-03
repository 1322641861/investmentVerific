import request from '@/utils/request'

// 查询规划方案列表
export function listScheme(query: any) {
  return request({
    url: '/plan/scheme/list',
    method: 'get',
    params: query
  })
}

// 查询规划方案详细
export function getScheme(schemeId: number) {
  return request({
    url: `/plan/scheme/${schemeId}`,
    method: 'get'
  })
}

// 新增规划方案
export function addScheme(data: any) {
  return request({
    url: '/plan/scheme',
    method: 'post',
    data
  })
}

// 修改规划方案
export function updateScheme(data: any) {
  return request({
    url: '/plan/scheme',
    method: 'put',
    data
  })
}

// 删除规划方案
export function delScheme(schemeIds: number[]) {
  return request({
    url: `/plan/scheme/${schemeIds}`,
    method: 'delete'
  })
}

// 提交审批
export function submitScheme(schemeId: number) {
  return request({
    url: `/plan/scheme/submit/${schemeId}`,
    method: 'post'
  })
}

// 查询版本列表
export function listSchemeVersion(schemeId: number, query?: any) {
  return request({
    url: `/plan/scheme/version/list/${schemeId}`,
    method: 'get',
    params: query
  })
}

// 创建版本快照
export function createSchemeVersion(data: any) {
  return request({
    url: '/plan/scheme/version',
    method: 'post',
    data
  })
}

// 版本回滚
export function rollbackSchemeVersion(versionId: number) {
  return request({
    url: `/plan/scheme/version/rollback/${versionId}`,
    method: 'post'
  })
}

// 版本对比
export function compareSchemeVersion(v1: number, v2: number) {
  return request({
    url: `/plan/scheme/version/compare/${v1}/${v2}`,
    method: 'get'
  })
}

// 查询标签列表
export function listSchemeTag(query?: any) {
  return request({
    url: '/plan/scheme/tag/list',
    method: 'get',
    params: query
  })
}

// 查询标签选择项
export function tagOptions() {
  return request({
    url: '/plan/scheme/tag/options',
    method: 'get'
  })
}

// 新增标签
export function addSchemeTag(data: any) {
  return request({
    url: '/plan/scheme/tag',
    method: 'post',
    data
  })
}

// 修改标签
export function updateSchemeTag(data: any) {
  return request({
    url: '/plan/scheme/tag',
    method: 'put',
    data
  })
}

// 删除标签
export function delSchemeTag(tagIds: number[]) {
  return request({
    url: `/plan/scheme/tag/${tagIds}`,
    method: 'delete'
  })
}

// 绑定标签
export function bindSchemeTags(schemeId: number, tagIds: number[]) {
  return request({
    url: `/plan/scheme/${schemeId}/tags`,
    method: 'put',
    data: tagIds
  })
}

// 查询方案标签
export function getSchemeTags(schemeId: number) {
  return request({
    url: `/plan/scheme/${schemeId}/tags`,
    method: 'get'
  })
}
