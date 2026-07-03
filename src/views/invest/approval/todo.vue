<template>
  <div class="wrapper">
    <el-card class="box-card">
      <el-tabs v-model="activeTab" @tab-change="handleTabChange">
        <el-tab-pane label="待我审批" name="todo">
          <div class="filter-container">
            <el-button type="primary" @click="getTodoList">刷新</el-button>
          </div>

          <el-table v-loading="todoLoading" :data="todoList" border>
            <el-table-column label="任务ID" prop="id" width="180" />
            <el-table-column label="任务名称" prop="name" min-width="150" />
            <el-table-column label="流程定义" prop="processDefinitionId" width="180" />
            <el-table-column label="创建时间" prop="createTime" width="180" />
            <el-table-column label="操作" width="200" fixed="right">
              <template #default="scope">
                <el-button link type="primary" size="small" @click="handleApprove(scope.row)">办理</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="我发起的" name="started">
          <div class="filter-container">
            <el-button type="primary" @click="getStartedList">刷新</el-button>
          </div>

          <el-table v-loading="startedLoading" :data="startedList" border>
            <el-table-column label="流程实例ID" prop="processInstanceId" width="200" />
            <el-table-column label="流程名称" prop="processDefinitionName" min-width="150" />
            <el-table-column label="业务KEY" prop="businessKey" width="120" />
            <el-table-column label="发起时间" prop="startTime" width="180" />
            <el-table-column label="状态" width="100">
              <template #default="scope">
                <el-tag :type="scope.row.endTime ? 'success' : 'primary'">
                  {{ scope.row.endTime ? '已结束' : '进行中' }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="scope">
                <el-button link type="primary" size="small" @click="handleViewHistory(scope.row)">查看流程</el-button>
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>

        <el-tab-pane label="已办任务" name="history">
          <div class="filter-container">
            <el-button type="primary" @click="getHistoryList">刷新</el-button>
          </div>

          <el-table v-loading="historyLoading" :data="historyList" border>
            <el-table-column label="任务ID" prop="taskId" width="180" />
            <el-table-column label="任务名称" prop="name" min-width="150" />
            <el-table-column label="流程定义ID" prop="processDefinitionId" width="200" />
            <el-table-column label="开始时间" prop="startTime" width="180" />
            <el-table-column label="结束时间" prop="endTime" width="180" />
            <el-table-column label="耗时" width="120">
              <template #default="scope">
                {{ formatDuration(scope.row.durationInMillis) }}
              </template>
            </el-table-column>
          </el-table>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <!-- 办理任务对话框 -->
    <el-dialog title="审批办理" :model-value="approveOpen" width="600px" append-to-body>
      <el-form :model="approveForm" label-width="100px">
        <el-form-item label="任务ID">
          <el-input v-model="approveForm.taskId" disabled />
        </el-form-item>
        <el-form-item label="任务名称">
          <el-input v-model="approveForm.taskName" disabled />
        </el-form-item>
        <el-form-item label="审批意见">
          <el-input v-model="approveForm.comment" type="textarea" rows="3" placeholder="请输入审批意见" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="approveOpen = false">取消</el-button>
          <el-button type="success" :loading="approveLoading" @click="submitApprove('approve')">通过</el-button>
          <el-button type="danger" :loading="rejectLoading" @click="submitApprove('reject')">驳回</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 流程历史对话框 -->
    <el-dialog title="流程历史" :model-value="historyOpen" width="800px" append-to-body>
      <el-timeline>
        <el-timeline-item
          v-for="(item, index) in processHistory"
          :key="index"
          :color="getActivityColor(item)"
          :type="item.deleteReason ? 'danger' : getActivityType(item)"
        >
          <el-card>
            <div class="activity-header">
              <span class="activity-name">{{ item.activityName || item.activityId }}</span>
              <span class="activity-time">
                {{ item.startTime }} - {{ item.endTime }}
              </span>
            </div>
            <div class="activity-detail">
              <span v-if="item.assignee">办理人: {{ item.assignee }}</span>
              <span v-if="item.durationInMillis">耗时: {{ formatDuration(item.durationInMillis) }}</span>
            </div>
          </el-card>
        </el-timeline-item>
      </el-timeline>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="historyOpen = false">关闭</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { listTodo, listMyStarted, listMyHistory, getProcessHistory, getTask, approveTask, rejectTask } from '@/api/workflow/task'
import useUserStore from '@/store/modules/user'
import { ElMessage } from 'element-plus'

const userStore = useUserStore()
const activeTab = ref('todo')
const todoLoading = ref(false)
const startedLoading = ref(false)
const historyLoading = ref(false)
const todoList = ref<any[]>([])
const startedList = ref<any[]>([])
const historyList = ref<any[]>([])
const approveOpen = ref(false)
const historyOpen = ref(false)
const approveLoading = ref(false)
const rejectLoading = ref(false)
const processHistory = ref<any[]>([])

const approveForm = reactive({
  taskId: '',
  taskName: '',
  comment: ''
})

const handleTabChange = (tabName: string) => {
  if (tabName === 'todo') {
    getTodoList()
  } else if (tabName === 'started') {
    getStartedList()
  } else if (tabName === 'history') {
    getHistoryList()
  }
}

const getTodoList = () => {
  todoLoading.value = true
  const username = userStore.name
  listTodo(username).then((res: any) => {
    todoList.value = res.rows
    todoLoading.value = false
  }).catch(() => {
    todoLoading.value = false
  })
}

const getStartedList = () => {
  startedLoading.value = true
  const username = userStore.name
  listMyStarted(username).then((res: any) => {
    startedList.value = res.rows
    startedLoading.value = false
  }).catch(() => {
    startedLoading.value = false
  })
}

const getHistoryList = () => {
  historyLoading.value = true
  const username = userStore.name
  listMyHistory(username).then((res: any) => {
    historyList.value = res.rows
    historyLoading.value = false
  }).catch(() => {
    historyLoading.value = false
  })
}

const handleApprove = (row: any) => {
  approveForm.taskId = row.id
  approveForm.taskName = row.name
  approveForm.comment = ''
  approveOpen.value = true
}

const handleViewHistory = (row: any) => {
  processHistory.value = []
  getProcessHistory(row.processInstanceId).then((res: any) => {
    processHistory.value = res.data || []
    historyOpen.value = true
  })
}

const submitApprove = (action: string) => {
  const variables = { comment: approveForm.comment }
  if (action === 'approve') {
    approveLoading.value = true
    approveTask(approveForm.taskId, variables).then(() => {
      ElMessage.success('审批通过')
      approveOpen.value = false
      getTodoList()
      approveLoading.value = false
    }).catch(() => {
      approveLoading.value = false
    })
  } else {
    rejectLoading.value = true
    rejectTask(approveForm.taskId, variables).then(() => {
      ElMessage.success('已驳回')
      approveOpen.value = false
      getTodoList()
      rejectLoading.value = false
    }).catch(() => {
      rejectLoading.value = false
    })
  }
}

const formatDuration = (millis: number) => {
  if (!millis) return '-'
  const seconds = Math.floor(millis / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)

  if (days > 0) return `${days}天${hours % 24}小时`
  if (hours > 0) return `${hours}小时${minutes % 60}分钟`
  if (minutes > 0) return `${minutes}分钟${seconds % 60}秒`
  return `${seconds}秒`
}

const getActivityColor = (item: any) => {
  if (item.deleteReason) return '#f56c6c'
  if (item.endTime) return '#67c23a'
  return '#409eff'
}

const getActivityType = (item: any) => {
  if (item.deleteReason) return 'danger'
  if (item.endTime) return 'success'
  return 'primary'
}

onMounted(() => {
  getTodoList()
})
</script>

<style scoped>
.wrapper {
  padding: 10px;
}
.box-card {
  padding: 10px;
}
.filter-container {
  padding-bottom: 10px;
}
.activity-header {
  display: flex;
  justify-content: space-between;
  margin-bottom: 8px;
}
.activity-name {
  font-weight: bold;
  font-size: 14px;
}
.activity-time {
  color: #909399;
  font-size: 12px;
}
.activity-detail {
  color: #606266;
  font-size: 13px;
}
.activity-detail span {
  margin-right: 16px;
}
</style>
