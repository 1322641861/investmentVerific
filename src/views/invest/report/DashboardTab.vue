<template>
  <div class="dashboard-tab">
    <el-row :gutter="20" class="stat-cards">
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

    <el-row :gutter="20" class="charts-row">
      <el-col :span="12">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <span>项目状态分布</span>
          </template>
          <div ref="pieChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <span>资金来源</span>
          </template>
          <div ref="fundChartRef" class="chart-container"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="charts-row">
      <el-col :span="24">
        <el-card shadow="hover" class="chart-card">
          <template #header>
            <span>近期项目</span>
          </template>
          <el-table :data="recentProjects" style="width: 100%">
            <el-table-column prop="project_code" label="项目编号" width="180"></el-table-column>
            <el-table-column prop="project_name" label="项目名称" min-width="200"></el-table-column>
            <el-table-column prop="invest_amount" label="投资金额" width="150">
              <template #default="{ row }">{{ formatNumber(row.invest_amount) }} 万元</template>
            </el-table-column>
            <el-table-column prop="execution_status" label="状态" width="120">
              <template #default="{ row }">
                <el-tag v-if="row.execution_status === '0'" type="info">未启动</el-tag>
                <el-tag v-else-if="row.execution_status === '1'" type="primary">进行中</el-tag>
                <el-tag v-else-if="row.execution_status === '2'" type="success">已完成</el-tag>
                <el-tag v-else-if="row.execution_status === '3'" type="danger">已延期</el-tag>
                <el-tag v-else type="warning">已冻结</el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="create_time" label="创建时间" width="180"></el-table-column>
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted } from 'vue'
import { getDashboardData } from '@/api/invest/report/dashboard'
import * as echarts from 'echarts'

const pieChartRef = ref<HTMLElement | null>(null)
const fundChartRef = ref<HTMLElement | null>(null)
let pieChart: echarts.ECharts | null = null
let fundChart: echarts.ECharts | null = null

const statCards = ref<any[]>([
  { key: 'totalProject', title: '项目总数', icon: 'fa fa-project-diagram', color: '#409EFF', value: 0, unit: '个' },
  { key: 'totalInvest', title: '投资总额', icon: 'fa fa-money', color: '#67C23A', value: 0, unit: '万元' },
  { key: 'inProgress', title: '进行中项目', icon: 'fa fa-spinner', color: '#E6A23C', value: 0, unit: '个' },
  { key: 'avgRoi', title: '平均ROI', icon: 'fa fa-chart-line', color: '#F56C6C', value: 0, unit: '%' }
])

const recentProjects = ref<any[]>([])

const formatNumber = (val: any) => {
  if (val == null) return '0'
  return Number(val).toLocaleString()
}

const loadData = async () => {
  try {
    const res: any = await getDashboardData()
    if (res.data) {
      const data = res.data
      if (data.totalProject) {
        statCards.value[0].value = data.totalProject.value
      }
      if (data.totalInvest) {
        statCards.value[1].value = data.totalInvest.value
      }
      if (data.inProgress) {
        statCards.value[2].value = data.inProgress.value
      }
      if (data.avgRoi) {
        statCards.value[3].value = data.avgRoi.value
      }
      recentProjects.value = data.recentProjects || []
      renderPieChart(data.projectStatusChart || [])
      renderFundChart(data.fundSourceChart || [])
    }
  } catch (e) {
    console.error(e)
  }
}

const renderPieChart = (data: any[]) => {
  if (!pieChartRef.value) return
  if (!pieChart) {
    pieChart = echarts.init(pieChartRef.value)
  }
  const option = {
    tooltip: { trigger: 'item' },
    legend: { orient: 'vertical', left: 'left' },
    series: [
      {
        name: '项目状态',
        type: 'pie',
        radius: ['40%', '70%'],
        avoidLabelOverlap: false,
        itemStyle: { borderRadius: 10, borderColor: '#fff', borderWidth: 2 },
        label: { show: true, formatter: '{b}: {c}' },
        emphasis: { label: { show: true, fontSize: '16', fontWeight: 'bold' } },
        data: data.map(d => ({ value: d.value, name: d.name, itemStyle: { color: d.color } }))
      }
    ]
  }
  pieChart.setOption(option)
}

const renderFundChart = (data: any[]) => {
  if (!fundChartRef.value) return
  if (!fundChart) {
    fundChart = echarts.init(fundChartRef.value)
  }
  const option = {
    tooltip: { trigger: 'item' },
    legend: { orient: 'vertical', left: 'left' },
    series: [
      {
        name: '资金来源',
        type: 'pie',
        radius: '60%',
        data: data.map(d => ({ value: d.value, name: d.name, itemStyle: { color: d.color } })),
        emphasis: { itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0, 0, 0, 0.5)' } }
      }
    ]
  }
  fundChart.setOption(option)
}

const handleResize = () => {
  pieChart?.resize()
  fundChart?.resize()
}

onMounted(() => {
  loadData()
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  pieChart?.dispose()
  fundChart?.dispose()
  window.removeEventListener('resize', handleResize)
})
</script>

<style scoped>
.dashboard-tab {
  padding: 10px;
}

.stat-cards {
  margin-bottom: 20px;
}

.stat-card {
  border-left: 4px solid;
}

.stat-content {
  display: flex;
  align-items: center;
}

.stat-icon {
  width: 60px;
  height: 60px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-right: 20px;
  font-size: 24px;
}

.stat-info {
  flex: 1;
}

.stat-title {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.stat-value {
  font-size: 28px;
  font-weight: bold;
  color: #303133;
}

.stat-unit {
  font-size: 14px;
  color: #909399;
  margin-left: 5px;
}

.charts-row {
  margin-bottom: 20px;
}

.chart-card {
  height: 400px;
}

.chart-container {
  width: 100%;
  height: 320px;
}
</style>
