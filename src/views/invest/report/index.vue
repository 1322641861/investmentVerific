<template>
  <div class="app-container">
    <el-tabs v-model="activeTab" type="border-card">
      <el-tab-pane label="综合看板" name="dashboard"><DashboardTab /></el-tab-pane>
      <el-tab-pane label="方案汇总" name="scheme"><SchemeReportTab /></el-tab-pane>
      <el-tab-pane label="项目分析" name="project"><ProjectReportTab /></el-tab-pane>
      <el-tab-pane label="资金分析" name="fund"><FundReportTab /></el-tab-pane>
      <el-tab-pane label="效益分析" name="benefit"><BenefitReportTab /></el-tab-pane>
      <el-tab-pane label="进度分析" name="progress"><ProgressReportTab /></el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import DashboardTab from './DashboardTab.vue'
import SchemeReportTab from './SchemeReportTab.vue'
import ProjectReportTab from './ProjectReportTab.vue'
import FundReportTab from './FundReportTab.vue'
import BenefitReportTab from './BenefitReportTab.vue'
import ProgressReportTab from './ProgressReportTab.vue'

const activeTab = ref('dashboard')
</script>
