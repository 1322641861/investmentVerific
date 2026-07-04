<template>
  <div class="wrapper">
    <el-card class="box-card">
      <div class="filter-container">
        <el-form :inline="true" :model="queryParams" class="demo-form-inline">
          <el-form-item label="项目名称">
            <el-input v-model="queryParams.projectName" placeholder="请输入项目名称" clearable @keyup.enter="handleQuery" />
          </el-form-item>
          <el-form-item label="风险等级">
            <el-select v-model="queryParams.riskLevel" placeholder="请选择风险等级" clearable>
              <el-option label="A低风险" value="A" />
              <el-option label="B中风险" value="B" />
              <el-option label="C高风险" value="C" />
              <el-option label="D极高风险" value="D" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleQuery">查询</el-button>
            <el-button @click="resetQuery">重置</el-button>
          </el-form-item>
        </el-form>
        <el-row style="margin-bottom: 10px">
          <el-button type="primary" icon="el-icon-plus" @click="handleAdd">新增评估</el-button>
        </el-row>
      </div>

      <el-table v-loading="loading" :data="riskList" border>
        <el-table-column label="项目名称" prop="projectName" min-width="180" />
        <el-table-column label="评估标题" prop="assessmentTitle" min-width="180" />
        <el-table-column label="总分" prop="totalScore" width="80" />
        <el-table-column label="风险等级" prop="riskLevel" width="100">
          <template #default="{ row }">
            <el-tag :type="getRiskLevelType(row.riskLevel)">{{ row.riskLevel }} {{ getRiskLevelText(row.riskLevel) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="状态" prop="assessmentStatus" width="90">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.assessmentStatus)">{{ getStatusText(row.assessmentStatus) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="评估人" prop="assessorName" width="100" />
        <el-table-column label="评估时间" prop="assessmentTime" width="160" />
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
        <el-form-item label="评估标题" prop="assessmentTitle">
          <el-input v-model="form.assessmentTitle" placeholder="请输入评估标题" />
        </el-form-item>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="市场风险得分(0-100)">
              <el-input-number v-model="form.marketRiskScore" :min="0" :max="100" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="财务风险得分(0-100)">
              <el-input-number v-model="form.financeRiskScore" :min="0" :max="100" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="技术风险得分(0-100)">
              <el-input-number v-model="form.techRiskScore" :min="0" :max="100" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="管理风险得分(0-100)">
              <el-input-number v-model="form.managementRiskScore" :min="0" :max="100" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="政策风险得分(0-100)">
              <el-input-number v-model="form.policyRiskScore" :min="0" :max="100" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="评估人" prop="assessorName">
              <el-input v-model="form.assessorName" placeholder="请输入评估人姓名" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="评估结论">
          <el-input v-model="form.conclusion" type="textarea" rows="4" placeholder="请输入评估结论" />
        </el-form-item>
        <el-form-item label="评估时间" prop="assessmentTime">
          <el-date-picker
            v-model="form.assessmentTime"
            type="date"
            placeholder="选择评估时间"
            value-format="YYYY-MM-DD"
            style="width: 100%"
          />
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
    <el-dialog title="风险评估报告" v-model="viewOpen" width="800px" append-to-body>
      <descriptions :column="2" border v-if="viewForm">
        <descriptions-item label="项目名称">{{ viewForm.projectName }}</descriptions-item>
        <descriptions-item label="评估标题">{{ viewForm.assessmentTitle }}</descriptions-item>
        <descriptions-item label="市场风险得分">{{ viewForm.marketRiskScore }}</descriptions-item>
        <descriptions-item label="财务风险得分">{{ viewForm.financeRiskScore }}</descriptions-item>
        <descriptions-item label="技术风险得分">{{ viewForm.techRiskScore }}</descriptions-item>
        <descriptions-item label="管理风险得分">{{ viewForm.managementRiskScore }}</descriptions-item>
        <descriptions-item label="政策风险得分">{{ viewForm.policyRiskScore }}</descriptions-item>
        <descriptions-item label="总分">{{ viewForm.totalScore }}</descriptions-item>
        <descriptions-item label="风险等级">
          <el-tag :type="getRiskLevelType(viewForm.riskLevel)">{{ viewForm.riskLevel }} {{ getRiskLevelText(viewForm.riskLevel) }}</el-tag>
        </descriptions-item>
        <descriptions-item label="评估人">{{ viewForm.assessorName }}</descriptions-item>
        <descriptions-item label="评估结论" :span="2">{{ viewForm.conclusion }}</descriptions-item>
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
import { ref, reactive, onMounted, getCurrentInstance } from 'vue'
import { listRisk, getRisk, addRisk, updateRisk, delRisk } from '@/api/invest/risk'
import { ElMessage, ElMessageBox } from 'element-plus'

const { proxy } = getCurrentInstance() as any

const loading = ref(true)
const open = ref(false)
const viewOpen = ref(false)
const submitLoading = ref(false)
const riskList = ref<any[]>([])
const total = ref(0)
const title = ref('')
const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  projectName: undefined,
  riskLevel: undefined,
  assessmentStatus: undefined
})

const rules = {
  projectName: [{ required: true, message: '项目名称不能为空', trigger: 'blur' }],
  assessmentTitle: [{ required: true, message: '评估标题不能为空', trigger: 'blur' }],
  assessorName: [{ required: true, message: '评估人不能为空', trigger: 'blur' }],
  assessmentTime: [{ required: true, message: '请选择评估时间', trigger: 'change' }]
}

const form = reactive({
  riskId: undefined,
  projectId: undefined,
  projectName: '',
  assessmentTitle: '',
  marketRiskScore: 0,
  financeRiskScore: 0,
  techRiskScore: 0,
  managementRiskScore: 0,
  policyRiskScore: 0,
  totalScore: 0,
  riskLevel: '',
  conclusion: '',
  attachments: '',
  assessmentStatus: '0',
  assessorId: undefined,
  assessorName: '',
  assessmentTime: undefined
})

const viewForm = ref<any>(null)

const getList = () => {
  loading.value = true
  listRisk(queryParams).then((res: any) => {
    riskList.value = res.rows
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
  queryParams.riskLevel = undefined
  queryParams.assessmentStatus = undefined
  handleQuery()
}

const handleAdd = () => {
  resetForm()
  title.value = '新增风险评估'
  open.value = true
}

const handleEdit = (row: any) => {
  getRisk(row.riskId).then((res: any) => {
    resetForm()
    Object.assign(form, res.data)
    title.value = '编辑风险评估'
    open.value = true
  })
}

const handleView = (row: any) => {
  getRisk(row.riskId).then((res: any) => {
    viewForm.value = res.data
    viewOpen.value = true
  })
}

const handleDelete = (row: any) => {
  ElMessageBox.confirm('是否确认删除该风险评估?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    delRisk([row.riskId]).then(() => {
      ElMessage.success('删除成功')
      getList()
    })
  })
}

const resetForm = () => {
  form.riskId = undefined
  form.projectId = undefined
  form.projectName = ''
  form.assessmentTitle = ''
  form.marketRiskScore = 0
  form.financeRiskScore = 0
  form.techRiskScore = 0
  form.managementRiskScore = 0
  form.policyRiskScore = 0
  form.totalScore = 0
  form.riskLevel = ''
  form.conclusion = ''
  form.assessmentStatus = '0'
  form.assessorName = ''
  form.assessmentTime = undefined
}

const submitForm = () => {
  proxy.$refs.formRef.validate((valid: boolean) => {
    if (!valid) return
    submitLoading.value = true
    if (form.riskId) {
      updateRisk(form).then(() => {
        ElMessage.success('修改成功')
        open.value = false
        getList()
        submitLoading.value = false
      })
    } else {
      addRisk(form).then(() => {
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

const getRiskLevelType = (level: string) => {
  const types: Record<string, string> = {
    'A': 'success',
    'B': 'warning',
    'C': 'danger',
    'D': 'danger'
  }
  return types[level] || 'info'
}

const getRiskLevelText = (level: string) => {
  const types: Record<string, string> = {
    'A': '低风险',
    'B': '中风险',
    'C': '高风险',
    'D': '极高风险'
  }
  return types[level] || ''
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
