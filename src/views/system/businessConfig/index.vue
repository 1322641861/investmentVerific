<template>
  <div class="app-container">
    <el-form :model="q" ref="queryRef" :inline="true" v-show="showSearch" label-width="80px">
      <el-form-item label="参数编码" prop="configCode"><el-input v-model="q.configCode" clearable style="width:180px" @keyup.enter="handleQuery" /></el-form-item>
      <el-form-item label="参数名称" prop="configName"><el-input v-model="q.configName" clearable style="width:180px" @keyup.enter="handleQuery" /></el-form-item>
      <el-form-item><el-button type="primary" icon="Search" @click="handleQuery">搜索</el-button><el-button icon="Refresh" @click="resetQuery">重置</el-button></el-form-item>
    </el-form>
    <el-row :gutter="10" class="mb8"><el-col :span="1.5"><el-button type="primary" plain icon="Plus" @click="handleAdd">新增</el-button></el-col><right-toolbar v-model:showSearch="showSearch" @queryTable="getList" /></el-row>
    <el-table v-loading="loading" :data="list">
      <el-table-column label="编码" prop="configCode" width="200" />
      <el-table-column label="名称" prop="configName" min-width="180" />
      <el-table-column label="值" prop="configValue" width="200">
        <template #default="{row}"><el-tag :type="row.configType==='select'?'warning':'info'" size="small">{{row.configType}}</el-tag> {{row.configValue}}</template>
      </el-table-column>
      <el-table-column label="类型" prop="configType" width="80" align="center" />
      <el-table-column label="状态" prop="status" width="80" align="center"><template #default="{row}"><el-tag :type="row.status==='0'?'success':'info'" size="small">{{row.status==='0'?'正常':'停用'}}</el-tag></template></el-table-column>
      <el-table-column label="备注" prop="remark" show-overflow-tooltip />
      <el-table-column label="操作" width="160" align="center" fixed="right">
        <template #default="{row}"><el-button link type="primary" icon="Edit" @click="handleUpdate(row)">修改</el-button><el-button link type="danger" icon="Delete" @click="handleDelete(row)">删除</el-button></template>
      </el-table-column>
    </el-table>
    <pagination v-show="total>0" :total="total" v-model:page="q.pageNum" v-model:limit="q.pageSize" @pagination="getList" />
    <el-dialog :title="title" v-model="open" width="600px" append-to-body>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="编码" prop="configCode"><el-input v-model="form.configCode" :disabled="!!form.configId" /></el-form-item>
        <el-form-item label="名称" prop="configName"><el-input v-model="form.configName" /></el-form-item>
        <el-form-item label="参数值" prop="configValue"><el-input v-model="form.configValue" :type="form.configType==='number'?'textarea':'text'" /></el-form-item>
        <el-form-item label="类型" prop="configType"><el-select v-model="form.configType" style="width:100%"><el-option label="文本" value="text" /><el-option label="数字" value="number" /><el-option label="选择" value="select" /><el-option label="JSON" value="json" /></el-select></el-form-item>
        <el-form-item label="状态" prop="status"><el-radio-group v-model="form.status"><el-radio value="0">正常</el-radio><el-radio value="1">停用</el-radio></el-radio-group></el-form-item>
        <el-form-item label="备注" prop="remark"><el-input v-model="form.remark" type="textarea" /></el-form-item>
      </el-form>
      <template #footer><el-button type="primary" @click="submitForm">确 定</el-button><el-button @click="open=false">取 消</el-button></template>
    </el-dialog>
  </div>
</template>
<script setup lang="ts">
import { ref, reactive, onMounted, getCurrentInstance } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { listBusinessConfig, getBusinessConfig, addBusinessConfig, updateBusinessConfig, delBusinessConfig } from '@/api/system/businessConfig'
defineOptions({ name: 'BusinessConfig' }); const { proxy } = getCurrentInstance() as any
const loading=ref(false),showSearch=ref(true),open=ref(false),total=ref(0),title=ref(''),list=ref<any[]>([])
const q=reactive<any>({pageNum:1,pageSize:10,configCode:undefined,configName:undefined}),form=reactive<any>({})
const rules={configCode:[{required:true,message:'编码不能为空',trigger:'blur'}],configName:[{required:true,message:'名称不能为空',trigger:'blur'}]}
function reset(){Object.keys(form).forEach(k=>delete form[k]);Object.assign(form,{configId:undefined,configCode:'',configName:'',configValue:'',configType:'text',status:'0',remark:''});proxy?.resetForm?.('formRef')}
function getList(){loading.value=true;listBusinessConfig(q).then((r:any)=>{list.value=r.rows||[];total.value=r.total||0;loading.value=false})}
function handleQuery(){q.pageNum=1;getList()}
function resetQuery(){proxy?.resetForm?.('queryRef');handleQuery()}
function handleAdd(){reset();title.value='新增参数';open.value=true}
function handleUpdate(row:any){reset();getBusinessConfig(row.configId).then((r:any)=>{Object.assign(form,r.data);title.value='修改参数';open.value=true})}
function submitForm(){proxy.$refs.formRef.validate((v:boolean)=>{if(!v)return;(form.configId?updateBusinessConfig:addBusinessConfig)(form).then(()=>{ElMessage.success('操作成功');open.value=false;getList()})})}
function handleDelete(row:any){ElMessageBox.confirm('确认删除？','提示',{type:'warning'}).then(()=>delBusinessConfig([row.configId])).then(()=>{ElMessage.success('已删除');getList()})}
onMounted(()=>{getList()})
</script>
