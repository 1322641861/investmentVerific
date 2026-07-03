<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="80px">
      <el-form-item label="消息类型" prop="messageType">
        <el-select v-model="queryParams.messageType" placeholder="请选择" clearable style="width: 140px">
          <el-option v-for="d in invest_message_type" :key="d.value" :label="d.label" :value="d.value" />
        </el-select>
      </el-form-item>
      <el-form-item label="已读状态" prop="isRead">
        <el-select v-model="queryParams.isRead" placeholder="请选择" clearable style="width: 120px">
          <el-option label="未读" value="0" />
          <el-option label="已读" value="1" />
        </el-select>
      </el-form-item>
      <el-form-item label="关键词" prop="title">
        <el-input v-model="queryParams.title" placeholder="消息标题" clearable style="width: 180px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
        <el-button type="warning" plain @click="handleMarkAllRead">全部已读</el-button>
      </el-form-item>
    </el-form>

    <el-table v-loading="loading" :data="messageList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center" />
      <el-table-column label="消息类型" prop="messageType" width="100" align="center">
        <template #default="{ row }"><dict-tag :options="invest_message_type" :value="row.messageType" /></template>
      </el-table-column>
      <el-table-column label="标题" prop="title" min-width="200" show-overflow-tooltip>
        <template #default="{ row }">
          <span :style="{ fontWeight: row.isRead === '0' ? 'bold' : 'normal' }">{{ row.title }}</span>
        </template>
      </el-table-column>
      <el-table-column label="内容" prop="content" min-width="300" show-overflow-tooltip />
      <el-table-column label="发送人" prop="senderName" width="120" align="center" />
      <el-table-column label="时间" prop="createTime" width="170" align="center" />
      <el-table-column label="状态" prop="isRead" width="80" align="center">
        <template #default="{ row }">
          <el-tag v-if="row.isRead === '0'" type="danger" size="small">未读</el-tag>
          <el-tag v-else type="info" size="small">已读</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="140" align="center" fixed="right">
        <template #default="{ row }">
          <el-button v-if="row.isRead === '0'" link type="primary" @click="handleMarkRead(row)">标为已读</el-button>
          <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, getCurrentInstance } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { listMessage, markMessageRead, markAllMessageRead, delMessage, getUnreadCount } from '@/api/invest/message'

defineOptions({ name: 'InvestMessage' })

const { proxy } = getCurrentInstance() as any
const { invest_message_type } = useDict('invest_message_type')

const loading = ref(false)
const showSearch = ref(true)
const ids = ref<number[]>([])
const total = ref(0)
const messageList = ref<any[]>([])
const unreadCount = ref(0)

const queryParams = reactive<any>({ pageNum: 1, pageSize: 10, messageType: undefined, isRead: undefined, title: undefined })
const currentUser = ref<any>({ userId: 1, userName: 'admin' })

function getList() {
  loading.value = true
  queryParams.receiverId = currentUser.value.userId
  listMessage(queryParams).then((res: any) => {
    messageList.value = res.rows || []
    total.value = res.total || 0
    loading.value = false
  }).catch(() => { loading.value = false })
}

function handleQuery() { queryParams.pageNum = 1; getList() }
function resetQuery() { proxy?.resetForm?.('queryRef'); handleQuery() }

function handleSelectionChange(selection: any[]) { ids.value = selection.map((i: any) => i.messageId) }

async function handleMarkRead(row: any) {
  await markMessageRead(row.messageId)
  ElMessage.success('已标记为已读')
  getList()
}

async function handleMarkAllRead() {
  await markAllMessageRead(currentUser.value.userId)
  ElMessage.success('全部已读')
  getList()
}

function handleDelete(row: any) {
  const delIds = row?.messageId ? [row.messageId] : ids.value
  ElMessageBox.confirm('是否确认删除？', '系统提示', { type: 'warning' })
    .then(() => delMessage(delIds))
    .then(() => { ElMessage.success('删除成功'); getList() })
}

onMounted(() => { getList() })
</script>
