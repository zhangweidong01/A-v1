#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
A股盘后复盘工具 - 本地服务器
提供API接口用于数据的增删改查，数据保存到本地JSON文件
"""

import http.server
import json
import os
from datetime import datetime
from urllib.parse import urlparse, parse_qs

# 数据文件路径
DATA_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data.json')

class StockReviewHandler(http.server.BaseHTTPRequestHandler):

    def do_GET(self):
        """处理GET请求 - 提供静态文件和API查询"""
        parsed_path = urlparse(self.path)

        # API: 获取所有数据
        if parsed_path.path == '/api/data':
            self.send_json_response(self.get_all_data())
            return

        # 默认提供静态文件
        self.serve_static_file()

    def do_POST(self):
        """处理POST请求 - 保存/更新数据"""
        parsed_path = urlparse(self.path)

        # API: 保存数据
        if parsed_path.path == '/api/save':
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            try:
                data = json.loads(post_data.decode('utf-8'))
                result = self.save_data(data)
                self.send_json_response(result)
            except Exception as e:
                self.send_json_response({'success': False, 'error': str(e)}, 400)
            return

        # API: 删除数据
        if parsed_path.path == '/api/delete':
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            try:
                data = json.loads(post_data.decode('utf-8'))
                date = data.get('date')
                if not date:
                    raise ValueError('缺少日期参数')
                result = self.delete_data(date)
                self.send_json_response(result)
            except Exception as e:
                self.send_json_response({'success': False, 'error': str(e)}, 400)
            return

        # API: 清空所有数据
        if parsed_path.path == '/api/clear':
            result = self.clear_all_data()
            self.send_json_response(result)
            return

        self.send_error(404)

    def serve_static_file(self):
        """提供静态文件服务"""
        file_path = urlparse(self.path).path
        if file_path == '/' or file_path == '/index.html':
            file_path = '/index.html'

        # 构建完整文件路径
        base_dir = os.path.dirname(os.path.abspath(__file__))
        full_path = os.path.join(base_dir, file_path.lstrip('/'))

        # 检查文件是否存在
        if not os.path.exists(full_path) or not os.path.isfile(full_path):
            self.send_error(404)
            return

        # 读取并返回文件内容
        try:
            with open(full_path, 'rb') as f:
                content = f.read()

            # 设置Content-Type
            content_type = 'text/html'
            if file_path.endswith('.js'):
                content_type = 'application/javascript'
            elif file_path.endswith('.css'):
                content_type = 'text/css'
            elif file_path.endswith('.json'):
                content_type = 'application/json'
            elif file_path.endswith('.txt'):
                content_type = 'text/plain'

            self.send_response(200)
            self.send_header('Content-Type', content_type)
            self.send_header('Content-Length', len(content))
            self.end_headers()
            self.wfile.write(content)
        except Exception as e:
            self.send_error(500, str(e))

    def get_all_data(self):
        """获取所有数据"""
        try:
            if os.path.exists(DATA_FILE):
                with open(DATA_FILE, 'r', encoding='utf-8') as f:
                    data = json.load(f)
            else:
                data = []

            # 按日期排序
            data.sort(key=lambda x: x.get('date', ''))
            return {'success': True, 'data': data}
        except Exception as e:
            return {'success': False, 'error': str(e)}

    def save_data(self, new_record):
        """保存或更新数据"""
        try:
            # 读取现有数据
            if os.path.exists(DATA_FILE):
                with open(DATA_FILE, 'r', encoding='utf-8') as f:
                    data = json.load(f)
            else:
                data = []

            # 检查是否已存在该日期的记录
            existing_index = None
            for i, record in enumerate(data):
                if record.get('date') == new_record.get('date'):
                    existing_index = i
                    break

            if existing_index is not None:
                # 更新现有记录
                data[existing_index] = new_record
            else:
                # 添加新记录
                data.append(new_record)

            # 按日期排序
            data.sort(key=lambda x: x.get('date', ''))

            # 保存到文件
            with open(DATA_FILE, 'w', encoding='utf-8') as f:
                json.dump(data, f, ensure_ascii=False, indent=2)

            return {'success': True, 'message': '数据保存成功'}
        except Exception as e:
            return {'success': False, 'error': str(e)}

    def delete_data(self, date):
        """删除指定日期的数据"""
        try:
            if not os.path.exists(DATA_FILE):
                return {'success': False, 'error': '数据文件不存在'}

            with open(DATA_FILE, 'r', encoding='utf-8') as f:
                data = json.load(f)

            # 过滤掉指定日期的记录
            new_data = [record for record in data if record.get('date') != date]

            # 保存
            with open(DATA_FILE, 'w', encoding='utf-8') as f:
                json.dump(new_data, f, ensure_ascii=False, indent=2)

            return {'success': True, 'message': '数据删除成功'}
        except Exception as e:
            return {'success': False, 'error': str(e)}

    def clear_all_data(self):
        """清空所有数据"""
        try:
            if os.path.exists(DATA_FILE):
                os.remove(DATA_FILE)
            return {'success': True, 'message': '所有数据已清空'}
        except Exception as e:
            return {'success': False, 'error': str(e)}

    def send_json_response(self, data, status_code=200):
        """发送JSON响应"""
        response = json.dumps(data, ensure_ascii=False)
        self.send_response(status_code)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()
        self.wfile.write(response.encode('utf-8'))

    def log_message(self, format, *args):
        """自定义日志格式"""
        print(f"[{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}] {args[0]}")


def run_server(port=8899):
    """启动服务器"""
    try:
        server_address = ('', port)
        httpd = http.server.HTTPServer(server_address, StockReviewHandler)
        
        print("=" * 50)
        print("  A股盘后复盘工具 - 服务器启动成功")
        print("=" * 50)
        print(f"访问地址: http://localhost:{port}")
        print(f"数据文件: {DATA_FILE}")
        print()
        print("提示:")
        print("  - 请勿关闭此窗口")
        print("  - 按 Ctrl+C 可停止服务器")
        print("  - 最小化窗口即可在后台运行")
        print("=" * 50)
        print()

        httpd.serve_forever()
    except OSError as e:
        if 'Address already in use' in str(e) or 'errno 10048' in str(e).lower():
            print(f"[错误] 端口{port}已被占用！")
            print()
            print("解决方法:")
            print(f"  1. 检查是否有其他程序占用端口{port}")
            print(f"  2. 在命令行运行: netstat -ano | findstr :{port}")
            print(f"  3. 关闭占用的程序，或修改此文件中的端口号")
        else:
            print(f"[错误] 服务器启动失败: {e}")
        print()
        input("按回车键退出...")
    except KeyboardInterrupt:
        print("\n服务器已停止")
        httpd.server_close()
    except Exception as e:
        print(f"[错误] 未知错误: {e}")
        print()
        input("按回车键退出...")


if __name__ == '__main__':
    run_server()
