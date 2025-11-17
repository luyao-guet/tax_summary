// 发票分析系统性能测试脚本 - 在浏览器Console中运行
console.log('🚀 发票分析系统性能测试开始...\n');

// 性能测试配置
const TEST_CONFIG = {
  apiBaseUrl: 'http://localhost:3001/api',
  frontendUrl: 'http://localhost:5173',
  testTimeout: 5000
};

// API响应时间测试
async function testAPIResponseTime(endpoint, description) {
  const startTime = performance.now();

  try {
    const response = await fetch(`${TEST_CONFIG.apiBaseUrl}${endpoint}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    });

    const endTime = performance.now();
    const responseTime = endTime - startTime;

    if (response.ok) {
      console.log(`✅ ${description}: ${responseTime.toFixed(2)}ms`);
      return { success: true, responseTime, status: response.status };
    } else {
      console.log(`❌ ${description}: ${response.status} - ${responseTime.toFixed(2)}ms`);
      return { success: false, responseTime, status: response.status };
    }
  } catch (error) {
    const endTime = performance.now();
    const responseTime = endTime - startTime;
    console.log(`❌ ${description}: 失败 - ${responseTime.toFixed(2)}ms - ${error.message}`);
    return { success: false, responseTime, error: error.message };
  }
}

// 页面加载性能测试
function testPageLoadPerformance() {
  console.log('\n📊 页面加载性能测试:');

  // 检查各种性能指标
  if ('performance' in window && 'getEntriesByType' in performance) {
    const navigation = performance.getEntriesByType('navigation')[0];
    const paint = performance.getEntriesByType('paint');

    if (navigation) {
      console.log(`⏱️  DNS查询: ${(navigation.domainLookupEnd - navigation.domainLookupStart).toFixed(2)}ms`);
      console.log(`🌐 TCP连接: ${(navigation.connectEnd - navigation.connectStart).toFixed(2)}ms`);
      console.log(`📡 响应时间: ${(navigation.responseEnd - navigation.requestStart).toFixed(2)}ms`);
      console.log(`📄 DOM解析: ${(navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart).toFixed(2)}ms`);
      console.log(`🎯 页面加载: ${(navigation.loadEventEnd - navigation.loadEventStart).toFixed(2)}ms`);
    }

    // First Paint
    const fp = paint.find(entry => entry.name === 'first-paint');
    if (fp) {
      console.log(`🎨 首次绘制: ${fp.startTime.toFixed(2)}ms`);
    }

    // First Contentful Paint
    const fcp = paint.find(entry => entry.name === 'first-contentful-paint');
    if (fcp) {
      console.log(`📝 首次内容绘制: ${fcp.startTime.toFixed(2)}ms`);
    }
  } else {
    console.log('⚠️  Performance API不可用');
  }
}

// 内存使用情况测试
function testMemoryUsage() {
  console.log('\n🧠 内存使用情况:');

  if ('memory' in performance) {
    const mem = performance.memory;
    console.log(`📈 已用堆内存: ${(mem.usedJSHeapSize / 1024 / 1024).toFixed(2)} MB`);
    console.log(`📊 总堆内存: ${(mem.totalJSHeapSize / 1024 / 1024).toFixed(2)} MB`);
    console.log(`🔝 堆内存限制: ${(mem.jsHeapSizeLimit / 1024 / 1024).toFixed(2)} MB`);
  } else {
    console.log('⚠️  Memory API不可用');
  }
}

// 网络连接测试
function testNetworkConnection() {
  console.log('\n🌐 网络连接测试:');

  if ('onLine' in navigator) {
    console.log(`📡 在线状态: ${navigator.onLine ? '✅ 在线' : '❌ 离线'}`);
  }

  // 测试网络延迟
  const img = new Image();
  const startTime = performance.now();
  img.onload = function() {
    const endTime = performance.now();
    console.log(`🏓 网络延迟测试: ${(endTime - startTime).toFixed(2)}ms`);
  };
  img.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
}

// 设备信息
function logDeviceInfo() {
  console.log('\n📱 设备信息:');
  console.log(`🖥️  用户代理: ${navigator.userAgent}`);
  console.log(`📐 屏幕分辨率: ${screen.width}x${screen.height}`);
  console.log(`📏 视口大小: ${window.innerWidth}x${window.innerHeight}`);
  console.log(`🌐 语言: ${navigator.language}`);
  console.log(`⏰ 时区: ${Intl.DateTimeFormat().resolvedOptions().timeZone}`);
}

// 运行所有测试
async function runAllTests() {
  console.log('🔬 开始全面性能测试...\n');

  logDeviceInfo();
  testPageLoadPerformance();
  testMemoryUsage();
  testNetworkConnection();

  console.log('\n🔍 API响应时间测试:');

  // 测试各个API端点
  const apiTests = [
    ['/health', '健康检查'],
    ['/invoices/stats', '发票统计'],
    ['/reports/templates', '报告模板']
  ];

  const results = [];
  for (const [endpoint, description] of apiTests) {
    const result = await testAPIResponseTime(endpoint, description);
    results.push(result);
  }

  // 统计结果
  console.log('\n📈 测试结果汇总:');
  const successfulTests = results.filter(r => r.success).length;
  const avgResponseTime = results.reduce((sum, r) => sum + r.responseTime, 0) / results.length;

  console.log(`✅ 成功请求: ${successfulTests}/${results.length}`);
  console.log(`⏱️  平均响应时间: ${avgResponseTime.toFixed(2)}ms`);

  // 性能评估
  console.log('\n🎯 性能评估:');
  if (avgResponseTime < 200) {
    console.log('🚀 优秀: API响应非常快');
  } else if (avgResponseTime < 500) {
    console.log('✅ 良好: API响应正常');
  } else {
    console.log('⚠️ 需要优化: API响应较慢');
  }

  console.log('\n🎉 性能测试完成！');
}

// 导出测试函数供手动调用
window.runPerformanceTest = runAllTests;
window.testAPI = testAPIResponseTime;

// 自动运行测试
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', runAllTests);
} else {
  runAllTests();
}

console.log('\n💡 提示: 您也可以手动调用以下函数:');
console.log('   runPerformanceTest() - 运行完整性能测试');
console.log('   testAPI("/endpoint", "描述") - 测试特定API端点');
