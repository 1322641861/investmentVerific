import request from '@/utils/request'

// 上传文件
export function uploadFile(file: FormData) {
  return request({
    url: '/invest/file/upload',
    method: 'post',
    data: file,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

// 删除文件
export function deleteFile(objectName: string) {
  return request({
    url: '/invest/file/delete',
    method: 'post',
    params: { objectName }
  })
}
