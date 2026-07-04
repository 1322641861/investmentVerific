<template>
  <div class="wrapper">
    <el-card class="box-card">
      <div class="filter-container">
        <el-form :inline="true" :model="queryParams" class="demo-form-inline">
          <el-form-item label="项目名称">
            <el-input v-model="queryParams.projectName" placeholder="请输入项目名称" clearable @keyup.enter="handleQuery" />
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="queryParams.ddStatus" placeholder="请选择状态" clearable>
              <el-option label="草稿" value="0" />
              <el-option label="审批中" value="1" />
              <el-option label="已完成" value="2" />
              <el-option label="已驳回" value="3" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleQuery">查询</el-button>
            <el-button @click="resetQuery">重置</el-button>
          </el-form-item>
        </el-form>
        <el-row style="margin-bottom: 10px">
          <el-button type="primary" icon="el-icon-plus" @click="handleAdd">新增尽调</el-button>
        </el-row>
      </div>

      <el-table v-loading="loading" :data="ddList" border>
        <el-table-column label="项目名称" prop="projectName" min-width="200" />
        <el-table-column label="报告标题" prop="reportTitle" min-width="200" />
        <el-table-column label="总体结论" prop="overallConclusion" width="120">
          <template #default="{ row }">
            <el-tag v-if="row.overallConclusion === '1'" type="success">推荐投资</el-tag>
            <el-tag v-else-if="row.overallConclusion === '2'" type="warning">谨慎投资</el-tag>
            <el-tag v-else type="danger">不推荐投资</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" prop="ddStatus" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.ddStatus)">{{ getStatusText(row.ddStatus) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="尽调负责人" prop="leaderName" width="100" />
        <el-table-column label="创建时间" prop="createTime" width="180" />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="scope">
            <el-button link type="primary" size="small" @click="handleView(scope.row)">查看</el-button>
            <el-button link type="primary" size="small" @click="handleEdit(scope.row)">编辑</el-button>
            <el-button link type="danger" size="small" @click="handleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <pagination
        v-show="total > 0"
        :total="total"
        v-bind:page.sync="queryParams.pageNum"
        v-bind:page-size.sync="queryParams.pageSize"
        @pagination="getList"
      />
    </el-card>

    <!-- 添加或修改对话框 -->
    <el-dialog :title="title" v-model="open" width="800px" append-to-body>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="120px">
        <el-form-item label="关联项目" prop="projectName">
          <el-input v-model="form.projectName" placeholder="请输入项目名称" />
        </el-form-item>
        <el-form-item label="报告标题" prop="reportTitle">
          <el-input v-model="form.reportTitle" placeholder="请输入报告标题" />
        </el-form-item>
        <el-row>
          <el-col :span="12">
            <el-form-item label="财务尽调结论">
              <el-input v-model="form.financeConclusion" type="textarea" rows="3" placeholder="请输入财务尽调结论" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="法务尽调结论">
              <el-input v-model="form.legalConclusion" type="textarea" rows="3" placeholder="请输入法务尽调结论" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="市场尽调结论">
              <el-input v-model="form.marketConclusion" type="textarea" rows="3" placeholder="请输入市场尽调结论" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="总体结论" prop="overallConclusion">
              <el-select v-model="form.overallConclusion" placeholder="请选择总体结论" style="width: 100%">
                <el-option label="推荐投资" value="1" />
                <el-option label="谨慎投资" value="2" />
                <el-option label="不推荐投资" value="3" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="尽调负责人" prop="leaderName">
          <el-input v-model="form.leaderName" placeholder="请输入尽调负责人" />
        </el-form-item>
        <el-form-item label="开始时间">
          <el-date-picker
            v-model="form.startTime"
            type="date"
            placeholder="选择开始时间"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="form.remark" type="textarea" placeholder="请输入备注" />
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="open = false">取消</el-button>
          <el-button type="primary" :loading="submitLoading" @click="submitForm">确定</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 详情对话框 -->
    <el-dialog title="尽职调查报告" v-model="viewOpen" width="800px" append-to-body>
      <descriptions :column="1" border v-if="viewForm">
        <descriptions-item label="项目名称">{{ viewForm.projectName }}</descriptions-item>
        <descriptions-item label="报告标题">{{ viewForm.reportTitle }}</descriptions-item>
        <descriptions-item label="财务尽调结论">{{ viewForm.financeConclusion }}</descriptions-item>
        <descriptions-item label="法务尽调结论">{{ viewForm.legalConclusion }}</descriptions-item>
        <descriptions-item label="市场尽调结论">{{ viewForm.marketConclusion }}</descriptions-item>
        <descriptions-item label="总体结论">
          <el-tag v-if="viewForm.overallConclusion === '1'" type="success">推荐投资</el-tag>
          <el-tag v-else-if="viewForm.overallConclusion === '2'" type="warning">谨慎投资</el-tag>
          <el-tag v-else type="danger">不推荐投资</el-tag>
        </descriptions-item>
        <descriptions-item label="尽调负责人">{{ viewForm.leaderName }}</descriptions-item>
        <descriptions-item label="状态">{{ getStatusText(viewForm.ddStatus) }}</descriptions-item>
      </descriptions>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="viewOpen = false">关闭</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { listDueDiligence, getDueDiligence, addDueDiligence, updateDueDiligence, delDueDiligence } from '@/api/invest/duediligence'
import { ElMessage, ElMessageBox } from 'element-plus'

const loading = ref(true)
const open = ref(false)
const viewOpen = ref(false)
const submitLoading = ref(false)
const ddList = ref<any[]>([])
const total = ref(0)
const title = ref('')
const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  projectName: undefined,
  ddStatus: undefined
})

const rules = {
  projectName: [{ required: true, message: '项目名称不能为空', trigger: 'blur' }],
  reportTitle: [{ required: true, message: '报告标题不能为空', trigger: 'blur' }],
  overallConclusion: [{ required: true, message: '请选择总体结论', trigger: 'change' }],
  leaderName: [{ required: true, message: '尽调负责人不能为空', trigger: 'blur' }]
}

const form = reactive({
  dueDiligenceId: undefined,
  projectId: undefined,
  projectName: '',
  reportTitle: '',
  dueDiligenceContent: '',
  financeConclusion: '',
  legalConclusion: '',
  marketConclusion: '',
  overallConclusion: '',
  attachments: '',
  ddStatus: '0',
  leaderName: '',
  startTime: undefined
})
const formRef = ref<any>(null)

const viewForm = ref<any>(null)

const getList = () => {
  loading.value = true
  listDueDiligence(queryParams).then((res: any) => {
    ddList.value = res.rows
    total.value = res.total
    loading.value = false
  })
}

const handleQuery = () => {
  queryParams.pageNum = 1
  getList()
}

const resetQuery = () => {
  queryParams.projectName = undefined
  queryParams.ddStatus = undefined
  handleQuery()
}

const handleAdd = () => {
  resetForm()
  title.value = '新增尽职调查'
  open.value = true
}

const handleEdit = (row: any) => {
  getDueDiligence(row.dueDiligenceId).then((res: any) => {
    resetForm()
    Object.assign(form, res.data)
    title.value = '编辑尽职调查'
    open.value = true
  })
}

const handleView = (row: any) => {
  getDueDiligence(row.dueDiligenceId).then((res: any) => {
    viewForm.value = res.data
    viewOpen.value = true
  })
}

const handleDelete = (row: any) => {
  ElMessageBox.confirm('是否确认删除该尽职调查报告?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    delDueDiligence([row.dueDiligenceId]).then(() => {
      ElMessage.success('删除成功')
      getList()
    })
  })
}

const resetForm = () => {
  form.dueDiligenceId = undefined
  form.projectId = undefined
  form.projectName = ''
  form.reportTitle = ''
  form.financeConclusion = ''
  form.legalConclusion = ''
  form.marketConclusion = ''
  form.overallConclusion = ''
  form.attachments = ''
  form.ddStatus = '0'
  form.leaderName = ''
  form.startTime = undefined
}

const submitForm = () => {
  formRef.value?.validate((valid: boolean) => {
    if (!valid) return
    submitLoading.value = true
    if (form.dueDiligenceId) {
      updateDueDiligence(form).then(() => {
        ElMessage.success('修改成功')
        open.value = false
        getList()
        submitLoading.value = false
      })
    } else {
      addDueDiligence(form).then(() => {
        ElMessage.success('新增成功')
        open.value = false
        getList()
        submitLoading.value = false
      })
    }
  })
}

const getStatusType = (status: string) => {
  const types: Record<string, string> = {
    '0': 'info',
    '1': 'warning',
    '2': 'success',
    '3': 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status: string) => {
  const types: Record<string, string> = {
    '0': '草稿',
    '1': '审批中',
    '2': '已完成',
    '3': '已驳回'
  }
  return types[status] || ''
}

onMounted(() => {
  getList()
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
  margin-bottom: 10px;
}
</style>
