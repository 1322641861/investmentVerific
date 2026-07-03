import request from '@/utils/request';

export function deployAllProcesses() {
  return request({
    url: '/invest/workflow/deploy-all',
    method: 'post',
  });
}

export function listProcessDefinitions() {
  return request({
    url: '/invest/workflow/process-definitions',
    method: 'get',
  });
}

export function listDeployments() {
  return request({
    url: '/invest/workflow/deployments',
    method: 'get',
  });
}

export function deleteDeployment(deploymentId: string) {
  return request({
    url: `/invest/workflow/deployment/${deploymentId}`,
    method: 'delete',
  });
}

export function deployProcess(bpmnFilePath: string, processName: string) {
  return request({
    url: '/invest/workflow/deploy',
    method: 'post',
    params: {
      bpmnFilePath,
      processName,
    },
  });
}
