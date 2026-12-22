import csv
import datetime
import json
import os
from collections import Counter
import xlsxwriter

SRC_DIR = os.path.dirname(os.path.abspath(__file__))
BASE = os.path.dirname(SRC_DIR)
DATA = os.path.join(SRC_DIR, 'data')
merged = json.load(open(os.path.join(BASE, 'icve_bank.json'), encoding='utf-8'))
questions = merged['questions']
meta = merged['meta']
official_full = json.load(open(os.path.join(DATA, 'official_review_408.json'), encoding='utf-8'))['questions']

headers = ['序号', '来源', 'sourceKey', '来源题号', '平台题号', '题型', '题干',
           '选项A', '选项B', '选项C', '选项D', '选项E', '选项F',
           '正确答案', '正确选项文本', '解析', '答案版本数',
           '平台题目ID', '考试ID', '任务ID']
widths = [7, 24, 9, 8, 8, 8, 52, 22, 22, 22, 22, 18, 18, 8, 27, 52, 8, 38, 38, 38]

wb = xlsxwriter.Workbook(os.path.join(BASE, 'icve_bank.xlsx'))
fmt_header = wb.add_format({'bold': True, 'font_color': 'white', 'bg_color': '#1F4E78',
                            'align': 'center', 'valign': 'vcenter', 'border': 1, 'border_color': '#A6A6A6'})
fmt_cell = wb.add_format({'valign': 'top', 'text_wrap': True, 'border': 1, 'border_color': '#D9D9D9'})
fmt_center = wb.add_format({'valign': 'top', 'align': 'center', 'border': 1, 'border_color': '#D9D9D9'})
fmt_title = wb.add_format({'bold': True, 'font_size': 14, 'font_color': '#1F4E78'})
fmt_label = wb.add_format({'bold': True, 'valign': 'top', 'border': 1, 'border_color': '#D9D9D9', 'bg_color': '#EAF1FB'})
fmt_text = wb.add_format({'text_wrap': True, 'valign': 'top', 'border': 1, 'border_color': '#D9D9D9'})

def row_of(i, q):
    opts = {o['key']: o['text'] for o in q.get('options', [])}
    return [i, q.get('source', ''), q.get('sourceKey', ''), q.get('no', ''), q.get('platformNo', ''),
            q.get('type', ''), q.get('stem', ''),
            opts.get('A', ''), opts.get('B', ''), opts.get('C', ''), opts.get('D', ''), opts.get('E', ''), opts.get('F', ''),
            q.get('answer', ''), '；'.join(q.get('answerTexts', [])), q.get('explanation', ''),
            len(q.get('variants', [])), q.get('id', ''), q.get('examId', ''), q.get('taskId', '')]

def add_question_sheet(name, qs):
    ws = wb.add_worksheet(name)
    ws.set_row(0, 28)
    for c, h in enumerate(headers):
        ws.write(0, c, h, fmt_header)
    for n, q in enumerate(qs, 1):
        vals = row_of(n, q)
        for c, v in enumerate(vals):
            ws.write(n, c, v, fmt_center if c in (0, 2, 3, 4, 5, 13, 16) else fmt_cell)
        lines = max(1, len(str(q.get('stem', ''))) // 28 + 1, len(str(q.get('explanation', ''))) // 30 + 1)
        ws.set_row(n, min(120, 16 * lines + 6))
    ws.freeze_panes(1, 0)
    ws.autofilter(0, 0, len(qs) + 1, len(headers) - 1)
    for c, w in enumerate(widths):
        ws.set_column(c, c, w)
    return ws

new_questions = [q for q in questions if q.get('sourceKey') not in ('r1', 'r2')]
add_question_sheet(f'全部题库({len(questions)})', questions)
add_question_sheet(f'新增作业题({len(new_questions)})', new_questions)
add_question_sheet('复习题1(211)', [q for q in official_full if q.get('sourceKey') == 'r1'])
add_question_sheet('复习题2(197原卷)', [q for q in official_full if q.get('sourceKey') == 'r2'])

# Source statistics
ws = wb.add_worksheet('来源统计')
ws.set_column(0, 0, 28)
ws.set_column(1, 1, 12)
ws.set_column(2, 2, 12)
ws.set_column(3, 3, 12)
ws.set_column(4, 4, 12)
ws.set_column(5, 5, 12)
ws.set_column(6, 6, 14)
ws.set_column(7, 7, 14)
ws.set_column(8, 8, 100)
ws.write(0, 0, '来源', fmt_header)
ws.write(0, 1, 'sourceKey', fmt_header)
ws.write(0, 2, '总题数', fmt_header)
ws.write(0, 3, '客观题', fmt_header)
ws.write(0, 4, '跳过主观题', fmt_header)
ws.write(0, 5, '作主条目', fmt_header)
ws.write(0, 6, '新增唯一题', fmt_header)
ws.write(0, 7, '考试ID', fmt_header)
ws.write(0, 8, '任务ID', fmt_header)
r = 1
ws.write(r, 0, '复习题1（官方 Word）', fmt_cell)
ws.write(r, 2, sum(1 for q in official_full if q.get('sourceKey') == 'r1'), fmt_center)
ws.write(r, 3, sum(1 for q in official_full if q.get('sourceKey') == 'r1'), fmt_center)
r += 1
ws.write(r, 0, '复习题2（官方 Word）', fmt_cell)
ws.write(r, 2, sum(1 for q in official_full if q.get('sourceKey') == 'r2'), fmt_center)
ws.write(r, 3, sum(1 for q in official_full if q.get('sourceKey') == 'r2'), fmt_center)
r += 1
for label, info in meta.get('sources', {}).items():
    ws.write(r, 0, label, fmt_cell)
    ws.write(r, 1, info.get('sourceKey', ''), fmt_center)
    ws.write(r, 2, info.get('totalItems', 0), fmt_center)
    ws.write(r, 3, info.get('objectiveItems', 0), fmt_center)
    ws.write(r, 4, info.get('subjectiveSkipped', 0), fmt_center)
    ws.write(r, 5, info.get('usedForBase', 0), fmt_center)
    ws.write(r, 6, info.get('newUniqueWithBase', 0), fmt_center)
    ws.write(r, 7, info.get('examId', ''), fmt_cell)
    ws.write(r, 8, info.get('taskId', ''), fmt_cell)
    r += 1
for item in meta.get('unavailable', []):
    ws.write(r, 0, item.get('name', ''), fmt_cell)
    ws.write(r, 8, item.get('reason', ''), fmt_cell)
    r += 1

# Answer variants
vs = wb.add_worksheet(f"答案版本({sum(len(q.get('variants', [])) for q in questions)})")
vheaders = ['主条目序号', '题型', '题干', '主来源', '主答案', '版本来源', '版本考试ID', '版本答案', '按考试回退', '版本题目ID']
vwidths = [8, 8, 58, 22, 24, 24, 38, 24, 10, 38]
for c, h in enumerate(vheaders):
    vs.write(0, c, h, fmt_header)
row = 1
idx_of = {id(q): i + 1 for i, q in enumerate(questions, 1)}
for q in questions:
    for v in q.get('variants', []):
        vals = [idx_of[id(q)], q.get('type', ''), q.get('stem', ''), q.get('source', ''),
                '；'.join(q.get('answerTexts', [])), v.get('source', ''), v.get('examId', ''),
                '；'.join(v.get('answerTexts', [])), '是' if v.get('fallback', True) else '否', v.get('id', '')]
        for c, val in enumerate(vals):
            vs.write(row, c, val, fmt_center if c in (0, 1, 8) else fmt_cell)
        row += 1
vs.freeze_panes(1, 0)
vs.autofilter(0, 0, row, len(vheaders) - 1)
for c, w in enumerate(vwidths):
    vs.set_column(c, c, w)

# Notes / validation summary
notes = wb.add_worksheet('说明')
notes.set_column(0, 0, 30)
notes.set_column(1, 1, 110)
notes.write(0, 0, '项目', fmt_header)
notes.write(0, 1, '内容', fmt_header)
summary = [
    ('题库名称', meta.get('name', '')),
    ('生成时间', meta.get('generatedAt', '')),
    ('去重后题目总数', meta.get('total', 0)),
    ('原有复习题去重数', meta.get('officialUnique', 0)),
    ('本次作业新增唯一题', meta.get('newUniqueFromAssignments', 0)),
    ('含答案版本的题目数', meta.get('variantEntries', 0)),
    ('答案版本条数', meta.get('variants', 0)),
    ('跳过的问答题/简答题', meta.get('subjectiveSkipped', 0)),
    ('已处理原始客观题', meta.get('rawRows', 0)),
    ('官方复习题', '复习题1、复习题2（官方 Word 校对，408/408 答案一致）'),
    ('作业题来源', '模块二～模块七作业1（客观题）、TR_1～TR_6、第1～第6次作业（共用）'),
    ('去重规则', '按题干精确去重；平台题干有错别字或改写时保留独立条目，便于自动匹配。'),
    ('答案版本规则', '同一题干在不同作业里的平台答案不一致时，保留主答案并记录 variants；脚本按当前作业 ID 优先匹配，找不到则用主答案。'),
]
for i, (k, v) in enumerate(summary, 1):
    notes.write(i, 0, k, fmt_label)
    notes.write(i, 1, v, fmt_text)
row = 1 + len(summary)
for add in meta.get('notes', []):
    notes.write(row, 0, '备注', fmt_label)
    notes.write(row, 1, add, fmt_text)
    row += 1

wb.close()

# CSV: deduplicated main bank.
csv_headers = ['序号', '来源', 'sourceKey', '来源题号', '题型', '题干',
               '选项A', '选项B', '选项C', '选项D', '选项E', '选项F',
               '正确答案', '正确选项文本', '解析', '答案版本数', '平台题目ID', '考试ID', '任务ID']
with open(os.path.join(BASE, 'icve_bank.csv'), 'w', encoding='utf-8-sig', newline='') as f:
    writer = csv.writer(f, lineterminator='\n')
    writer.writerow(csv_headers)
    for i, q in enumerate(questions, 1):
        opts = {o['key']: o['text'] for o in q.get('options', [])}
        writer.writerow([i, q.get('source', ''), q.get('sourceKey', ''), q.get('no', ''), q.get('type', ''),
                         q.get('stem', ''), opts.get('A', ''), opts.get('B', ''), opts.get('C', ''),
                         opts.get('D', ''), opts.get('E', ''), opts.get('F', ''),
                         q.get('answer', ''), '；'.join(q.get('answerTexts', [])),
                         q.get('explanation', ''), len(q.get('variants', [])),
                         q.get('id', ''), q.get('examId', ''), q.get('taskId', '')])

print('xlsx bytes', os.path.getsize(os.path.join(BASE, 'icve_bank.xlsx')))
print('csv bytes', os.path.getsize(os.path.join(BASE, 'icve_bank.csv')))
print('sheets:', '全部题库', '新增作业题', '复习题1(211)', '复习题2(197原卷)', '来源统计', '答案版本', '说明')
print('new', len(new_questions), 'variant rows', sum(len(q.get('variants', [])) for q in questions))
