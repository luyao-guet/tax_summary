import axios, { AxiosInstance } from 'axios';

interface DeepSeekConfig {
  apiKey: string;
  baseURL: string;
  model: string;
}

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface ChatCompletionRequest {
  model: string;
  messages: ChatMessage[];
  temperature?: number;
  max_tokens?: number;
  stream?: boolean;
}

interface ChatCompletionResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: Array<{
    index: number;
    message: {
      role: string;
      content: string;
    };
    finish_reason: string;
  }>;
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

class DeepSeekService {
  private client: AxiosInstance;
  private config: DeepSeekConfig;

  constructor() {
    this.config = {
      apiKey: process.env.DEEPSEEK_API_KEY || '',
      baseURL: 'https://api.deepseek.com',
      model: 'deepseek-chat'
    };

    this.client = axios.create({
      baseURL: this.config.baseURL,
      timeout: 60000, // 60秒超时
      headers: {
        'Authorization': `Bearer ${this.config.apiKey}`,
        'Content-Type': 'application/json',
      },
    });
  }

  /**
   * 发送聊天请求到DeepSeek API
   */
  async chatCompletion(request: ChatCompletionRequest): Promise<ChatCompletionResponse> {
    try {
      const response = await this.client.post('/chat/completions', request);
      return response.data;
    } catch (error: any) {
      console.error('DeepSeek API调用失败:', error.response?.data || error.message);

      if (error.response?.status === 401) {
        throw new Error('API密钥无效或已过期');
      } else if (error.response?.status === 429) {
        throw new Error('API请求频率过高，请稍后再试');
      } else if (error.response?.status === 500) {
        throw new Error('DeepSeek服务暂时不可用');
      } else {
        throw new Error(`AI分析服务错误: ${error.message}`);
      }
    }
  }

  /**
   * 企业行业判断分析
   */
  async analyzeCompanyIndustry(companyName: string, businessScope?: string): Promise<string> {
    const systemPrompt = `你是一个专业的企业行业分析师。请根据企业名称和经营范围，准确判断企业的主要行业类别。

请只返回行业类别，不要包含其他解释。行业类别包括但不限于：
- 制造业
- 信息技术服务业
- 批发和零售业
- 建筑业
- 交通运输、仓储和邮政业
- 住宿和餐饮业
- 金融业
- 房地产业
- 租赁和商务服务业
- 科学研究和技术服务业
- 水利、环境和公共设施管理业
- 居民服务、修理和其他服务业
- 教育
- 卫生和社会工作
- 文化、体育和娱乐业
- 其他行业

如果无法准确判断，请返回"其他行业"。`;

    const userPrompt = `企业名称: ${companyName}${businessScope ? `\n经营范围: ${businessScope}` : ''}

请判断这个企业的主要行业类别:`;

    const response = await this.chatCompletion({
      model: this.config.model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.1, // 降低随机性，提高准确性
      max_tokens: 100
    });

    return response.choices[0]?.message?.content?.trim() || '其他行业';
  }

  /**
   * 供应商风险评估分析
   */
  async analyzeSupplierRisk(supplierData: {
    name: string;
    totalInvoices: number;
    totalAmount: number;
    avgAmount: number;
    transactionPeriod: string;
    businessScope?: string;
  }): Promise<{
    riskLevel: '低风险' | '中风险' | '高风险';
    riskScore: number;
    analysis: string;
    suggestions: string[];
  }> {
    const systemPrompt = `你是一个专业的供应商风险分析师。请根据供应商的交易数据进行风险评估。

评估维度包括：
1. 交易稳定性（发票数量、交易频率）
2. 交易金额合理性（平均金额、总金额）
3. 交易持续性（交易周期）
4. 业务合理性（经营范围与交易的匹配度）

请返回JSON格式的分析结果：
{
  "riskLevel": "低风险|中风险|高风险",
  "riskScore": 0-100之间的数字,
  "analysis": "详细的风险分析说明",
  "suggestions": ["改进建议1", "改进建议2", ...]
}`;

    const userPrompt = `供应商信息：
名称: ${supplierData.name}
总发票数量: ${supplierData.totalInvoices}张
总交易金额: ¥${supplierData.totalAmount.toLocaleString()}
平均交易金额: ¥${supplierData.avgAmount.toLocaleString()}
交易周期: ${supplierData.transactionPeriod}${supplierData.businessScope ? `\n经营范围: ${supplierData.businessScope}` : ''}

请进行风险评估分析:`;

    const response = await this.chatCompletion({
      model: this.config.model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.2,
      max_tokens: 800
    });

    try {
      const result = JSON.parse(response.choices[0]?.message?.content || '{}');

      // 验证返回的数据结构
      if (!result.riskLevel || !result.riskScore || !result.analysis) {
        throw new Error('AI返回数据格式不正确');
      }

      return {
        riskLevel: result.riskLevel,
        riskScore: Math.max(0, Math.min(100, result.riskScore)),
        analysis: result.analysis,
        suggestions: Array.isArray(result.suggestions) ? result.suggestions : []
      };
    } catch (error) {
      console.error('解析AI风险评估结果失败:', error);
      // 返回默认结果
      return {
        riskLevel: '中风险',
        riskScore: 50,
        analysis: 'AI分析暂时无法完成，请稍后重试',
        suggestions: ['建议人工审核该供应商的交易记录']
      };
    }
  }

  /**
   * 企业经营状况分析
   */
  async analyzeBusinessStatus(companyData: {
    name: string;
    totalInvoices: number;
    totalAmount: number;
    monthlyTrend: Array<{ month: string; amount: number }>;
    topSuppliers: Array<{ name: string; amount: number }>;
    topCustomers: Array<{ name: string; amount: number }>;
  }): Promise<{
    status: '健康' | '一般' | '需关注' | '高风险';
    score: number;
    summary: string;
    strengths: string[];
    weaknesses: string[];
    recommendations: string[];
  }> {
    const systemPrompt = `你是一个专业的企业经营状况分析师。请根据企业的发票数据进行全面分析。

分析维度包括：
1. 交易规模和稳定性
2. 业务增长趋势
3. 供应商和客户集中度
4. 经营风险指标

请返回JSON格式的分析结果：
{
  "status": "健康|一般|需关注|高风险",
  "score": 0-100之间的数字,
  "summary": "总体经营状况总结",
  "strengths": ["优势1", "优势2", ...],
  "weaknesses": ["劣势1", "劣势2", ...],
  "recommendations": ["建议1", "建议2", ...]
}`;

    const monthlyData = companyData.monthlyTrend
      .map(item => `${item.month}: ¥${item.amount.toLocaleString()}`)
      .join('\n');

    const userPrompt = `企业经营数据分析：

企业名称: ${companyData.name}
总发票数量: ${companyData.totalInvoices}张
总交易金额: ¥${companyData.totalAmount.toLocaleString()}

月度交易趋势:
${monthlyData}

主要供应商 (前3):
${companyData.topSuppliers.slice(0, 3).map(s => `${s.name}: ¥${s.amount.toLocaleString()}`).join('\n')}

主要客户 (前3):
${companyData.topCustomers.slice(0, 3).map(c => `${c.name}: ¥${c.amount.toLocaleString()}`).join('\n')}

请进行企业经营状况分析:`;

    const response = await this.chatCompletion({
      model: this.config.model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.3,
      max_tokens: 1200
    });

    try {
      const result = JSON.parse(response.choices[0]?.message?.content || '{}');

      return {
        status: result.status || '一般',
        score: Math.max(0, Math.min(100, result.score || 50)),
        summary: result.summary || '分析完成',
        strengths: Array.isArray(result.strengths) ? result.strengths : [],
        weaknesses: Array.isArray(result.weaknesses) ? result.weaknesses : [],
        recommendations: Array.isArray(result.recommendations) ? result.recommendations : []
      };
    } catch (error) {
      console.error('解析AI经营状况分析结果失败:', error);
      return {
        status: '一般',
        score: 50,
        summary: 'AI分析暂时无法完成，请稍后重试',
        strengths: [],
        weaknesses: [],
        recommendations: ['建议人工审核企业经营数据']
      };
    }
  }

  /**
   * 自定义分析问题
   */
  async analyzeCustomQuestion(question: string, contextData: any): Promise<string> {
    const systemPrompt = `你是一个专业的企业财务数据分析师。请根据提供的数据，准确回答用户的问题。

请确保回答：
1. 基于提供的数据进行分析
2. 逻辑清晰，数据准确
3. 客观中立，不带主观偏见
4. 简洁明了，重点突出`;

    const contextStr = typeof contextData === 'string'
      ? contextData
      : JSON.stringify(contextData, null, 2);

    const userPrompt = `问题: ${question}

相关数据:
${contextStr}

请基于以上数据回答问题:`;

    const response = await this.chatCompletion({
      model: this.config.model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.2,
      max_tokens: 1000
    });

    return response.choices[0]?.message?.content?.trim() || '无法生成分析结果';
  }

  /**
   * 检查服务是否可用
   */
  async checkServiceStatus(): Promise<boolean> {
    try {
      await this.chatCompletion({
        model: this.config.model,
        messages: [{ role: 'user', content: 'Hello' }],
        max_tokens: 10
      });
      return true;
    } catch (error) {
      console.error('DeepSeek服务状态检查失败:', error);
      return false;
    }
  }
}

// 创建单例实例
const deepSeekService = new DeepSeekService();

export default deepSeekService;
