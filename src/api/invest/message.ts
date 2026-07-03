import request from '@/utils/request'

export function listMessage(query?: any) {
  return request({ url: '/invest/message/list', method: 'get', params: query })
}

export function getUnreadCount(receiverId: number) {
  return request({ url: `/invest/message/unread-count`, method: 'get', params: { receiverId } })
}

export function markMessageRead(messageId: number) {
  return request({ url: `/invest/message/mark-read/${messageId}`, method: 'put' })
}

export function markAllMessageRead(receiverId: number) {
  return request({ url: `/invest/message/mark-all-read`, method: 'put', params: { receiverId } })
}

export function sendMessage(data: any) {
  return request({ url: '/invest/message/send', method: 'post', data })
}

export function delMessage(messageIds: number[]) {
  return request({ url: `/invest/message/${messageIds}`, method: 'delete' })
}
