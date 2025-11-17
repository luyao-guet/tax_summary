// 发票分析系统功能测试脚本
const http = require('http');

const BASE_URL = 'http://localhost:3001/api';
const FRONTEND_URL = 'http://localhost:5173';

console.log('🧪 开始发票分析系统功能测试...\n');

// HTTP GET请求函数
function httpGet(url) {
  return new Promise((resolve, reject) => {
    const req = http.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        try {
          const jsonData = JSON.parse(data);
          resolve({ status: res.statusCode, data: jsonData });
        } catch (e) {
          resolve({ status: res.statusCode, data });
        }
      });
    });
    req.on('error', reject);
    req.setTimeout(5000, () => {
      req.destroy();
      reject(new Error('请求超时'));
    });
  });
}

// 测试函数
async function testAPI(endpoint, description) {
  try {
    console.log(`🔍 测试: ${description}`);
    const response = await httpGet(`${BASE_URL}${endpoint}`);
    console.log(`✅ ${description}: ${response.status} - ${JSON.stringify(response.data)}`);
    return true;
  } catch (error) {
    console.log(`❌ ${description}: 连接失败 - ${error.message}`);
    return false;
  }
}

async function runTests() {
  console.log('='.repeat(50));
  console.log('📊 后端API测试');
  console.log('='.repeat(50));

  // 测试健康检查
  const healthTest = await testAPI('/health', '健康检查接口');

  // 测试发票统计
  const statsTest = await testAPI('/invoices/stats', '发票统计接口');

  // 测试报告模板
  const templatesTest = await testAPI('/reports/templates', '报告模板接口');

  console.log('\n' + '='.repeat(50));
  console.log('🎯 测试结果汇总');
  console.log('='.repeat(50));

  const passedTests = [healthTest, statsTest, templatesTest].filter(Boolean).length;
  const totalTests = 3;

  console.log(`通过测试: ${passedTests}/${totalTests}`);

  if (passedTests === totalTests) {
    console.log('🎉 所有API测试通过！后端服务运行正常。');
  } else {
    console.log('⚠️ 部分测试失败，请检查后端服务。');
  }

  console.log('\n' + '='.repeat(50));
  console.log('🌐 前端服务状态');
  console.log('='.repeat(50));
  console.log(`前端应用应在: ${FRONTEND_URL}`);
  console.log('请在浏览器中打开上述地址进行界面测试。');

  console.log('\n' + '='.repeat(50));
  console.log('📋 手动测试清单');
  console.log('='.repeat(50));
  console.log('1. 🔍 打开浏览器访问前端应用');
  console.log('2. 📊 检查仪表板是否正常显示');
  console.log('3. 📤 测试发票管理页面');
  console.log('4. 📈 测试数据分析功能');
  console.log('5. 🤖 测试AI分析功能');
  console.log('6. 📋 测试报告生成和下载');
  console.log('7. 📱 测试响应式布局（调整浏览器窗口大小）');
  console.log('8. 🛡️ 测试错误处理（断开网络连接测试）');

  console.log('\n' + '='.repeat(50));
  console.log('🔧 开发工具测试建议');
  console.log('='.repeat(50));
  console.log('• 打开浏览器开发者工具 (F12)');
  console.log('• 检查Console面板是否有错误');
  console.log('• 检查Network面板的API请求');
  console.log('• 测试页面性能 (Performance标签)');
  console.log('• 检查响应式设计 (Device Toolbar)');

  console.log('\n🎯 测试完成！');
}

// 运行测试
runTests().catch(console.error);
