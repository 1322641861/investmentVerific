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
              <el-option label="绿色正常" value="绿色正常" />
              <el-option label="黄色预警" value="黄色预警" />
              <el-option label="红色风险" value="红色风险" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleQuery">查询</el-button>
            <el-button @click="resetQuery">重置</el-button>
          </el-form-item>
        </el-form>
        <el-row style="margin-bottom: 10px">
          <el-button type="primary" icon="el-icon-plus" @click="handleAdd">新增跟踪</el-button>
        </el-row>
      </div>

      <el-table v-loading="loading" :data="trackingList" border>
        <el-table-column label="项目名称" prop="projectName" min-width="180" />
        <el-table-column label="跟踪周期" prop="trackingPeriod" width="100" />
        <el-table-column label="年份" prop="trackingYear" width="80" />
        <el-table-column label="营业收入" prop="revenue" width="100" />
        <el-table-column label="净利润" prop="netProfit" width="100" />
        <el-table-column label="资产负债率(%)" prop="debtRatio" width="120" />
        <el-table-column label="风险等级" prop="riskLevel" width="100">
          <template #default="{ row }">
            <el-tag :type="getRiskType(row.riskLevel)">{{ row.riskLevel }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="跟踪状态" prop="trackingStatus" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.trackingStatus)">{{ getStatusText(row.trackingStatus) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="跟踪人" prop="trackerName" width="100" />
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
        <el-row>
          <el-col :span="12">
            <el-form-item label="跟踪周期" prop="trackingPeriod">
              <el-select v-model="form.trackingPeriod" placeholder="请选择跟踪周期">
                <el-option label="Q1第一季度" value="Q1" />
                <el-option label="Q2第二季度" value="Q2" />
                <el-option label="Q3第三季度" value="Q3" />
                <el-option label="Q4第四季度" value="Q4" />
                <el-option label="年度" value="年度" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="跟踪年份" prop="trackingYear">
              <el-date-picker
                v-model="form.trackingYear"
                type="year"
                placeholder="选择年份"
                value-format="YYYY"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="8">
            <el-form-item label="营业收入">
              <el-input-number v-model="form.revenue" :precision="2" :min="0" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="净利润">
              <el-input-number v-model="form.netProfit" :precision="2" :min="0" />
            </el-form-item>
          </el-col>
          <el-col :span="8">
            <el-form-item label="净资产">
              <el-input-number v-model="form.netAsset" :precision="2" :min="0" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="资产负债率(%)">
              <el-input-number v-model="form.debtRatio" :precision="2" :min="0" :max="100" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="增长率(%)">
              <el-input-number v-model="form.growthRate" :precision="2" :min="0" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item label="风险异常说明">
          <el-input v-model="form.riskNote" type="textarea" rows="3" placeholder="请输入风险异常说明" />
        </el-form-item>
        <el-form-item label="跟踪报告">
          <el-input v-model="form.reportContent" type="textarea" rows="4" placeholder="请输入跟踪报告内容" />
        </el-form-item>
        <el-form-item label="跟踪人" prop="trackerName">
          <el-input v-model="form.trackerName" placeholder="请输入跟踪人姓名" />
        </el-form-item>
        <el-form-item label="跟踪日期" prop="trackingDate">
          <el-date-picker
            v-model="form.trackingDate"
            type="date"
            placeholder="选择跟踪日期"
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
    <el-dialog title="投后跟踪详情" v-model="viewOpen" width="800px" append-to-body>
      <descriptions :column="2" border v-if="viewForm">
        <descriptions-item label="项目名称">{{ viewForm.projectName }}</descriptions-item>
        <descriptions-item label="跟踪周期">{{ viewForm.trackingPeriod }} {{ viewForm.trackingYear }}</descriptions-item>
        <descriptions-item label="营业收入">{{ viewForm.revenue }}</descriptions-item>
        <descriptions-item label="净利润">{{ viewForm.netProfit }}</descriptions-item>
        <descriptions-item label="净资产">{{ viewForm.netAsset }}</descriptions-item>
        <descriptions-item label="资产负债率(%)">{{ viewForm.debtRatio }}</descriptions-item>
        <descriptions-item label="增长率(%)">{{ viewForm.growthRate }}</descriptions-item>
        <descriptions-item label="风险等级">
          <el-tag :type="getRiskType(viewForm.riskLevel)">{{ viewForm.riskLevel }}</el-tag>
        </descriptions-item>
        <descriptions-item label="风险异常说明" :span="2">{{ viewForm.riskNote }}</descriptions-item>
        <descriptions-item label="跟踪报告" :span="2">{{ viewForm.reportContent }}</descriptions-item>
        <descriptions-item label="跟踪人">{{ viewForm.trackerName }}</descriptions-item>
        <descriptions-item label="跟踪日期">{{ viewForm.trackingDate }}</descriptions-item>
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
import { listPostInvest, getPostInvest, addPostInvest, updatePostInvest, delPostInvest } from '@/api/invest/postInvest'
import { ElMessage, ElMessageBox } from 'element-plus'

const loading = ref(true)
const open = ref(false)
const viewOpen = ref(false)
const submitLoading = ref(false)
const trackingList = ref<any[]>([])
const total = ref(0)
const title = ref('')
const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  projectName: undefined,
  riskLevel: undefined,
  trackingStatus: undefined
})

const rules = {
  projectName: [{ required: true, message: '项目名称不能为空', trigger: 'blur' }],
  trackingPeriod: [{ required: true, message: '请选择跟踪周期', trigger: 'change' }],
  trackingYear: [{ required: true, message: '请选择跟踪年份', trigger: 'change' }],
  trackerName: [{ required: true, message: '跟踪人不能为空', trigger: 'blur' }],
  trackingDate: [{ required: true, message: '请选择跟踪日期', trigger: 'change' }]
}

const form = ref<any>({
  trackingId: undefined,
  projectId: undefined,
  projectName: '',
  trackingPeriod: '',
  trackingYear: undefined,
  revenue: 0,
  netProfit: 0,
  netAsset: 0,
  debtRatio: 0,
  growthRate: 0,
  riskLevel: '',
  riskNote: '',
  reportContent: '',
  attachments: '',
  trackingStatus: '0',
  trackerId: undefined,
  trackerName: '',
  trackingDate: undefined
})

const viewForm = ref<any>(null)
const formRef = ref<any>(null)

const getList = () => {
  loading.value = true
  listPostInvest(queryParams).then((res: any) => {
    trackingList.value = res.rows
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
  queryParams.trackingStatus = undefined
  handleQuery()
}

const handleAdd = () => {
  resetForm()
  title.value = '新增投后跟踪'
  open.value = true
}

const handleEdit = (row: any) => {
  getPostInvest(row.trackingId).then((res: any) => {
    resetForm()
    Object.assign(form.value, res.data)
    title.value = '编辑投后跟踪'
    open.value = true
  })
}

const handleView = (row: any) => {
  getPostInvest(row.trackingId).then((res: any) => {
    viewForm.value = res.data
    viewOpen.value = true
  })
}

const handleDelete = (row: any) => {
  ElMessageBox.confirm('是否确认删除该跟踪记录?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    delPostInvest([row.trackingId]).then(() => {
      ElMessage.success('删除成功')
      getList()
    })
  })
}

const resetForm = () => {
  form.value.trackingId = undefined
  form.value.projectId = undefined
  form.value.projectName = ''
  form.value.trackingPeriod = ''
  form.value.trackingYear = undefined
  form.value.revenue = 0
  form.value.netProfit = 0
  form.value.netAsset = 0
  form.value.debtRatio = 0
  form.value.growthRate = 0
  form.value.riskLevel = ''
  form.value.riskNote = ''
  form.value.reportContent = ''
  form.value.trackingStatus = '0'
  form.value.trackerName = ''
  form.value.trackingDate = undefined
}

const submitForm = () => {
  formRef.value?.validate((valid: boolean) => {
    if (!valid) return
    submitLoading.value = true
    if (form.value.trackingId) {
      updatePostInvest(form.value).then(() => {
        ElMessage.success('修改成功')
        open.value = false
        getList()
        submitLoading.value = false
      })
    } else {
      addPostInvest(form.value).then(() => {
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
    '2': 'success'
  }
  return types[status] || 'info'
}

const getStatusText = (status: string) => {
  const types: Record<string, string> = {
    '0': '待提交',
    '1': '已提交',
    '2': '已审核'
  }
  return types[status] || ''
}

const getRiskType = (risk: string) => {
  const types: Record<string, string> = {
    '绿色正常': 'success',
    '黄色预警': 'warning',
    '红色风险': 'danger'
  }
  return types[risk] || 'info'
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
