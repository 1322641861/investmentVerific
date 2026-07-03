<template>
  <div class="app-container">
    <el-tabs v-model="activeTab" type="border-card">
      <el-tab-pane label="指标管理" name="indicator">
        <IndicatorTab />
      </el-tab-pane>
      <el-tab-pane label="效益测算" name="calculation">
        <CalculationTab />
      </el-tab-pane>
      <el-tab-pane label="投后评估" name="evaluation">
        <EvaluationTab />
      </el-tab-pane>
      <el-tab-pane label="效益汇总" name="summary">
        <SummaryTab />
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import IndicatorTab from './IndicatorTab.vue'
import CalculationTab from './CalculationTab.vue'
import EvaluationTab from './EvaluationTab.vue'
import SummaryTab from './SummaryTab.vue'

const activeTab = ref('indicator')
</script>
