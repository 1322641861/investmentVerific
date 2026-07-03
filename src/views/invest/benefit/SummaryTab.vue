<template>
  <div class="tab-container">
    <el-card class="summary-card">
      <template #header>
        <div class="card-header">
          <span>效益汇总分析</span>
          <el-button type="primary" size="small" @click="loadData">刷新数据</el-button>
        </div>
      </template>

      <el-row :gutter="20" class="stat-row">
        <el-col :span="6">
          <el-statistic title="项目总数" :value="summary.totalProject || 0" />
        </el-col>
        <el-col :span="6">
          <el-statistic title="投资总额(万元)" :value="summary.totalInvest || 0" :precision="2" />
        </el-col>
        <el-col :span="6">
          <el-statistic title="平均ROI(%)" :value="summary.avgRoi || 0" :precision="2" />
        </el-col>
        <el-col :span="6">
          <el-statistic title="平均效益评分" :value="summary.avgScore || 0" :precision="2" />
        </el-col>
      </el-row>
    </el-card>

    <el-card style="margin-top: 20px">
      <template #header>
        <span>项目效益列表</span>
      </template>

      <el-form :model="queryParams" ref="queryRef" :inline="true" label-width="88px">
        <el-form-item label="项目名称" prop="projectName">
          <el-input v-model="queryParams.projectName" placeholder="请输入项目名称" clearable style="width: 220px" @keyup.enter="handleQuery" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
          <el-button icon="Refresh" @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table v-loading="loading" :data="list" border>
        <el-table-column label="项目编号" prop="projectCode" width="140" align="center" />
        <el-table-column label="项目名称" prop="projectName" min-width="180" align="center" show-overflow-tooltip />
        <el-table-column label="投资金额(万元)" prop="investAmount" width="140" align="center" />
        <el-table-column label="预期收入(万元)" prop="expectedIncome" width="140" align="center" />
        <el-table-column label="预期ROI(%)" prop="roi" width="120" align="center" />
        <el-table-column label="预期效益评分" prop="benefitScore" width="140" align="center" />
        <el-table-column label="实际ROI(%)" prop="actualRoi" width="120" align="center">
          <template #default="scope">
            <span :style="{ color: scope.row.actualRoi && scope.row.roi ? (scope.row.actualRoi >= scope.row.roi ? '#67c23a' : '#f56c6c') : 'inherit' }">
              {{ scope.row.actualRoi || '-' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="实际评分" prop="actualScore" width="120" align="center" />
        <el-table-column label="偏差分析" prop="deviationNote" min-width="200" align="center" show-overflow-tooltip />
      </el-table>

      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { getSummaryData, getProjectList } from '@/api/invest/benefit/summary'

defineOptions({ name: 'SummaryTab' })

const loading = ref(false)
const total = ref(0)
const list = ref<any[]>([])
const summary = ref<any>({
  totalProject: 0,
  totalInvest: 0,
  avgRoi: 0,
  avgScore: 0
})

const queryParams = reactive<any>({
  pageNum: 1,
  pageSize: 10,
  projectName: undefined
})

function loadData() {
  getSummary()
  getList()
}

function getSummary() {
  getSummaryData().then((res: any) => {
    if (res.data) {
      summary.value = res.data
    }
  })
}

function getList() {
  loading.value = true
  getProjectList(queryParams).then((res: any) => {
    list.value = res.rows || []
    total.value = res.total || 0
    loading.value = false
  }).catch(() => {
    loading.value = false
  })
}

function handleQuery() {
  queryParams.pageNum = 1
  getList()
}

function resetQuery() {
  queryParams.projectName = undefined
  handleQuery()
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.tab-container {
  padding: 10px;
}
.summary-card {
  margin-bottom: 20px;
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.stat-row {
  padding: 20px 0;
}
</style>
