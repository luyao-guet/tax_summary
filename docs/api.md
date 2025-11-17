# 发票分析系统 API 文档

## 概述

发票分析系统提供 RESTful API，支持发票数据管理、AI 智能分析、数据统计和报告生成功能。

**基础 URL**: `http://localhost:3001/api` (开发环境)

**认证方式**: 目前无需认证，后续可扩展 JWT 认证

**数据格式**: JSON

**字符编码**: UTF-8

## 通用响应格式

### 成功响应

```json
{
  "success": true,
  "data": { ... },
  "message": "操作成功"
}
```

### 错误响应

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "错误描述"
  }
}
```

### 分页响应

```json
{
  "success": true,
  "data": {
    "items": [ ... ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 100,
      "totalPages": 10
    }
  }
}
```

---

## 健康检查

### GET /health

检查服务是否正常运行。

**响应示例**:
```json
{
  "success": true,
  "data": {
    "status": "ok",
    "timestamp": "2025-01-17T10:30:00.000Z",
    "version": "1.0.0",
    "uptime": 3600
  }
}
```

---

## 发票管理 API

### 导入发票数据

**接口**: `POST /invoices/import`

**描述**: 批量导入发票数据

**请求体**:
```json
{
  "invoices": [
    {
      "invoiceNumber": "FP001",
      "supplierName": "ABC科技有限公司",
      "supplierTaxId": "91110000123456789X",
      "amount": 10000.00,
      "taxAmount": 600.00,
      "totalAmount": 10600.00,
      "invoiceDate": "2025-01-15",
      "invoiceType": "增值税专用发票",
      "buyerName": "XYZ公司",
      "buyerTaxId": "91110000987654321X",
      "goods": [
        {
          "name": "服务器设备",
          "specification": "Dell PowerEdge R750",
          "quantity": 2,
          "unitPrice": 5000.00,
          "amount": 10000.00,
          "taxRate": 0.06
        }
      ]
    }
  ]
}
```

**字段说明**:
- `invoiceNumber`: 发票号码 (必填)
- `supplierName`: 供应商名称 (必填)
- `supplierTaxId`: 供应商税号
- `amount`: 金额 (必填)
- `taxAmount`: 税额
- `totalAmount`: 价税合计
- `invoiceDate`: 开票日期 (YYYY-MM-DD)
- `invoiceType`: 发票类型
- `buyerName`: 购买方名称
- `buyerTaxId`: 购买方税号
- `goods`: 商品明细数组

**响应示例**:
```json
{
  "success": true,
  "data": {
    "imported": 1,
    "skipped": 0,
    "errors": []
  },
  "message": "成功导入 1 条发票数据"
}
```

### 获取发票列表

**接口**: `GET /invoices`

**查询参数**:
- `page`: 页码 (默认: 1)
- `limit`: 每页数量 (默认: 10, 最大: 100)
- `supplier`: 供应商名称筛选
- `startDate`: 开始日期 (YYYY-MM-DD)
- `endDate`: 结束日期 (YYYY-MM-DD)
- `minAmount`: 最小金额
- `maxAmount`: 最大金额
- `sortBy`: 排序字段 (date/amount/supplier)
- `sortOrder`: 排序顺序 (asc/desc)

**示例请求**:
```
GET /invoices?page=1&limit=20&supplier=ABC&startDate=2025-01-01&endDate=2025-01-31&sortBy=amount&sortOrder=desc
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": 1,
        "invoiceNumber": "FP001",
        "supplierName": "ABC科技有限公司",
        "amount": 10000.00,
        "taxAmount": 600.00,
        "invoiceDate": "2025-01-15",
        "createdAt": "2025-01-16T08:00:00.000Z"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 20,
      "total": 1,
      "totalPages": 1
    }
  }
}
```

### 获取发票详情

**接口**: `GET /invoices/:id`

**路径参数**:
- `id`: 发票ID (数字)

**响应示例**:
```json
{
  "success": true,
  "data": {
    "id": 1,
    "invoiceNumber": "FP001",
    "supplierName": "ABC科技有限公司",
    "supplierTaxId": "91110000123456789X",
    "amount": 10000.00,
    "taxAmount": 600.00,
    "totalAmount": 10600.00,
    "invoiceDate": "2025-01-15",
    "invoiceType": "增值税专用发票",
    "buyerName": "XYZ公司",
    "buyerTaxId": "91110000987654321X",
    "goods": [
      {
        "name": "服务器设备",
        "specification": "Dell PowerEdge R750",
        "quantity": 2,
        "unitPrice": 5000.00,
        "amount": 10000.00,
        "taxRate": 0.06
      }
    ],
    "createdAt": "2025-01-16T08:00:00.000Z",
    "updatedAt": "2025-01-16T08:00:00.000Z"
  }
}
```

### 删除发票

**接口**: `DELETE /invoices/:id`

**路径参数**:
- `id`: 发票ID (数字)

**响应示例**:
```json
{
  "success": true,
  "message": "发票删除成功"
}
```

---

## AI 分析 API

### 企业行业判断

**接口**: `POST /ai/industry`

**描述**: 根据发票数据智能判断企业所属行业

**请求体**:
```json
{
  "supplierName": "ABC科技有限公司",
  "invoiceData": {
    "totalAmount": 50000.00,
    "goods": [
      {
        "name": "服务器设备",
        "category": "IT设备"
      },
      {
        "name": "软件许可证",
        "category": "软件服务"
      }
    ]
  }
}
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "supplierName": "ABC科技有限公司",
    "industry": "信息技术服务业",
    "confidence": 0.85,
    "reasoning": "根据采购的服务器设备和软件许可证，判断为信息技术服务行业",
    "subcategories": ["软件开发", "系统集成", "IT咨询"]
  }
}
```

### 供应商风险评估

**接口**: `GET /ai/supplier-risk/:supplierName`

**描述**: 评估指定供应商的潜在风险

**路径参数**:
- `supplierName`: 供应商名称 (URL编码)

**响应示例**:
```json
{
  "success": true,
  "data": {
    "supplierName": "ABC科技有限公司",
    "riskLevel": "低",
    "riskScore": 2.1,
    "assessment": {
      "financialRisk": {
        "level": "低",
        "score": 1.5,
        "factors": ["财务状况良好", "现金流稳定"]
      },
      "operationalRisk": {
        "level": "低",
        "score": 2.0,
        "factors": ["履约记录良好", "交付及时"]
      },
      "complianceRisk": {
        "level": "中",
        "score": 3.2,
        "factors": ["存在轻微合规问题"]
      }
    },
    "recommendations": [
      "建议继续保持合作关系",
      "加强合同条款约束"
    ]
  }
}
```

### 自定义问题分析

**接口**: `POST /ai/custom-question`

**描述**: 对发票数据进行自定义问题分析

**请求体**:
```json
{
  "question": "这个供应商的付款周期通常是多少天？",
  "context": {
    "supplierName": "ABC科技有限公司",
    "invoiceHistory": [
      {
        "invoiceDate": "2025-01-15",
        "paymentDate": "2025-01-30",
        "amount": 10000.00
      }
    ]
  }
}
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "question": "这个供应商的付款周期通常是多少天？",
    "answer": "根据历史数据分析，该供应商的平均付款周期为 15 天。",
    "confidence": 0.78,
    "supportingData": {
      "averagePaymentDays": 15,
      "paymentRange": "10-20天",
      "sampleSize": 12
    },
    "insights": [
      "付款较为及时",
      "建议在合同中约定15天的付款周期"
    ]
  }
}
```

---

## 数据分析 API

### 获取统计数据

**接口**: `GET /analysis/stats`

**查询参数**:
- `period`: 统计周期 (month/quarter/year)
- `year`: 年份
- `month`: 月份 (period=month时需要)
- `quarter`: 季度 (period=quarter时需要)

**示例请求**:
```
GET /analysis/stats?period=month&year=2025&month=1
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "period": "2025-01",
    "summary": {
      "totalInvoices": 150,
      "totalAmount": 2500000.00,
      "totalTaxAmount": 150000.00,
      "averageInvoiceAmount": 16666.67
    },
    "trends": {
      "invoiceCount": [
        {"date": "2025-01-01", "count": 12},
        {"date": "2025-01-02", "count": 8}
      ],
      "amountTrend": [
        {"date": "2025-01-01", "amount": 200000.00},
        {"date": "2025-01-02", "amount": 150000.00}
      ]
    },
    "topSuppliers": [
      {
        "name": "ABC科技有限公司",
        "totalAmount": 500000.00,
        "invoiceCount": 25,
        "percentage": 20.0
      }
    ]
  }
}
```

### 获取趋势数据

**接口**: `GET /analysis/trends`

**查询参数**:
- `type`: 趋势类型 (amount/count/tax)
- `period`: 时间周期 (day/week/month)
- `startDate`: 开始日期 (YYYY-MM-DD)
- `endDate`: 结束日期 (YYYY-MM-DD)

**示例请求**:
```
GET /analysis/trends?type=amount&period=month&startDate=2025-01-01&endDate=2025-12-31
```

**响应示例**:
```json
{
  "success": true,
  "data": {
    "type": "amount",
    "period": "month",
    "data": [
      {
        "period": "2025-01",
        "value": 2500000.00,
        "change": 0,
        "changePercent": 0
      },
      {
        "period": "2025-02",
        "value": 2800000.00,
        "change": 300000.00,
        "changePercent": 12.0
      }
    ]
  }
}
```

---

## 报告生成 API

### 生成月度报告

**接口**: `GET /reports/generate`

**查询参数**:
- `type`: 报告类型 (monthly/quarterly/yearly)
- `year`: 年份
- `month`: 月份 (月度报告需要)
- `quarter`: 季度 (季度报告需要)
- `format`: 输出格式 (pdf/excel/json) 默认: pdf

**示例请求**:
```
GET /reports/generate?type=monthly&year=2025&month=1&format=pdf
```

**响应**: PDF 文件下载 或 JSON 数据

### 获取报告列表

**接口**: `GET /reports`

**查询参数**:
- `page`: 页码 (默认: 1)
- `limit`: 每页数量 (默认: 10)
- `type`: 报告类型筛选
- `year`: 年份筛选

**响应示例**:
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": 1,
        "type": "monthly",
        "title": "2025年1月发票分析报告",
        "period": "2025-01",
        "format": "pdf",
        "fileSize": 245760,
        "createdAt": "2025-02-01T08:00:00.000Z",
        "downloadUrl": "/reports/download/1"
      }
    ],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 12,
      "totalPages": 2
    }
  }
}
```

### 下载报告

**接口**: `GET /reports/download/:id`

**路径参数**:
- `id`: 报告ID

**响应**: 文件下载

### 删除报告

**接口**: `DELETE /reports/:id`

**路径参数**:
- `id`: 报告ID

**响应示例**:
```json
{
  "success": true,
  "message": "报告删除成功"
}
```

---

## 错误码说明

| 错误码 | 说明 | HTTP状态码 |
|--------|------|------------|
| `VALIDATION_ERROR` | 请求参数验证失败 | 400 |
| `NOT_FOUND` | 资源不存在 | 404 |
| `DUPLICATE_ERROR` | 数据重复 | 409 |
| `AI_SERVICE_ERROR` | AI 服务调用失败 | 503 |
| `FILE_UPLOAD_ERROR` | 文件上传失败 | 400 |
| `DATABASE_ERROR` | 数据库操作失败 | 500 |
| `INTERNAL_ERROR` | 服务器内部错误 | 500 |

---

## 使用示例

### JavaScript (Axios)

```javascript
import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3001/api',
  timeout: 10000
});

// 导入发票数据
const importInvoices = async (invoices) => {
  try {
    const response = await api.post('/invoices/import', { invoices });
    console.log('导入成功:', response.data);
  } catch (error) {
    console.error('导入失败:', error.response.data);
  }
};

// 获取发票列表
const getInvoices = async (params = {}) => {
  try {
    const response = await api.get('/invoices', { params });
    return response.data.data;
  } catch (error) {
    console.error('获取失败:', error.response.data);
  }
};

// AI 分析
const analyzeSupplier = async (supplierName) => {
  try {
    const response = await api.get(`/ai/supplier-risk/${encodeURIComponent(supplierName)}`);
    return response.data.data;
  } catch (error) {
    console.error('分析失败:', error.response.data);
  }
};
```

### Python (requests)

```python
import requests

BASE_URL = 'http://localhost:3001/api'

# 导入发票数据
def import_invoices(invoices):
    try:
        response = requests.post(f'{BASE_URL}/invoices/import', json={'invoices': invoices})
        response.raise_for_status()
        return response.json()
    except requests.exceptions.RequestException as e:
        print(f'导入失败: {e}')

# 获取统计数据
def get_stats(year, month):
    try:
        response = requests.get(f'{BASE_URL}/analysis/stats', params={
            'period': 'month',
            'year': year,
            'month': month
        })
        response.raise_for_status()
        return response.json()
    except requests.exceptions.RequestException as e:
        print(f'获取统计失败: {e}')

# 生成报告
def generate_report(year, month):
    try:
        response = requests.get(f'{BASE_URL}/reports/generate', params={
            'type': 'monthly',
            'year': year,
            'month': month,
            'format': 'pdf'
        }, stream=True)
        response.raise_for_status()

        with open(f'report_{year}_{month}.pdf', 'wb') as f:
            for chunk in response.iter_content(chunk_size=8192):
                f.write(chunk)

        print('报告生成成功')
    except requests.exceptions.RequestException as e:
        print(f'报告生成失败: {e}')
```

---

## 版本历史

### v1.0.0
- 初始版本发布
- 支持基础的发票管理功能
- 集成 DeepSeek AI 分析
- 支持 PDF 报告生成

---

## 技术支持

如有 API 使用问题，请联系开发团队或提交 Issue。
