// 首页布局测试脚本
const http = require('http');

const FRONTEND_URL = 'http://localhost:5173';

// 检查页面是否可以正常访问
function checkPageLoad(url, description) {
  return new Promise((resolve) => {
    console.log(`🔍 检查: ${description}`);
    const req = http.get(url, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        if (res.statusCode === 200) {
          console.log(`✅ ${description}: 页面正常加载 (${data.length} 字节)`);
          resolve(true);
        } else {
          console.log(`❌ ${description}: HTTP ${res.statusCode}`);
          resolve(false);
        }
      });
    });

    req.on('error', (error) => {
      console.log(`❌ ${description}: 连接失败 - ${error.message}`);
      resolve(false);
    });

    req.setTimeout(10000, () => {
      req.destroy();
      console.log(`❌ ${description}: 请求超时`);
      resolve(false);
    });
  });
}

async function runLayoutTests() {
  console.log('🏠 首页布局测试开始...\n');

  // 检查首页是否可以访问
  const homePageTest = await checkPageLoad(FRONTEND_URL, '首页访问');

  if (homePageTest) {
    console.log('\n📋 布局问题排查建议:');
    console.log('1. 🔍 在浏览器中打开 http://localhost:5173');
    console.log('2. 📱 调整浏览器窗口大小，检查响应式布局');
    console.log('3. 🖱️ 点击侧边栏折叠按钮，测试侧边栏功能');
    console.log('4. 📊 检查仪表板卡片是否正确排列');
    console.log('5. 🎨 确认页面内容没有被遮挡');

    console.log('\n🔧 如果仍有布局问题，请检查:');
    console.log('• 浏览器开发者工具的Elements面板');
    console.log('• Console面板是否有错误信息');
    console.log('• Network面板的资源加载状态');
    console.log('• CSS样式是否有冲突');

    console.log('\n✨ 布局测试完成！');
  } else {
    console.log('\n❌ 前端服务未启动，请运行以下命令:');
    console.log('   cd frontend && npm run dev');
  }
}

runLayoutTests();

