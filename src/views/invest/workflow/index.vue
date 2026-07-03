<template>
  <div class="app-container">
    <el-card>
      <el-tabs v-model="activeTab">
        <el-tab-pane label="流程管理" name="process">
          <div class="filter-container">
            <el-button type="primary" icon="el-icon-refresh" @click="deployAllProcesses">
              部署所有流程
            </el-button>
            <el-button type="success" icon="el-icon-refresh" @click="loadProcessDefinitions">
              刷新
            </el-button>
          </div>

          <el-table v-loading="loading" :data="processDefinitions" border>
            <el-table-column label="流程Key" prop="processDefinitionKey" width="180" />
            <el-table-column label="流程名称" prop="processDefinitionName" min-width="200" />
            <el-table-column label="版本" prop="version" width="100" />
            <el-table-column label="资源名称" prop="resourceName" min-width="200" />
            <el-table-column label="部署ID" prop="deploymentId" width="200" />
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="scope">
                <el-button
                  size="small"
                  type="danger"
                  icon="el-icon-delete"
                  @click="handleDeleteDeployment(scope.row.deploymentId)"
                >删除</el-button>
              </template>
            </el-table-column>
          </el-table>

          <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
                      v-model:limit="queryParams.pageSize" @pagination="loadProcessDefinitions" />
        </el-tab-pane>

        <el-tab-pane label="部署记录" name="deployment">
          <div class="filter-container">
            <el-button type="success" icon="el-icon-refresh" @click="loadDeployments">
              刷新
            </el-button>
          </div>

          <el-table v-loading="loading" :data="deployments" border>
            <el-table-column label="部署ID" prop="deploymentId" width="200" />
            <el-table-column label="部署名称" prop="deploymentName" min-width="200" />
            <el-table-column label="部署时间" prop="deploymentTime" width="180" />
            <el-table-column label="操作" width="150" fixed="right">
              <template #default="scope">
                <el-button
                  size="small"
                  type="danger"
                  icon="el-icon-delete"
                  @click="handleDeleteDeployment(scope.row.deploymentId)"
                >删除</el-button>
              </template>
            </el-table-column>
          </el-table>

          <pagination v-show="total > 0" :total="total" v-model:page="queryParams.pageNum"
                      v-model:limit="queryParams.pageSize" @pagination="loadDeployments" />
        </el-tab-pane>
      </el-tabs>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import {
  listProcessDefinitions,
  listDeployments,
  deployAllProcesses,
  deleteDeployment,
} from '@/api/workflow/process';

const activeTab = ref('process');
const loading = ref(false);
const total = ref(0);
const processDefinitions = ref<any[]>([]);
const deployments = ref<any[]>([]);

const queryParams = reactive<any>({
  pageNum: 1,
  pageSize: 10,
});

function loadProcessDefinitions() {
  loading.value = true;
  listProcessDefinitions().then((res: any) => {
    processDefinitions.value = res.rows || [];
    total.value = res.total || processDefinitions.value.length;
    loading.value = false;
  }).catch(() => {
    loading.value = false;
  });
}

function loadDeployments() {
  loading.value = true;
  listDeployments().then((res: any) => {
    deployments.value = res.rows || [];
    total.value = res.total || deployments.value.length;
    loading.value = false;
  }).catch(() => {
    loading.value = false;
  });
}

function deployAllProcesses() {
  ElMessageBox.confirm('确定要部署所有流程吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    deployAllProcesses().then((res: any) => {
      ElMessage.success('流程部署成功');
      loadProcessDefinitions();
    }).catch(() => {
      ElMessage.error('流程部署失败');
    });
  });
}

function handleDeleteDeployment(deploymentId: string) {
  ElMessageBox.confirm('确定要删除该部署吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    deleteDeployment(deploymentId).then(() => {
      ElMessage.success('删除成功');
      loadProcessDefinitions();
      loadDeployments();
    }).catch(() => {
      ElMessage.error('删除失败');
    });
  });
}

onMounted(() => {
  loadProcessDefinitions();
});
</script>

<style scoped>
.filter-container {
  padding-bottom: 10px;
}
</style>
