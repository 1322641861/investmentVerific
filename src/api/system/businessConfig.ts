import request from '@/utils/request'

export function listBusinessConfig(query?: any) { return request({ url: '/system/business-config/list', method: 'get', params: query }) }
export function getBusinessConfig(configId: number) { return request({ url: `/system/business-config/${configId}`, method: 'get' }) }
export function getBusinessConfigByCode(code: string) { return request({ url: `/system/business-config/code/${code}`, method: 'get' }) }
export function addBusinessConfig(data: any) { return request({ url: '/system/business-config', method: 'post', data }) }
export function updateBusinessConfig(data: any) { return request({ url: '/system/business-config', method: 'put', data }) }
export function delBusinessConfig(configIds: number[]) { return request({ url: `/system/business-config/${configIds}`, method: 'delete' }) }
