<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryRef" :inline="true" v-show="showSearch" label-width="80px">
      <el-form-item label="标签名称" prop="tagName">
        <el-input v-model="queryParams.tagName" placeholder="请输入标签名称" clearable style="width: 200px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择" clearable style="width: 120px">
          <el-option label="正常" value="0" />
          <el-option label="停用" value="1" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button>
        <el-button icon="Refresh" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5"><el-button type="primary" plain icon="Plus" @click="handleAdd" v-hasPermi="['plan:scheme:tag:add']">新增</el-button></el-col>
      <right-toolbar v-model:showSearch="showSearch" @queryTable="getList" />
    </el-row>

    <el-table v-loading="loading" :data="tagList">
      <el-table-column label="标签ID" prop="tagId" width="80" align="center" />
      <el-table-column label="标签名称" prop="tagName" min-width="200">
        <template #default="{row}"><el-tag :color="row.tagColor" effect="plain">{{row.tagName}}</el-tag></template>
      </el-table-column>
      <el-table-column label="颜色" prop="tagColor" width="120" align="center">
        <template #default="{row}"><el-color-picker :model-value="row.tagColor" disabled /></template>
      </el-table-column>
      <el-table-column label="排序" prop="orderNum" width="80" align="center" />
      <el-table-column label="状态" prop="status" width="100" align="center">
        <template #default="{row}"><el-tag :type="row.status==='0'?'success':'info'">{{row.status==='0'?'正常':'停用'}}</el-tag></template>
      </el-table-column>
      <el-table-column label="创建时间" prop="createTime" width="170" align="center" />
      <el-table-column label="操作" width="180" align="center" fixed="right">
        <template #default="{row}">
          <el-button link type="primary" icon="Edit" @click="handleUpdate(row)" v-hasPermi="['plan:scheme:tag:edit']">修改</el-button>
          <el-button link type="danger" icon="Delete" @click="handleDelete(row)" v-hasPermi="['plan:scheme:tag:remove']">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total>0" :total="total" v-model:page="queryParams.pageNum" v-model:limit="queryParams.pageSize" @pagination="getList" />

    <el-dialog :title="title" v-model="open" width="500px" append-to-body>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="标签名称" prop="tagName"><el-input v-model="form.tagName" placeholder="请输入标签名称" /></el-form-item>
        <el-form-item label="标签颜色" prop="tagColor"><el-color-picker v-model="form.tagColor" /></el-form-item>
        <el-form-item label="显示顺序" prop="orderNum"><el-input-number v-model="form.orderNum" :min="0" style="width:100%" /></el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="form.status"><el-radio value="0">正常</el-radio><el-radio value="1">停用</el-radio></el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer><el-button type="primary" @click="submitForm">确 定</el-button><el-button @click="open=false">取 消</el-button></template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, getCurrentInstance } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { listSchemeTag, addSchemeTag, updateSchemeTag, delSchemeTag } from '@/api/plan/scheme'

defineOptions({ name: 'SchemeTag' })
const { proxy } = getCurrentInstance() as any
const loading = ref(false), showSearch = ref(true), open = ref(false), total = ref(0), title = ref('')
const tagList = ref<any[]>([])
const queryParams = reactive<any>({ pageNum: 1, pageSize: 10, tagName: undefined, status: undefined })
const form = reactive<any>({})
const rules = { tagName: [{ required: true, message: '标签名称不能为空', trigger: 'blur' }] }

function reset() { Object.keys(form).forEach(k => delete form[k]); Object.assign(form, { tagId: undefined, tagName: '', tagColor: '#409EFF', orderNum: 0, status: '0' }); proxy?.resetForm?.('formRef') }
function getList() { loading.value = true; listSchemeTag(queryParams).then((r: any) => { tagList.value = r.rows || []; total.value = r.total || 0; loading.value = false }).catch(() => { loading.value = false }) }
function handleQuery() { queryParams.pageNum = 1; getList() }
function resetQuery() { proxy?.resetForm?.('queryRef'); handleQuery() }
function handleAdd() { reset(); title.value = '新增标签'; open.value = true }
function handleUpdate(row: any) { reset(); Object.assign(form, row); title.value = '修改标签'; open.value = true }
function submitForm() { proxy.$refs.formRef.validate((valid: boolean) => { if (!valid) return; (form.tagId ? updateSchemeTag : addSchemeTag)(form).then(() => { ElMessage.success('操作成功'); open.value = false; getList() }) }) }
function handleDelete(row: any) { ElMessageBox.confirm('确认删除？', '系统提示', { type: 'warning' }).then(() => delSchemeTag([row.tagId])).then(() => { ElMessage.success('删除成功'); getList() }) }
onMounted(() => { getList() })
</script>
