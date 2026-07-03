<template>
  <div class="app-container">
    <!-- 搜索栏 -->
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="100px">
      <el-form-item label="项目名称" prop="projectName">
        <el-input v-model="queryParams.projectName" placeholder="请输入项目名称" clearable style="width: 200px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="计划状态" prop="planStatus">
        <el-select v-model="queryParams.planStatus" placeholder="请选择状态" clearable style="width: 150px">
          <el-option v-for="dict in invest_fund_plan_status" :key="dict.value" :label="dict.label" :value="dict.value" />
        </el-select>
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

    <!-- 图表 -->
    <el-row :gutter="20" class="mb8">
      <el-col :span="14">
        <el-card shadow="hover">
          <template #header><span>配套率分布</span></template>
          <div ref="barChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="10">
        <el-card shadow="hover">
          <template #header><span>配套率评级</span></template>
          <div ref="pieChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <!-- 表格 -->
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span>配套率明细</span>
          <el-button type="primary" plain size="small" @click="getList">刷新</el-button>
        </div>
      </template>
      <el-table v-loading="loading" :data="matchingList" highlight-current-row @row-click="handleRowClick">
        <el-table-column label="项目名称" prop="projectName" min-width="180" show-overflow-tooltip />
        <el-table-column label="预算金额" prop="budgetAmount" width="110" align="right">
          <template #default="s">{{ formatNumber(s.row.budgetAmount) }}</template>
        </el-table-column>
        <el-table-column label="计划配套" prop="planTotal" width="110" align="right">
          <template #default="s">{{ formatNumber(s.row.planTotal) }}</template>
        </el-table-column>
        <el-table-column label="已到账" prop="arrivedTotal" width="110" align="right">
          <template #default="s">{{ formatNumber(s.row.arrivedTotal) }}</template>
        </el-table-column>
        <el-table-column label="已支付" prop="paidTotal" width="110" align="right">
          <template #default="s">{{ formatNumber(s.row.paidTotal) }}</template>
        </el-table-column>
        <el-table-column label="配套率" prop="matchRate" width="120" align="center">
          <template #default="s">
            <el-progress :percentage="Number(s.row.matchRate)" :color="matchRateColor" />
          </template>
        </el-table-column>
        <el-table-column label="预警" width="100" align="center">
          <template #default="s">
            <el-tag v-if="s.row.warningLevel === 'red'" type="danger" size="small">偏低</el-tag>
            <el-tag v-else-if="s.row.warningLevel === 'yellow'" type="warning" size="small">关注</el-tag>
            <el-tag v-else type="success" size="small">正常</el-tag>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <!-- 详情抽屉 -->
    <el-drawer v-model="drawerVisible" :title="drawerTitle" size="65%" direction="rtl" destroy-on-close>
      <template v-if="drawerData">
        <el-row :gutter="20" class="mb8">
          <el-col :span="8" v-for="card in detailStats" :key="card.key">
            <el-card shadow="hover" class="stat-card-sm" :style="{ borderLeftColor: card.color }">
              <div class="stat-content">
                <div class="stat-info">
                  <div class="stat-title">{{ card.title }}</div>
                  <div class="stat-value" :style="{ color: card.color }">{{ formatNumber(card.value) }}<span class="stat-unit">{{ card.unit }}</span></div>
                </div>
              </div>
            </el-card>
          </el-col>
        </el-row>

        <el-card shadow="hover" class="mb8">
          <template #header><span>配套率趋势</span></template>
          <div ref="trendChartRef" class="chart-container" style="height: 280px"></div>
        </el-card>

        <el-card shadow="hover">
          <template #header><span>资金来源配套明细</span></template>
          <el-table :data="sourceList" v-loading="sourceLoading" max-height="300">
            <el-table-column label="来源" prop="sourceName" min-width="150" />
            <el-table-column label="类型" prop="sourceTypeLabel" width="100" />
            <el-table-column label="计划金额" prop="plannedAmount" width="120" align="right">
              <template #default="s">{{ formatNumber(s.row.plannedAmount) }}</template>
            </el-table-column>
            <el-table-column label="已到账" prop="arrivedAmount" width="120" align="right">
              <template #default="s">{{ formatNumber(s.row.arrivedAmount) }}</template>
            </el-table-column>
            <el-table-column label="到账率" prop="sourceArrivedRate" width="100" align="center">
              <template #default="s">{{ s.row.sourceArrivedRate }}%</template>
            </el-table-column>
          </el-table>
        </el-card>
      </template>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, onUnmounted, getCurrentInstance, nextTick } from 'vue'
import { useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { listMatching, getMatchingTrend, getSourceMatching, getMatchingDashboard } from '@/api/plan/fund/matching'
import * as echarts from 'echarts'

defineOptions({ name: 'FundMatching' })

const { proxy } = getCurrentInstance() as any
const { invest_fund_plan_status } = useDict('invest_fund_plan_status')

const loading = ref(false)
const showSearch = ref(true)
const matchingList = ref<any[]>([])
const queryParams = reactive<any>({ projectName: undefined, planStatus: undefined })

// 统计卡片
const statCards = ref<any[]>([
  { key: 'totalPlans', title: '配套计划总数', icon: 'el-icon-document', color: '#409EFF', value: 0, unit: '个' },
  { key: 'avgMatchRate', title: '平均配套率', icon: 'el-icon-data-line', color: '#67C23A', value: 0, unit: '%' },
  { key: 'lowMatchRateCount', title: '低于80%数量', icon: 'el-icon-warning', color: '#E6A23C', value: 0, unit: '个' },
  { key: 'avgArrivedRate', title: '平均到账率', icon: 'el-icon-s-finance', color: '#F56C6C', value: 0, unit: '%' }
])

// 图表
const barChartRef = ref<HTMLElement | null>(null)
const pieChartRef = ref<HTMLElement | null>(null)
const trendChartRef = ref<HTMLElement | null>(null)
let barChart: echarts.ECharts | null = null
let pieChart: echarts.ECharts | null = null
let trendChart: echarts.ECharts | null = null

// 抽屉
const drawerVisible = ref(false)
const drawerTitle = ref('')
const drawerData = ref<any>(null)
const sourceLoading = ref(false)
const sourceList = ref<any[]>([])
const detailStats = ref<any[]>([
  { key: 'matchRate', title: '配套率', color: '#409EFF', value: 0, unit: '%' },
  { key: 'arrivedRate', title: '到账率', color: '#67C23A', value: 0, unit: '%' },
  { key: 'paidRate', title: '支付覆盖率', color: '#E6A23C', value: 0, unit: '%' }
])

function formatNumber(val: any) {
  if (val == null) return '0'
  return Number(val).toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
}

function matchRateColor(rate: number) {
  if (rate >= 90) return '#67C23A'
  if (rate >= 80) return '#E6A23C'
  return '#F56C6C'
}

async function getList() {
  loading.value = true
  try {
    const [listRes, dashRes]: any = await Promise.all([
      listMatching(queryParams),
      getMatchingDashboard()
    ])
    matchingList.value = listRes.rows || []
    if (dashRes.data) {
      statCards.value[0].value = dashRes.data.totalPlans || 0
      statCards.value[1].value = dashRes.data.avgMatchRate || 0
      statCards.value[2].value = dashRes.data.lowMatchRateCount || 0
      statCards.value[3].value = dashRes.data.avgArrivedRate || 0
    }
    await nextTick()
    renderCharts()
  } catch (e) {
    console.error(e)
  } finally {
    loading.value = false
  }
}

function renderCharts() {
  renderBarChart()
  renderPieChart()
}

function renderBarChart() {
  if (barChart) barChart.dispose()
  if (!barChartRef.value) return
  barChart = echarts.init(barChartRef.value)

  const labels = matchingList.value.map((d: any) => d.projectName || '未知项目')
  const matchRates = matchingList.value.map((d: any) => Number(d.matchRate || 0))
  const arrivedRates = matchingList.value.map((d: any) => Number(d.arrivedRate || 0))

  barChart.setOption({
    tooltip: { trigger: 'axis' },
    legend: { data: ['配套率', '到账率'], bottom: 0 },
    grid: { left: 50, right: 20, top: 20, bottom: 40 },
    xAxis: { type: 'category', data: labels, axisLabel: { rotate: 30, fontSize: 11 } },
    yAxis: { type: 'value', name: '%', max: 100 },
    series: [
      { name: '配套率', type: 'bar', data: matchRates, itemStyle: { color: '#409EFF' }, barWidth: '30%' },
      { name: '到账率', type: 'bar', data: arrivedRates, itemStyle: { color: '#67C23A' }, barWidth: '30%' }
    ]
  })
}

function renderPieChart() {
  if (pieChart) pieChart.dispose()
  if (!pieChartRef.value) return
  pieChart = echarts.init(pieChartRef.value)

  let good = 0, normal = 0, poor = 0
  matchingList.value.forEach((d: any) => {
    const rate = Number(d.matchRate || 0)
    if (rate >= 90) good++
    else if (rate >= 80) normal++
    else poor++
  })

  pieChart.setOption({
    tooltip: { trigger: 'item', formatter: '{b}: {c}个 ({d}%)' },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      center: ['50%', '50%'],
      data: [
        { value: good, name: '优(≥90%)', itemStyle: { color: '#67C23A' } },
        { value: normal, name: '良(80-90%)', itemStyle: { color: '#E6A23C' } },
        { value: poor, name: '差(<80%)', itemStyle: { color: '#F56C6C' } }
      ],
      label: { formatter: '{b}\n{d}%' }
    }]
  })
}

function handleRowClick(row: any) {
  drawerData.value = row
  drawerTitle.value = `配套率分析 - ${row.projectName || row.planId}`
  drawerVisible.value = true
  detailStats.value[0].value = Number(row.matchRate || 0)
  detailStats.value[1].value = Number(row.arrivedRate || 0)
  detailStats.value[2].value = Number(row.paidRate || 0)

  loadTrend(row.planId)
  loadSource(row.planId)
}

async function loadTrend(planId: number) {
  if (trendChart) trendChart.dispose()
  if (!trendChartRef.value) return
  trendChart = echarts.init(trendChartRef.value)

  try {
    const res: any = await getMatchingTrend(planId)
    const data = res.data || []
    const times = data.map((d: any) => d.checkTime ? d.checkTime.substring(0, 16) : '')
    const matchRates = data.map((d: any) => Number(d.matchRate || 0))
    const arrivedRates = data.map((d: any) => Number(d.arrivedRate || 0))

    trendChart.setOption({
      tooltip: { trigger: 'axis' },
      legend: { data: ['配套率', '到账率'], bottom: 0 },
      grid: { left: 50, right: 20, top: 20, bottom: 40 },
      xAxis: { type: 'category', data: times, axisLabel: { rotate: 45, fontSize: 11 } },
      yAxis: { type: 'value', name: '%', max: 100 },
      series: [
        { name: '配套率', type: 'line', data: matchRates, smooth: true, lineStyle: { color: '#409EFF' }, itemStyle: { color: '#409EFF' } },
        { name: '到账率', type: 'line', data: arrivedRates, smooth: true, lineStyle: { color: '#67C23A' }, itemStyle: { color: '#67C23A' } }
      ]
    })
  } catch (e) { console.error(e) }
}

async function loadSource(planId: number) {
  sourceLoading.value = true
  try {
    const res: any = await getSourceMatching(planId)
    sourceList.value = res.data || []
  } catch (e) { sourceList.value = [] }
  finally { sourceLoading.value = false }
}

function handleQuery() { getList() }
function resetQuery() { proxy?.resetForm?.('queryRef'); getList() }

function handleResize() { barChart?.resize(); pieChart?.resize(); trendChart?.resize() }

onMounted(() => {
  const route = useRoute()
  if (route.query.projectName) {
    queryParams.projectName = route.query.projectName as string
  }
  getList()
  window.addEventListener('resize', handleResize)
})
onUnmounted(() => { barChart?.dispose(); pieChart?.dispose(); trendChart?.dispose(); window.removeEventListener('resize', handleResize) })
</script>

<style scoped>
.stat-card { border-left: 4px solid; margin-bottom: 8px; }
.stat-card-sm { border-left: 3px solid; margin-bottom: 8px; }
.stat-content { display: flex; align-items: center; }
.stat-icon { width: 50px; height: 50px; border-radius: 10px; display: flex; align-items: center; justify-content: center; font-size: 24px; margin-right: 16px; }
.stat-info { flex: 1; }
.stat-title { font-size: 14px; color: #909399; margin-bottom: 4px; }
.stat-value { font-size: 22px; font-weight: bold; color: #303133; }
.stat-unit { font-size: 13px; font-weight: normal; color: #909399; margin-left: 4px; }
.chart-container { width: 100%; height: 320px; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
.mb8 { margin-bottom: 8px; }
</style>
