import request from '@/utils/request'
export function listAttachment(query?: any) { return request({ url: '/invest/attachment/list', method: 'get', params: query }) }
export function getAttachmentByBusiness(businessType: string, businessId?: number) { return request({ url: `/invest/attachment/business/${businessType}/${businessId||''}`, method: 'get' }) }
export function uploadAttachment(data: FormData) { return request({ url: '/invest/attachment/upload', method: 'post', data, headers: { 'Content-Type': 'multipart/form-data' } }) }
export function delAttachment(ids: number[]) { return request({ url: `/invest/attachment/${ids}`, method: 'delete' }) }
