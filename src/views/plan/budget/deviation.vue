<template>
  <div class="app-container">
    <!-- 搜索栏 -->
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="88px">
      <el-form-item label="规划年度" prop="planYear">
        <el-date-picker v-model="queryParams.planYear" type="year" value-format="YYYY" placeholder="请选择年度" style="width: 150px" />
      </el-form-item>
      <el-form-item label="规划方案" prop="schemeId">
        <el-select v-model="queryParams.schemeId" placeholder="请选择方案" clearable filterable style="width: 220px">
          <el-option v-for="item in schemeOptions" :key="item.schemeId" :label="item.schemeName" :value="item.schemeId" />
        </el-select>
      </el-form-item>
      <el-form-item label="关键字" prop="keyword">
        <el-input v-model="queryParams.keyword" placeholder="预算编号/名称" clearable style="width: 180px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <!-- 统计卡片 -->
    <el-row :gutter="20" class="mb8">
      <el-col :span="6" v-for="card in statCards" :key="card.key">
        <el-card shadow="hover" class="stat-card" :style="{ borderLeftColor: card.color }">
          <div class="stat-content">
            <div class="stat-icon" :style="{ color: card.color, backgroundColor: card.color + '15' }">
              <i :class="card.icon"></i>
            </div>
            <div class="stat-info">
              <div class="stat-title">{{ card.title }}</div>
              <div class="stat-value">
                {{ formatNumber(card.value) }}
                <span class="stat-unit" v-if="card.unit">{{ card.unit }}</span>
              </div>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="mb8">
      <el-col :span="14">
        <el-card shadow="hover">
          <template #header>
            <span>预算 vs 实际执行对比（按项目）</span>
          </template>
          <div ref="barChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="10">
        <el-card shadow="hover">
          <template #header>
            <span>月度执行趋势</span>
          </template>
          <div ref="lineChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 表格 -->
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span>预算执行偏差明细</span>
          <el-button type="primary" plain size="small" @click="handleRefresh">刷新数据</el-button>
        </div>
      </template>
      <el-table v-loading="loading" :data="deviationList" @row-click="handleRowClick" highlight-current-row>
        <el-table-column label="预算编号" prop="budgetCode" width="170" align="center" />
        <el-table-column label="预算名称" prop="budgetName" min-width="180" show-overflow-tooltip />
        <el-table-column label="规划方案" prop="schemeName" min-width="160" show-overflow-tooltip />
        <el-table-column label="年度" prop="planYear" width="80" align="center" />
        <el-table-column label="总预算(万元)" prop="totalBudget" width="130" align="right">
          <template #default="scope">{{ formatNumber(scope.row.totalBudget) }}</template>
        </el-table-column>
        <el-table-column label="已分配(万元)" prop="allocatedAmount" width="130" align="right">
          <template #default="scope">{{ formatNumber(scope.row.allocatedAmount) }}</template>
        </el-table-column>
        <el-table-column label="已支付(万元)" prop="actualPaid" width="130" align="right">
          <template #default="scope">{{ formatNumber(scope.row.actualPaid) }}</template>
        </el-table-column>
        <el-table-column label="偏差金额(万元)" prop="deviationAmount" width="130" align="right">
          <template #default="scope">
            <span :style="{ color: scope.row.deviationAmount > 0 ? '#E6A23C' : '#67C23A' }">
              {{ formatNumber(scope.row.deviationAmount) }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="执行率(%)" prop="executionRate" width="120" align="center">
          <template #default="scope">
            <el-progress :percentage="Number(scope.row.executionRate)" :color="executionRateColor" />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" align="center" fixed="right">
          <template #default="scope">
            <el-button link type="primary" icon="DataAnalysis" @click.stop="handleViewDetail(scope.row)">详情</el-button>
          </template>
        </el-table-column>
      </el-table>
      <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />
    </el-card>

    <!-- 详情抽屉 -->
    <el-drawer v-model="drawerVisible" :title="drawerTitle" size="70%" direction="rtl" destroy-on-close>
      <template v-if="drawerData">
        <el-row :gutter="20" class="mb8">
          <el-col :span="6" v-for="card in detailStats" :key="card.key">
            <el-card shadow="hover" class="stat-card-sm" :style="{ borderLeftColor: card.color }">
              <div class="stat-content">
                <div class="stat-info">
                  <div class="stat-title">{{ card.title }}</div>
                  <div class="stat-value" :style="{ color: card.color }">
                    {{ formatNumber(card.value) }}<span class="stat-unit">{{ card.unit }}</span>
                  </div>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>

        <el-card shadow="hover" class="mb8">
          <template #header><span>项目偏差明细</span></template>
          <el-table :data="projectDeviationList" v-loading="detailLoading" max-height="400">
            <el-table-column label="项目名称" prop="projectName" min-width="180" />
            <el-table-column label="拟投金额" prop="budgetAmount" width="120" align="right">
              <template #default="s">{{ formatNumber(s.row.budgetAmount) }}</template>
            </el-table-column>
            <el-table-column label="已分配" prop="allocatedAmount" width="110" align="right">
              <template #default="s">{{ formatNumber(s.row.allocatedAmount) }}</template>
            </el-table-column>
            <el-table-column label="已支付" prop="paidAmount" width="110" align="right">
              <template #default="s">{{ formatNumber(s.row.paidAmount) }}</template>
            </el-table-column>
            <el-table-column label="偏差金额" prop="deviationAmount" width="110" align="right">
              <template #default="s">
                <span :style="{ color: s.row.deviationAmount > 0 ? '#E6A23C' : '#67C23A' }">{{ formatNumber(s.row.deviationAmount) }}</span>
              </template>
            </el-table-column>
            <el-table-column label="执行率" prop="executionRate" width="100" align="center">
              <template #default="s">{{ s.row.executionRate }}%</template>
            </el-table-column>
          </el-table>
        </el-card>

        <el-card shadow="hover">
          <template #header><span>月度执行趋势</span></template>
          <div ref="detailChartRef" class="chart-container" style="height: 300px"></div>
        </el-card>
      </template>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, getCurrentInstance, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { listDeviation, getDeviationSummary, getDeviationDetail, getDeviationTrend, getDeviationByDept } from '@/api/plan/budget/deviation'
import { listScheme } from '@/api/plan/scheme'
import * as echarts from 'echarts'

defineOptions({ name: 'BudgetDeviation' })

const { proxy } = getCurrentInstance() as any
const { plan_scheme_status } = useDict('plan_scheme_status')

const loading = ref(false)
const showSearch = ref(true)
const total = ref(0)
const deviationList = ref<any[]>([])
const schemeOptions = ref<any[]>([])

// 搜索参数
const queryParams = reactive<any>({
  pageNum: 1,
  pageSize: 10,
  planYear: undefined,
  schemeId: undefined,
  keyword: undefined
})

// 统计卡片
const statCards = ref<any[]>([
  { key: 'totalBudget', title: '总预算', icon: 'el-icon-money', color: '#409EFF', value: 0, unit: '万元' },
  { key: 'actualPaid', title: '实际支出', icon: 'el-icon-s-finance', color: '#67C23A', value: 0, unit: '万元' },
  { key: 'deviationAmount', title: '偏差金额', icon: 'el-icon-warning', color: '#E6A23C', value: 0, unit: '万元' },
  { key: 'executionRate', title: '平均执行率', icon: 'el-icon-data-line', color: '#F56C6C', value: 0, unit: '%' }
])

// 图表
const barChartRef = ref<HTMLElement | null>(null)
const lineChartRef = ref<HTMLElement | null>(null)
const detailChartRef = ref<HTMLElement | null>(null)
let barChart: echarts.ECharts | null = null
let lineChart: echarts.ECharts | null = null
let detailChart: echarts.ECharts | null = null

// 抽屉详情
const drawerVisible = ref(false)
const drawerTitle = ref('')
const drawerData = ref<any>(null)
const detailLoading = ref(false)
const projectDeviationList = ref<any[]>([])

const detailStats = ref<any[]>([
  { key: 'totalBudget', title: '总预算', color: '#409EFF', value: 0, unit: '万元' },
  { key: 'actualPaid', title: '实际支出', color: '#67C23A', value: 0, unit: '万元' },
  { key: 'deviationAmount', title: '偏差金额', color: '#E6A23C', value: 0, unit: '万元' },
  { key: 'executionRate', title: '执行率', color: '#F56C6C', value: 0, unit: '%' }
])

// 数字格式化
function formatNumber(val: any) {
  if (val == null) return '0'
  return Number(val).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

// 执行率颜色
function executionRateColor(rate: number) {
  if (rate >= 80) return '#67C23A'
  if (rate >= 50) return '#E6A23C'
  return '#F56C6C'
}

// 加载方案列表
async function loadSchemes() {
  const res: any = await listScheme({ pageNum: 1, pageSize: 999 })
  schemeOptions.value = res.rows || []
}

// 查询列表
async function getList() {
  loading.value = true
  try {
    const res: any = await listDeviation(queryParams)
    deviationList.value = res.rows || []
    total.value = res.total || 0
    updateStatCards()
    await nextTick()
    renderCharts()
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

// 更新统计卡片
function updateStatCards() {
  let totalBudget = 0
  let actualPaid = 0
  let deviationTotal = 0
  let execRateSum = 0
  let count = deviationList.value.length

  deviationList.value.forEach((item: any) => {
    totalBudget += Number(item.totalBudget || 0)
    actualPaid += Number(item.actualPaid || 0)
    deviationTotal += Number(item.deviationAmount || 0)
    execRateSum += Number(item.executionRate || 0)
  })

  statCards.value[0].value = totalBudget
  statCards.value[1].value = actualPaid
  statCards.value[2].value = deviationTotal
  statCards.value[3].value = count > 0 ? Math.round(execRateSum / count * 100) / 100 : 0
}

// 渲染图表
function renderCharts() {
  renderBarChart()
  renderLineChart()
}

function renderBarChart() {
  if (barChart) barChart.dispose()
  if (!barChartRef.value) return

  barChart = echarts.init(barChartRef.value)
  const labels = deviationList.value.map((d: any) => d.budgetName || d.budgetCode)
  const budgets = deviationList.value.map((d: any) => Number(d.totalBudget || 0))
  const paids = deviationList.value.map((d: any) => Number(d.actualPaid || 0))

  barChart.setOption({
    tooltip: { trigger: 'axis' },
    legend: { data: ['预算金额', '实际支出'], bottom: 0 },
    grid: { left: 60, right: 20, top: 20, bottom: 40 },
    xAxis: {
      type: 'category',
      data: labels,
      axisLabel: { rotate: 30, fontSize: 11 }
    },
    yAxis: { type: 'value', name: '万元' },
    series: [
      {
        name: '预算金额',
        type: 'bar',
        data: budgets,
        itemStyle: { color: '#409EFF' },
        barWidth: '30%'
      },
      {
        name: '实际支出',
        type: 'bar',
        data: paids,
        itemStyle: { color: '#67C23A' },
        barWidth: '30%'
      }
    ]
  })
}

function renderLineChart() {
  if (lineChart) lineChart.dispose()
  if (!lineChartRef.value) return

  lineChart = echarts.init(lineChartRef.value)
  // 从第一个有数据的预算获取趋势（如果有数据）
  if (deviationList.value.length > 0) {
    const first = deviationList.value[0]
    loadTrendChart(first.budgetId, first.planYear || new Date().getFullYear())
  } else {
    lineChart.setOption({
      title: { text: '请选择预算查看趋势', left: 'center', top: 'center', textStyle: { fontSize: 14, color: '#999' } }
    })
  }
}

async function loadTrendChart(budgetId: number, year: number) {
  if (!lineChart) return
  try {
    const res: any = await getDeviationTrend(budgetId, year)
    const data = res.data || []
    const months = data.map((d: any) => d.month)
    const actuals = data.map((d: any) => Number(d.actualAmount || 0))

    lineChart.setOption({
      tooltip: { trigger: 'axis' },
      legend: { data: ['实际支出'], bottom: 0 },
      grid: { left: 50, right: 20, top: 20, bottom: 40 },
      xAxis: { type: 'category', data: months, axisLabel: { rotate: 45 } },
      yAxis: { type: 'value', name: '万元' },
      series: [{
        name: '实际支出',
        type: 'line',
        data: actuals,
        smooth: true,
        lineStyle: { color: '#67C23A', width: 2 },
        itemStyle: { color: '#67C23A' },
        areaStyle: { color: 'rgba(103, 194, 58, 0.15)' }
      }]
    })
  } catch (e) {
    console.error('加载趋势数据失败:', e)
  }
}

// 行点击 - 切换趋势图
function handleRowClick(row: any) {
  renderBarChart()
  loadTrendChart(row.budgetId, row.planYear || new Date().getFullYear())
}

// 查看详情抽屉
async function handleViewDetail(row: any) {
  drawerData.value = row
  drawerTitle.value = `预算执行分析 - ${row.budgetName || row.budgetCode}`
  drawerVisible.value = true

  // 加载汇总
  try {
    const sumRes: any = await getDeviationSummary(row.budgetId)
    if (sumRes.data) {
      detailStats.value[0].value = Number(sumRes.data.totalBudget || 0)
      detailStats.value[1].value = Number(sumRes.data.actualPaid || 0)
      detailStats.value[2].value = Number(sumRes.data.deviationAmount || 0)
      detailStats.value[3].value = Number(sumRes.data.executionRate || 0)
    }
  } catch (e) { /* ignore */ }

  // 加载项目明细
  detailLoading.value = true
  try {
    const detRes: any = await getDeviationDetail(row.budgetId)
    projectDeviationList.value = detRes.data || []
  } catch (e) {
    projectDeviationList.value = []
  } finally {
    detailLoading.value = false
  }

  // 渲染详情趋势图
  await nextTick()
  renderDetailChart(row.budgetId, row.planYear || new Date().getFullYear())
}

function renderDetailChart(budgetId: number, year: number) {
  if (detailChart) detailChart.dispose()
  if (!detailChartRef.value) return

  detailChart = echarts.init(detailChartRef.value)
  getDeviationTrend(budgetId, year).then((res: any) => {
    const data = res.data || []
    const months = data.map((d: any) => d.month)
    const actuals = data.map((d: any) => Number(d.actualAmount || 0))

    detailChart?.setOption({
      tooltip: { trigger: 'axis' },
      grid: { left: 50, right: 20, top: 20, bottom: 40 },
      xAxis: { type: 'category', data: months },
      yAxis: { type: 'value', name: '万元' },
      series: [{
        name: '实际支出',
        type: 'line',
        data: actuals,
        smooth: true,
        lineStyle: { color: '#409EFF', width: 2 },
        areaStyle: { color: 'rgba(64, 158, 255, 0.15)' }
      }]
    })
  })
}

// 搜索/重置
function handleQuery() {
  queryParams.pageNum = 1
  getList()
}

function resetQuery() {
  proxy?.resetForm?.('queryRef')
  handleQuery()
}

function handleRefresh() {
  getList()
}

// 窗口resize
function handleResize() {
  barChart?.resize()
  lineChart?.resize()
  detailChart?.resize()
}

onMounted(() => {
  loadSchemes()
  // 从路由参数读取预算ID和年度（从预算页面跳转过来时）
  const route = useRoute()
  if (route.query.budgetId) {
    queryParams.budgetId = Number(route.query.budgetId)
  }
  if (route.query.planYear) {
    queryParams.planYear = String(route.query.planYear)
  }
  getList()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  barChart?.dispose()
  lineChart?.dispose()
  detailChart?.dispose()
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.stat-card {
  border-left: 4px solid;
  margin-bottom: 8px;
}
.stat-card-sm {
  border-left: 3px solid;
  margin-bottom: 8px;
}
.stat-content {
  display: flex;
  align-items: center;
}
.stat-icon {
  width: 50px;
  height: 50px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 24px;
  margin-right: 16px;
}
.stat-info {
  flex: 1;
}
.stat-title {
  font-size: 14px;
  color: #909399;
  margin-bottom: 4px;
}
.stat-value {
  font-size: 22px;
  font-weight: bold;
  color: #303133;
}
.stat-unit {
  font-size: 13px;
  font-weight: normal;
  color: #909399;
  margin-left: 4px;
}
.chart-container {
  width: 100%;
  height: 320px;
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.mb8 {
  margin-bottom: 8px;
}
</style>
