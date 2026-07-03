<template>
  <div>
    <el-popover placement="bottom-end" :width="360" trigger="manual" v-model:visible="popoverVisible"
      popper-class="message-popover">
      <div class="msg-header">
        <span class="msg-title">消息通知</span>
        <span class="msg-mark-all" @click="handleMarkAllRead">全部已读</span>
      </div>
      <div v-if="loading" class="msg-loading"><el-icon class="is-loading"><Loading /></el-icon> 加载中...</div>
      <div v-else-if="msgList.length === 0" class="msg-empty">暂无消息</div>
      <div v-else>
        <div v-for="item in msgList" :key="item.messageId" class="msg-item" :class="{ 'is-read': item.isRead === '1' }" @click="handleClick(item)">
          <el-tag size="small" :type="tagType(item.messageType)" class="msg-tag">{{ typeLabel(item.messageType) }}</el-tag>
          <span class="msg-item-title">{{ item.title }}</span>
          <span class="msg-item-date">{{ item.createTime }}</span>
        </div>
        <div class="msg-footer" @click="goToMessagePage">查看全部消息</div>
      </div>

      <template #reference>
        <div class="right-menu-item hover-effect msg-trigger" @click="togglePopover">
          <svg-icon icon-class="message" />
          <span v-if="unreadCount > 0" class="msg-badge">{{ unreadCount > 99 ? '99+' : unreadCount }}</span>
        </div>
      </template>
    </el-popover>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { listMessage, getUnreadCount, markMessageRead, markAllMessageRead } from '@/api/invest/message'

const router = useRouter()
const msgList = ref<any[]>([])
const unreadCount = ref(0)
const loading = ref(false)
const popoverVisible = ref(false)
const currentUser = { userId: 1, userName: 'admin' }

function loadMessages() {
  loading.value = true
  listMessage({ receiverId: currentUser.userId, pageNum: 1, pageSize: 10 }).then((res: any) => {
    msgList.value = (res.rows || []).slice(0, 5)
  }).finally(() => { loading.value = false })
}

function loadUnreadCount() {
  getUnreadCount(currentUser.userId).then((res: any) => {
    unreadCount.value = Number(res.data || 0)
  })
}

function togglePopover() {
  popoverVisible.value = !popoverVisible.value
  if (popoverVisible.value) {
    loadMessages()
    loadUnreadCount()
  }
}

function handleClick(item: any) {
  if (item.isRead === '0') {
    markMessageRead(item.messageId).then(() => {
      item.isRead = '1'
      unreadCount.value = Math.max(0, unreadCount.value - 1)
    })
  }
  popoverVisible.value = false
  router.push({ path: '/invest/message' })
}

function handleMarkAllRead() {
  markAllMessageRead(currentUser.userId).then(() => {
    msgList.value.forEach((m: any) => m.isRead = '1')
    unreadCount.value = 0
  })
}

function goToMessagePage() {
  popoverVisible.value = false
  router.push({ path: '/invest/message' })
}

function tagType(type: string) {
  const map: any = { '1': 'warning', '2': 'primary', '3': 'danger', '4': 'info' }
  return map[type] || 'info'
}

function typeLabel(type: string) {
  const map: any = { '1': '待办', '2': '审批', '3': '预警', '4': '通知' }
  return map[type] || type
}

onMounted(() => { loadUnreadCount() })
setInterval(() => loadUnreadCount(), 30000)

defineExpose({ loadUnreadCount })
</script>

<style lang="scss" scoped>
.msg-trigger { position: relative; cursor: pointer; padding: 0 6px; }
.msg-trigger .svg-icon { width: 1.2em; height: 1.2em; vertical-align: -0.2em; }
.msg-badge {
  position: absolute; top: 4px; right: -2px;
  background: #f56c6c; color: #fff; border-radius: 10px;
  font-size: 10px; height: 16px; line-height: 16px;
  padding: 0 4px; min-width: 16px; text-align: center;
  pointer-events: none;
}
.message-popover { padding: 0 !important; }
.msg-header { display: flex; align-items: center; justify-content: space-between; padding: 10px 14px; background: #f7f9fb; border-bottom: 1px solid #eee; font-size: 13px; font-weight: 600; }
.msg-mark-all { font-size: 12px; color: var(--el-color-primary); cursor: pointer; }
.msg-loading, .msg-empty { padding: 24px; text-align: center; color: #bbb; font-size: 12px; }
.msg-item { display: flex; align-items: center; gap: 8px; padding: 10px 14px; border-bottom: 1px solid #f5f5f5; cursor: pointer; transition: background 0.15s; }
.msg-item:hover { background: #f7f9fb; }
.msg-item.is-read { opacity: 0.5; }
.msg-tag { flex-shrink: 0; }
.msg-item-title { flex: 1; font-size: 12px; color: #333; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; }
.msg-item-date { flex-shrink: 0; font-size: 11px; color: #bbb; }
.msg-footer { padding: 10px 14px; text-align: center; font-size: 12px; color: var(--el-color-primary); cursor: pointer; border-top: 1px solid #eee; }
.msg-footer:hover { background: #f7f9fb; }
</style>
