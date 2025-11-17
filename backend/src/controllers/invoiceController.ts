import { Request, Response } from 'express';
import ExcelJS from 'exceljs';
import databaseService from '../services/database';
import path from 'path';
import fs from 'fs';

interface InvoiceData {
  invoice_type: string;
  invoice_number: string;
  issue_date: string;
  buyer_name: string;
  buyer_tax_id?: string;
  seller_name: string;
  seller_tax_id?: string;
  total_amount: number;
  total_amount_chinese?: string;
  tax_amount?: number;
  remarks?: string;
  issuer?: string;
  details: InvoiceDetailData[];
}

interface InvoiceDetailData {
  item_name: string;
  specification?: string;
  unit?: string;
  quantity?: number;
  unit_price?: number;
  amount: number;
  tax_rate?: number;
  tax_amount?: number;
}

export class InvoiceController {
  // 从JSON文件导入科技公司发票数据
  static async importInvoicesFromJSON(req: Request, res: Response) {
    try {
      console.log('开始导入JSON发票数据...');

      if (!req.file) {
        console.log('未找到上传的文件');
        return res.status(400).json({ error: '请上传JSON文件' });
      }

      const filePath = req.file.path;
      console.log('文件路径:', filePath);

      // 读取JSON文件
      const fileContent = fs.readFileSync(filePath, 'utf-8');
      console.log('文件内容长度:', fileContent.length);

      const invoices: InvoiceData[] = JSON.parse(fileContent);
      console.log('解析后的发票数量:', invoices.length);

      if (!Array.isArray(invoices)) {
        console.log('JSON不是数组格式');
        return res.status(400).json({ error: 'JSON文件格式错误，应为发票数组' });
      }

      // 验证数据格式
      for (let i = 0; i < invoices.length; i++) {
        const invoice = invoices[i];
        if (!invoice.invoice_number || !invoice.invoice_type || !invoice.buyer_name || !invoice.seller_name) {
          console.log(`发票 ${i} 数据验证失败:`, {
            invoice_number: invoice.invoice_number,
            invoice_type: invoice.invoice_type,
            buyer_name: invoice.buyer_name,
            seller_name: invoice.seller_name
          });
          return res.status(400).json({
            error: `发票数据格式错误，发票号码: ${invoice.invoice_number || '未知'}`
          });
        }
      }

      console.log('开始保存数据到数据库...');
      // 保存数据到数据库
      const savedCount = await this.saveInvoices(invoices);
      console.log('保存成功数量:', savedCount);

      // 删除临时文件
      fs.unlinkSync(filePath);

      res.json({
        success: true,
        message: `成功导入 ${savedCount} 张科技公司发票`,
        totalImported: savedCount
      });

    } catch (error) {
      console.error('导入JSON发票失败:', error);
      if (error instanceof SyntaxError) {
        res.status(400).json({ error: 'JSON文件格式错误' });
      } else {
        res.status(500).json({ error: '导入失败，请检查文件格式', details: error instanceof Error ? error.message : '未知错误' });
      }
    }
  }

  // 批量导入发票数据（Excel）
  static async importInvoices(req: Request, res: Response) {
    try {
      if (!req.file) {
        return res.status(400).json({ error: '请上传Excel文件' });
      }

      const filePath = req.file.path;
      const workbook = new ExcelJS.Workbook();

      // 读取Excel文件
      await workbook.xlsx.readFile(filePath);

      const worksheet = workbook.worksheets[0];
      if (!worksheet) {
        return res.status(400).json({ error: 'Excel文件格式错误，未找到工作表' });
      }

      // 解析数据
      const invoices: InvoiceData[] = [];
      let currentInvoice: InvoiceData | null = null;
      let isInDetails = false;

      worksheet.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return; // 跳过表头

        const cells = row.values as any[];
        const firstCell = cells[1]?.toString().trim();

        // 检测新的发票开始
        if (firstCell && firstCell.includes('发票类型') || firstCell.includes('发票号码')) {
          // 保存上一张发票
          if (currentInvoice && currentInvoice.invoice_number) {
            invoices.push(currentInvoice);
          }

          // 开始新发票
          currentInvoice = {
            invoice_type: '',
            invoice_number: '',
            issue_date: '',
            buyer_name: '',
            seller_name: '',
            total_amount: 0,
            details: []
          };
          isInDetails = false;
        }

        if (!currentInvoice) return;

        // 解析发票基本信息
        if (firstCell?.includes('发票类型：')) {
          currentInvoice.invoice_type = cells[2]?.toString().trim() || '';
        } else if (firstCell?.includes('发票号码：')) {
          currentInvoice.invoice_number = cells[2]?.toString().trim() || '';
        } else if (firstCell?.includes('开票日期：')) {
          const dateStr = cells[2]?.toString().trim() || '';
          // 尝试解析日期格式
          currentInvoice.issue_date = this.parseDate(dateStr);
        } else if (firstCell?.includes('名称：') && firstCell.includes('购买方')) {
          currentInvoice.buyer_name = cells[2]?.toString().trim() || '';
        } else if (firstCell?.includes('统一社会信用代码') && firstCell.includes('购买方')) {
          currentInvoice.buyer_tax_id = cells[2]?.toString().trim();
        } else if (firstCell?.includes('名称：') && firstCell.includes('销售方')) {
          currentInvoice.seller_name = cells[2]?.toString().trim() || '';
        } else if (firstCell?.includes('统一社会信用代码') && firstCell.includes('销售方')) {
          currentInvoice.seller_tax_id = cells[2]?.toString().trim();
        } else if (firstCell?.includes('合计')) {
          // 解析合计信息
          const amountStr = cells[3]?.toString().trim() || '';
          currentInvoice.total_amount = this.parseAmount(amountStr);
        } else if (firstCell?.includes('价税合计')) {
          const amountStr = cells[2]?.toString().trim() || '';
          currentInvoice.total_amount = this.parseAmount(amountStr);
        }
      });

      // 保存最后一张发票
      if (currentInvoice !== null && (currentInvoice as InvoiceData).invoice_number) {
        invoices.push(currentInvoice);
      }

      // 验证和保存数据
      const savedCount = await this.saveInvoices(invoices);

      // 删除临时文件
      fs.unlinkSync(filePath);

      res.json({
        success: true,
        message: `成功导入 ${savedCount} 张发票`,
        totalImported: savedCount
      });

    } catch (error) {
      console.error('导入发票失败:', error);
      res.status(500).json({ error: '导入失败，请检查文件格式' });
    }
  }

  // 获取发票列表
  static async getInvoices(req: Request, res: Response) {
    try {
      const { page = 1, pageSize = 10, search, startDate, endDate } = req.query;

      let sql = `
        SELECT id, invoice_type, invoice_number, issue_date, buyer_name, seller_name,
               total_amount, tax_amount, created_at
        FROM invoices
        WHERE 1=1
      `;
      const params: any[] = [];

      if (search) {
        sql += ` AND (invoice_number LIKE ? OR buyer_name LIKE ? OR seller_name LIKE ?)`;
        params.push(`%${search}%`, `%${search}%`, `%${search}%`);
      }

      if (startDate) {
        sql += ` AND issue_date >= ?`;
        params.push(startDate);
      }

      if (endDate) {
        sql += ` AND issue_date <= ?`;
        params.push(endDate);
      }

      sql += ` ORDER BY issue_date DESC, created_at DESC`;

      // 分页
      const offset = (Number(page) - 1) * Number(pageSize);
      sql += ` LIMIT ? OFFSET ?`;
      params.push(Number(pageSize), offset);

      const invoices = await databaseService.all(sql, params);

      // 获取总数
      let countSql = `SELECT COUNT(*) as total FROM invoices WHERE 1=1`;
      const countParams: any[] = [];

      if (search) {
        countSql += ` AND (invoice_number LIKE ? OR buyer_name LIKE ? OR seller_name LIKE ?)`;
        countParams.push(`%${search}%`, `%${search}%`, `%${search}%`);
      }

      if (startDate) {
        countSql += ` AND issue_date >= ?`;
        countParams.push(startDate);
      }

      if (endDate) {
        countSql += ` AND issue_date <= ?`;
        countParams.push(endDate);
      }

      const countResult = await databaseService.get(countSql, countParams);
      const total = countResult?.total || 0;

      res.json({
        success: true,
        data: invoices,
        pagination: {
          page: Number(page),
          pageSize: Number(pageSize),
          total,
          totalPages: Math.ceil(total / Number(pageSize))
        }
      });

    } catch (error) {
      console.error('获取发票列表失败:', error);
      res.status(500).json({ error: '获取数据失败' });
    }
  }

  // 获取发票详情
  static async getInvoiceById(req: Request, res: Response) {
    try {
      const { id } = req.params;

      // 获取发票主信息
      const invoice = await databaseService.get(`
        SELECT * FROM invoices WHERE id = ?
      `, [id]);

      if (!invoice) {
        return res.status(404).json({ error: '发票不存在' });
      }

      // 获取发票明细
      const details = await databaseService.all(`
        SELECT * FROM invoice_details WHERE invoice_id = ? ORDER BY id
      `, [id]);

      res.json({
        success: true,
        data: {
          ...invoice,
          details: details || []
        }
      });

    } catch (error) {
      console.error('获取发票详情失败:', error);
      res.status(500).json({ error: '获取发票详情失败' });
    }
  }

  // 更新发票信息
  static async updateInvoice(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const updateData: Partial<InvoiceData> = req.body;

      // 检查发票是否存在
      const existing = await databaseService.get(
        'SELECT id FROM invoices WHERE id = ?',
        [id]
      );

      if (!existing) {
        return res.status(404).json({ error: '发票不存在' });
      }

      // 检查发票号码是否重复（如果要修改发票号码）
      if (updateData.invoice_number) {
        const duplicate = await databaseService.get(
          'SELECT id FROM invoices WHERE invoice_number = ? AND id != ?',
          [updateData.invoice_number, id]
        );

        if (duplicate) {
          return res.status(400).json({ error: '发票号码已存在' });
        }
      }

      // 更新发票主表
      const updateFields: string[] = [];
      const params: any[] = [];

      if (updateData.invoice_type !== undefined) {
        updateFields.push('invoice_type = ?');
        params.push(updateData.invoice_type);
      }
      if (updateData.invoice_number !== undefined) {
        updateFields.push('invoice_number = ?');
        params.push(updateData.invoice_number);
      }
      if (updateData.issue_date !== undefined) {
        updateFields.push('issue_date = ?');
        params.push(updateData.issue_date);
      }
      if (updateData.buyer_name !== undefined) {
        updateFields.push('buyer_name = ?');
        params.push(updateData.buyer_name);
      }
      if (updateData.buyer_tax_id !== undefined) {
        updateFields.push('buyer_tax_id = ?');
        params.push(updateData.buyer_tax_id);
      }
      if (updateData.seller_name !== undefined) {
        updateFields.push('seller_name = ?');
        params.push(updateData.seller_name);
      }
      if (updateData.seller_tax_id !== undefined) {
        updateFields.push('seller_tax_id = ?');
        params.push(updateData.seller_tax_id);
      }
      if (updateData.total_amount !== undefined) {
        updateFields.push('total_amount = ?');
        params.push(updateData.total_amount);
      }
      if (updateData.total_amount_chinese !== undefined) {
        updateFields.push('total_amount_chinese = ?');
        params.push(updateData.total_amount_chinese);
      }
      if (updateData.tax_amount !== undefined) {
        updateFields.push('tax_amount = ?');
        params.push(updateData.tax_amount);
      }
      if (updateData.remarks !== undefined) {
        updateFields.push('remarks = ?');
        params.push(updateData.remarks);
      }
      if (updateData.issuer !== undefined) {
        updateFields.push('issuer = ?');
        params.push(updateData.issuer);
      }

      updateFields.push('updated_at = CURRENT_TIMESTAMP');

      if (updateFields.length === 1) {
        return res.status(400).json({ error: '没有要更新的字段' });
      }

      const sql = `UPDATE invoices SET ${updateFields.join(', ')} WHERE id = ?`;
      params.push(id);

      await databaseService.run(sql, params);

      // 如果有明细更新，则删除原有明细并插入新明细
      if (updateData.details && updateData.details.length > 0) {
        // 删除原有明细
        await databaseService.run('DELETE FROM invoice_details WHERE invoice_id = ?', [id]);

        // 插入新明细
        for (const detail of updateData.details) {
          await databaseService.run(
            `INSERT INTO invoice_details (
              invoice_id, item_name, specification, unit, quantity,
              unit_price, amount, tax_rate, tax_amount
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              id,
              detail.item_name,
              detail.specification || null,
              detail.unit || null,
              detail.quantity || null,
              detail.unit_price || null,
              detail.amount,
              detail.tax_rate || null,
              detail.tax_amount || null
            ]
          );
        }
      }

      res.json({
        success: true,
        message: '发票更新成功'
      });

    } catch (error) {
      console.error('更新发票失败:', error);
      res.status(500).json({ error: '更新发票失败' });
    }
  }

  // 删除发票
  static async deleteInvoice(req: Request, res: Response) {
    try {
      const { id } = req.params;

      // 检查发票是否存在
      const existing = await databaseService.get(
        'SELECT id FROM invoices WHERE id = ?',
        [id]
      );

      if (!existing) {
        return res.status(404).json({ error: '发票不存在' });
      }

      // 删除发票（级联删除会自动删除明细）
      await databaseService.run('DELETE FROM invoices WHERE id = ?', [id]);

      res.json({
        success: true,
        message: '发票删除成功'
      });

    } catch (error) {
      console.error('删除发票失败:', error);
      res.status(500).json({ error: '删除发票失败' });
    }
  }

  // 获取发票统计信息
  static async getInvoiceStats(req: Request, res: Response) {
    console.log('=== getInvoiceStats 方法被调用 ===');
    console.log('请求路径:', req.path);
    console.log('请求方法:', req.method);

    try {
      console.log('开始获取统计信息...');

      const stats = await databaseService.all(`
        SELECT
          COUNT(*) as totalInvoices,
          SUM(total_amount) as totalAmount,
          COUNT(DISTINCT buyer_name) as totalBuyers,
          COUNT(DISTINCT seller_name) as totalSellers,
          AVG(total_amount) as avgAmount,
          MAX(total_amount) as maxAmount,
          MIN(total_amount) as minAmount
        FROM invoices
      `);

      console.log('统计查询结果:', stats);
      console.log('第一行数据:', stats[0]);
      console.log('返回数据结构:', {
        success: true,
        data: stats[0] || {}
      });

      res.json({
        success: true,
        data: stats[0] || {}
      });

    } catch (error) {
      console.error('获取统计信息失败:', error);
      res.status(500).json({ error: '获取统计信息失败', details: (error as Error).message });
    }
  }

  // 解析日期字符串
  private static parseDate(dateStr: string): string {
    if (!dateStr) return '';

    // 尝试多种日期格式
    const formats = [
      /^(\d{4})年(\d{1,2})月(\d{1,2})日$/,  // 2024年01月01日
      /^(\d{4})-(\d{1,2})-(\d{1,2})$/,     // 2024-01-01
      /^(\d{4})\/(\d{1,2})\/(\d{1,2})$/,   // 2024/01/01
    ];

    for (const format of formats) {
      const match = dateStr.match(format);
      if (match) {
        const [, year, month, day] = match;
        return `${year}-${month.padStart(2, '0')}-${day.padStart(2, '0')}`;
      }
    }

    return dateStr;
  }

  // 解析金额字符串
  private static parseAmount(amountStr: string): number {
    if (!amountStr) return 0;

    // 移除货币符号和多余字符
    const cleanStr = amountStr.replace(/[¥$￥,\s]/g, '');
    const num = parseFloat(cleanStr);

    return isNaN(num) ? 0 : num;
  }

  // 保存发票数据到数据库
  private static async saveInvoices(invoices: InvoiceData[]): Promise<number> {
    let savedCount = 0;

    for (const invoice of invoices) {
      try {
        // 检查发票是否已存在
        const existing = await databaseService.get(
          'SELECT id FROM invoices WHERE invoice_number = ?',
          [invoice.invoice_number]
        );

        if (existing) {
          console.log(`发票 ${invoice.invoice_number} 已存在，跳过`);
          continue;
        }

        // 插入发票主表
        const result = await databaseService.run(
          `INSERT INTO invoices (
            invoice_type, invoice_number, issue_date, buyer_name, buyer_tax_id,
            seller_name, seller_tax_id, total_amount, total_amount_chinese,
            tax_amount, remarks, issuer
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            invoice.invoice_type,
            invoice.invoice_number,
            invoice.issue_date,
            invoice.buyer_name,
            invoice.buyer_tax_id || null,
            invoice.seller_name,
            invoice.seller_tax_id || null,
            invoice.total_amount,
            invoice.total_amount_chinese || null,
            invoice.tax_amount || null,
            invoice.remarks || null,
            invoice.issuer || null
          ]
        );

        const invoiceId = result.lastID;

        // 插入发票明细（如果有）
        if (invoice.details && invoice.details.length > 0) {
          for (const detail of invoice.details) {
            await databaseService.run(
              `INSERT INTO invoice_details (
                invoice_id, item_name, specification, unit, quantity,
                unit_price, amount, tax_rate, tax_amount
              ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
              [
                invoiceId,
                detail.item_name,
                detail.specification || null,
                detail.unit || null,
                detail.quantity || null,
                detail.unit_price || null,
                detail.amount,
                detail.tax_rate || null,
                detail.tax_amount || null
              ]
            );
          }
        }

        savedCount++;

      } catch (error) {
        console.error(`保存发票 ${invoice.invoice_number} 失败:`, error);
      }
    }

    return savedCount;
  }
}
