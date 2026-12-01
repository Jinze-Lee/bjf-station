"""从 2026-11 设备资产更新表生成网页台账，不推断在线状态、点位或故障明细。

python 工具/导入设备台账.py [Excel 路径]
默认读取本地留档 原始数据/设备台账/设备情况-更新.xlsx。

来源表是“资产行”表：同一型号可能有多行，每行代表一件资产；传感器数量照录。
液流、径向生长、微气象三组按资产名称归并，仅用于网页筛选，不改变来源记录。
"""
import hashlib
import json
import sys
from pathlib import Path

import openpyxl

BASE = Path(__file__).resolve().parent.parent
source = Path(sys.argv[1]) if len(sys.argv) > 1 else BASE / '原始数据/设备台账/设备情况-更新.xlsx'
book = openpyxl.load_workbook(source, data_only=True)
sheet = book['Sheet1']
expected = ['资产名称', '支持联网情况', '品牌', '型号', '年份', '传感器数量']
if [c.value for c in sheet[1]] != expected:
    raise ValueError('表头与预期不符，请核对来源表')

EN_NAMES = {
    '便携式X射线荧光分析仪': 'Portable X-ray fluorescence analyser',
    '便携式植物水势压力室': 'Portable plant water-potential pressure chamber',
    '大气气候与环境集成观测系统': 'Integrated atmospheric climate and environment observation system',
    '分布式植被指数观测仪': 'Distributed vegetation index observation instrument',
    '干湿沉降采样系统': 'Wet and dry deposition sampling system',
    '根系生长监测系统': 'Root growth monitoring system',
    '茎干直径生长变化记录仪': 'Stem diameter growth recorder',
    '径流泥沙实时自动监测仪': 'Real-time runoff and sediment automatic monitor',
    '土壤温室气体排放观测系统': 'Soil greenhouse gas emission observation system',
    '土壤温湿盐自动观测系统': 'Automatic soil temperature, moisture and salinity observation system',
    '宇宙射线中尺度区域土壤水分测量系统': 'Cosmic-ray mesoscale soil moisture measurement system',
    '原位多参数水质分析仪': 'In-situ multi-parameter water quality analyser',
    '植物生长节律在线自动观测系统': 'Online plant phenology automatic observation system',
    '周长生长测定仪': 'Circumference growth meter',
    '植物冠层分析仪': 'Plant canopy analyser',
    '测高测距仪': 'Height and distance meter',
    '树木枝干直径动态监测系统': 'Tree branch and stem diameter dynamic monitoring system',
    '树木液流通量监测系统': 'Tree sap flux monitoring system',
    '分布式森林冠层垂直微气候监测系统': 'Distributed forest canopy vertical microclimate monitoring system',
    '土壤温室气体自动观测系统': 'Automatic soil greenhouse gas observation system',
    '植物叶片生理生化性状原位无损监测系统': 'In-situ non-destructive leaf physiological and biochemical trait monitoring system',
    '森林三维信息监测系统': 'Forest 3D information monitoring system',
    '森林生物多样性动态监测系统': 'Forest biodiversity dynamic monitoring system',
    '大尺度森林群落每木物候高频监测系统': 'Large-scale high-frequency per-tree forest phenology monitoring system',
}


def group_for(name):
    if '液流通量' in name:
        return 'sapflow'
    if any(key in name for key in ('茎干直径', '周长生长', '枝干直径')):
        return 'dendrometer'
    if any(key in name for key in ('微气候', '大气气候')):
        return 'micromet'
    return 'other'


def text(value):
    return '' if value is None else str(value).strip()


records = []
for cells in sheet.iter_rows(min_row=2):
    name, network, brand, model, year, sensors = [c.value for c in cells]
    if all(c.value is None for c in cells):
        continue
    if not isinstance(name, str) or not name or not isinstance(year, int) or type(sensors) is not int or sensors < 0:
        raise ValueError(f'第 {cells[0].row} 行缺少名称、年份或有效传感器数量')
    if name not in EN_NAMES:
        raise ValueError(f'第 {cells[0].row} 行新增了未配置英文名的资产：{name}')
    if network not in (None, '是'):
        raise ValueError(f'第 {cells[0].row} 行联网标记无法识别：{network!r}')
    records.append(dict(
        id=len(records) + 1,
        sourceRow=cells[0].row,
        name=name,
        nameEn=EN_NAMES[name],
        group=group_for(name),
        network=(True if network == '是' else None),
        brand=text(brand),
        model=text(model),
        year=year,
        sensors=sensors,
    ))

if not records:
    raise ValueError('来源表没有资产记录')

summary = {
    'records': len(records),
    'sensors': sum(r['sensors'] for r in records),
    'networkMarked': sum(1 for r in records if r['network'] is True),
    'groups': {},
}
for key in ('sapflow', 'dendrometer', 'micromet', 'other'):
    subset = [r for r in records if r['group'] == key]
    summary['groups'][key] = {
        'records': len(subset),
        'sensors': sum(r['sensors'] for r in subset),
    }

# 当前来源表的完整性校验。表更新后若数字变化，先人工核对，再更新这几项。
expected_summary = {
    'records': 35, 'sensors': 521, 'networkMarked': 11,
    'groups': {
        'sapflow': {'records': 1, 'sensors': 30},
        'dendrometer': {'records': 14, 'sensors': 113},
        'micromet': {'records': 2, 'sensors': 328},
        'other': {'records': 18, 'sensors': 50},
    },
}
if summary != expected_summary:
    raise ValueError(f'来源表合计数与预期不符：{summary!r}')

data = dict(
    sourceFile=source.name,
    sourceSheet=sheet.title,
    sourceSha256=hashlib.sha256(source.read_bytes()).hexdigest(),
    summary=summary,
    records=records,
)
target = BASE / 'js/equipment-inventory-data.js'
target.write_text('/* 由 工具/导入设备台账.py 生成；保留来源行号，勿手改。 */\n'
                  + 'window.EQUIPMENT_INVENTORY = ' + json.dumps(data, ensure_ascii=False, indent=2) + ';\n',
                  encoding='utf-8')
print(f"{summary['records']} 条资产记录，{summary['sensors']} 个传感器，"
      f"{summary['networkMarked']} 条标注可联网；液流 {summary['groups']['sapflow']['sensors']}、"
      f"径向 {summary['groups']['dendrometer']['sensors']}、微气象 {summary['groups']['micromet']['sensors']}"
      f" -> {target}")
