<template>
  <div class="wrapper">
    <el-card class="box-card">
      <div class="filter-container">
        <el-form :inline="true" :model="queryParams" class="demo-form-inline">
          <el-form-item label="合同名称">
            <el-input v-model="queryParams.contractName" placeholder="请输入合同名称" clearable @keyup.enter="handleQuery" />
          </el-form-item>
          <el-form-item label="合同状态">
            <el-select v-model="queryParams.contractStatus" placeholder="请选择状态" clearable>
              <el-option label="起草" value="0" />
              <el-option label="审批中" value="1" />
              <el-option label="已生效" value="2" />
              <el-option label="已终止" value="3" />
              <el-option label="已解除" value="4" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleQuery">查询</el-button>
            <el-button @click="resetQuery">重置</el-button>
          </el-form-item>
        </el-form>
        <el-row style="margin-bottom: 10px">
          <el-button type="primary" icon="el-icon-plus" @click="handleAdd">新增合同</el-button>
        </el-row>
      </div>

      <el-table v-loading="loading" :data="contractList" border>
        <el-table-column label="合同编号" prop="contractNo" width="150" />
        <el-table-column label="合同名称" prop="contractName" min-width="200" />
        <el-table-column label="投资金额(万元)" prop="investAmount" width="120" />
        <el-table-column label="持股比例(%)" prop="shareRatio" width="100" />
        <el-table-column label="合同状态" prop="contractStatus" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.contractStatus)">{{ getStatusText(row.contractStatus) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="签订日期" prop="signDate" width="120" />
        <el-table-column label="到期日期" prop="expireDate" width="120" />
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
        <el-row>
          <el-col :span="12">
            <el-form-item label="关联项目">
              <el-input v-model="form.projectName" placeholder="请输入项目名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="合同编号" prop="contractNo">
              <el-input v-model="form.contractNo" placeholder="请输入合同编号" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="合同名称" prop="contractName">
              <el-input v-model="form.contractName" placeholder="请输入合同名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="合同类型" prop="contractType">
              <el-select v-model="form.contractType" placeholder="请选择合同类型" style="width: 100%">
                <el-option label="投资协议" value="1" />
                <el-option label="股东协议" value="2" />
                <el-option label="其他" value="3" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="投资金额(万元)" prop="investAmount">
              <el-input-number v-model="form.investAmount" :precision="2" :min="0.01" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="持股比例(%)">
              <el-input-number v-model="form.shareRatio" :precision="2" :min="0" :max="100" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="投资方">
              <el-input v-model="form.investor" placeholder="请输入投资方" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="融资方">
              <el-input v-model="form.funder" placeholder="请输入融资方" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="签订日期" prop="signDate">
              <el-date-picker
                v-model="form.signDate"
                type="date"
                placeholder="选择签订日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="生效日期">
              <el-date-picker
                v-model="form.effectiveDate"
                type="date"
                placeholder="选择生效日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="到期日期">
              <el-date-picker
                v-model="form.expireDate"
                type="date"
                placeholder="选择到期日期"
                value-format="YYYY-MM-DD"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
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
    <el-dialog title="合同详情" v-model="viewOpen" width="800px" append-to-body>
      <descriptions :column="2" border v-if="viewForm">
        <descriptions-item label="项目名称">{{ viewForm.projectName }}</descriptions-item>
        <descriptions-item label="合同编号">{{ viewForm.contractNo }}</descriptions-item>
        <descriptions-item label="合同名称">{{ viewForm.contractName }}</descriptions-item>
        <descriptions-item label="合同类型">{{ getContractTypeText(viewForm.contractType) }}</descriptions-item>
        <descriptions-item label="投资金额(万元)">{{ viewForm.investAmount }}</descriptions-item>
        <descriptions-item label="持股比例(%)">{{ viewForm.shareRatio }}</descriptions-item>
        <descriptions-item label="投资方">{{ viewForm.investor }}</descriptions-item>
        <descriptions-item label="融资方">{{ viewForm.funder }}</descriptions-item>
        <descriptions-item label="签订日期">{{ viewForm.signDate }}</descriptions-item>
        <descriptions-item label="生效日期">{{ viewForm.effectiveDate }}</descriptions-item>
        <descriptions-item label="到期日期">{{ viewForm.expireDate }}</descriptions-item>
        <descriptions-item label="合同状态">{{ getStatusText(viewForm.contractStatus) }}</descriptions-item>
        <descriptions-item label="备注" :span="2">{{ viewForm.remark }}</descriptions-item>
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
import { listContract, getContract, addContract, updateContract, delContract } from '@/api/invest/contract'
import { ElMessage, ElMessageBox } from 'element-plus'

const { proxy } = getCurrentInstance() as any

const loading = ref(true)
const open = ref(false)
const viewOpen = ref(false)
const submitLoading = ref(false)
const contractList = ref<any[]>([])
const total = ref(0)
const title = ref('')
const queryParams = reactive({
  pageNum: 1,
  pageSize: 10,
  contractName: undefined,
  contractStatus: undefined
})

const rules = {
  contractNo: [{ required: true, message: '合同编号不能为空', trigger: 'blur' }],
  contractName: [{ required: true, message: '合同名称不能为空', trigger: 'blur' }],
  contractType: [{ required: true, message: '请选择合同类型', trigger: 'change' }],
  investAmount: [{ required: true, message: '投资金额不能为空', trigger: 'blur' }],
  signDate: [{ required: true, message: '请选择签订日期', trigger: 'change' }]
}

const form = reactive({
  contractId: undefined,
  projectId: undefined,
  projectName: '',
  contractNo: '',
  contractName: '',
  contractType: '',
  investAmount: 0,
  shareRatio: 0,
  investor: '',
  funder: '',
  signDate: undefined,
  effectiveDate: undefined,
  expireDate: undefined,
  contractStatus: '0',
  filePath: '',
  remark: ''
})

const viewForm = ref<any>(null)

const getList = () => {
  loading.value = true
  listContract(queryParams).then((res: any) => {
    contractList.value = res.rows
    total.value = res.total
    loading.value = false
  })
}

const handleQuery = () => {
  queryParams.pageNum = 1
  getList()
}

const resetQuery = () => {
  queryParams.contractName = undefined
  queryParams.contractStatus = undefined
  handleQuery()
}

const handleAdd = () => {
  resetForm()
  title.value = '新增合同'
  open.value = true
}

const handleEdit = (row: any) => {
  getContract(row.contractId).then((res: any) => {
    resetForm()
    Object.assign(form, res.data)
    title.value = '编辑合同'
    open.value = true
  })
}

const handleView = (row: any) => {
  getContract(row.contractId).then((res: any) => {
    viewForm.value = res.data
    viewOpen.value = true
  })
}

const handleDelete = (row: any) => {
  ElMessageBox.confirm('是否确认删除该合同?', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(() => {
    delContract([row.contractId]).then(() => {
      ElMessage.success('删除成功')
      getList()
    })
  })
}

const resetForm = () => {
  form.contractId = undefined
  form.projectId = undefined
  form.projectName = ''
  form.contractNo = ''
  form.contractName = ''
  form.contractType = ''
  form.investAmount = 0
  form.shareRatio = 0
  form.investor = ''
  form.funder = ''
  form.signDate = undefined
  form.effectiveDate = undefined
  form.expireDate = undefined
  form.contractStatus = '0'
  form.filePath = ''
  form.remark = ''
}

const submitForm = () => {
  proxy.$refs.formRef.validate((valid: boolean) => {
    if (!valid) return
    submitLoading.value = true
    if (form.contractId) {
      updateContract(form).then(() => {
        ElMessage.success('修改成功')
        open.value = false
        getList()
        submitLoading.value = false
      })
    } else {
      addContract(form).then(() => {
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
    '3': 'danger',
    '4': 'danger'
  }
  return types[status] || 'info'
}

const getStatusText = (status: string) => {
  const types: Record<string, string> = {
    '0': '起草',
    '1': '审批中',
    '2': '已生效',
    '3': '已终止',
    '4': '已解除'
  }
  return types[status] || ''
}

const getContractTypeText = (type: string) => {
  const types: Record<string, string> = {
    '1': '投资协议',
    '2': '股东协议',
    '3': '其他'
  }
  return types[type] || ''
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
