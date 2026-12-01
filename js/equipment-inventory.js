(function () {
    'use strict';
    var root = document.getElementById('equipmentInventory');
    if (!root) { return; }
    var data = window.EQUIPMENT_INVENTORY;
    if (!data || !Array.isArray(data.records)) {
        root.textContent = '设备台账加载失败，请刷新页面。Equipment inventory unavailable. Please reload.';
        return;
    }
    var rows = data.records;
    var groupOrder = ['sapflow', 'dendrometer', 'micromet', 'other'];
    var selected = {group: '', network: ''};
    var dictionaries = {
        zh: {
            title: '监测设备资产与联网情况',
            intro: '按 2026 年更新资产表逐项列出液流、径向生长、微气象和组内其他设备。品牌、型号、年份、传感器数量与联网标记均照录来源表，空白不补猜。',
            stats: ['资产记录', '传感器', '源表标注可联网', '液流 / 径向 / 微气象'],
            groupsTitle: '重点监测系统',
            groupsHint: '点击卡片筛选下方明细',
            groupNames: {sapflow: '液流', dendrometer: '径向生长', micromet: '微气象', other: '其他设备'},
            groupBreakdown: {
                sapflow: '1 套 2026 年监测系统',
                dendrometer: '100 路新系统 + 13 套历史仪器',
                micromet: '327 路冠层 + 1 套常规气象',
                other: '组内其他资产，供筛选查看'
            },
            filterGroup: '设备类别', filterNetwork: '联网情况',
            all: '全部', networkYes: '标注可联网', networkUnknown: '未注明',
            reset: '重置筛选',
            headers: ['序号', '资产名称', '设备类别', '品牌', '型号', '年份', '传感器', '联网情况'],
            caption: '设备资产明细 · 手机可左右滑动查看',
            subtotal: '当前筛选合计', empty: '没有符合条件的设备记录。',
            brandEmpty: '未注明', modelEmpty: '未注明', networkEmpty: '未注明',
            result: function (n, s, k) { return '显示 ' + n + ' / ' + rows.length + ' 条资产记录 · ' + s + ' 个传感器 · ' + k + ' 条标注可联网'; },
            note: '“是”只表示来源表标注支持联网，不代表当前在线或已接入本站。传感器数量按资产行照录，可能包含同一系统的多路通道，不等同于已展示的监测曲线数量。本表未提供运行状态，因此不沿用旧系统汇总里的“良好 / 需检修”。',
            source: '来源：',
            sheet: '工作表 ',
            layoutSummary: '微气象观测点布设参考图（组内资料）',
            layoutCaption: '参考图同时包含微气象、土壤水势 / 温湿度和温室气体观测点；红字“坏”为原图标注，未并入上方资产表，也不代表本次核查状态。',
            openOriginal: '打开原图 ↗',
            imageAlt: 'BJF 与 BEF 样地微气象、土壤和温室气体观测点布设参考图',
            loadError: '设备台账加载失败，请刷新页面。'
        },
        en: {
            title: 'Monitoring equipment assets and connectivity',
            intro: 'Asset-level list of sap-flow, dendrometer, micro-meteorology and other group equipment from the 2026 update. Make, model, year, sensor counts and network flags are transcribed from the source; blanks are not guessed.',
            stats: ['Asset records', 'Sensors', 'Network-marked', 'Sap flow / dendrometer / micro-met'],
            groupsTitle: 'Core monitoring systems',
            groupsHint: 'Select a card to filter the table',
            groupNames: {sapflow: 'Sap flow', dendrometer: 'Dendrometer', micromet: 'Micro-meteorology', other: 'Other equipment'},
            groupBreakdown: {
                sapflow: 'One 2026 monitoring system',
                dendrometer: '100-channel system + 13 legacy instruments',
                micromet: '327 canopy channels + 1 weather system',
                other: 'Other group assets, available to review'
            },
            filterGroup: 'Equipment category', filterNetwork: 'Network flag',
            all: 'All', networkYes: 'Marked network-ready', networkUnknown: 'Not stated',
            reset: 'Reset filters',
            headers: ['No.', 'Asset', 'Category', 'Make', 'Model', 'Year', 'Sensors', 'Network'],
            caption: 'Equipment assets · Swipe horizontally on mobile',
            subtotal: 'Filtered total', empty: 'No equipment records match these filters.',
            brandEmpty: 'Not stated', modelEmpty: 'Not stated', networkEmpty: 'Not stated',
            result: function (n, s, k) { return 'Showing ' + n + ' of ' + rows.length + ' asset records · ' + sensorsText(s) + ' · ' + k + ' network-marked'; },
            note: '“Yes” means only that the source marks the asset as network-capable; it does not mean the asset is currently online or connected to this site. Sensor counts are transcribed per asset row and may include multiple channels in one system, so they are not the number of displayed monitoring series. No operating status is provided in this update, so the earlier good / repair-needed statuses are not carried over.',
            source: 'Source: ',
            sheet: 'sheet ',
            layoutSummary: 'Micro-meteorology station layout reference (group material)',
            layoutCaption: 'The reference also contains soil moisture / water-potential and greenhouse-gas stations. Red “fault” labels belong to the original figure; they are not merged into the asset table and do not represent a current status check.',
            openOriginal: 'Open original ↗',
            imageAlt: 'Reference layout of micro-meteorology, soil and greenhouse-gas stations across BJF and BEF plots',
            loadError: 'Equipment inventory unavailable. Please reload.'
        }
    };
    var words, english, body, foot, result;
    function element(tag, className, text) {
        var node = document.createElement(tag);
        if (className) { node.className = className; }
        if (text !== undefined) { node.textContent = text; }
        return node;
    }
    function sum(records, key) { return records.reduce(function (n, row) { return n + row[key]; }, 0); }
    function recordText(n) { return english ? n + (n === 1 ? ' asset record' : ' asset records') : n + ' 条资产记录'; }
    function sensorsText(n) { return english ? n + (n === 1 ? ' sensor' : ' sensors') : n + ' 个传感器'; }
    function sensorSuffix(n) { return english ? (n === 1 ? 'sensor' : 'sensors') : '个传感器'; }
    function groupRows(group) { return rows.filter(function (row) { return row.group === group; }); }
    function networkText(value) {
        if (value === true) { return words.networkYes; }
        return words.networkUnknown;
    }
    function rangeText(records) {
        var years = records.map(function (row) { return row.year; });
        var lo = Math.min.apply(Math, years), hi = Math.max.apply(Math, years);
        return lo === hi ? String(lo) : lo + '–' + hi;
    }
    function brandText(records) {
        var seen = {};
        records.forEach(function (row) {
            if (row.brand) {
                var key = row.brand.toLowerCase();
                if (!seen[key]) { seen[key] = row.brand; }
            }
        });
        return Object.keys(seen).map(function (key) { return seen[key]; }).join(' / ');
    }
    function filteredRows() {
        return rows.filter(function (row) {
            if (selected.group && row.group !== selected.group) { return false; }
            if (selected.network === 'yes' && row.network !== true) { return false; }
            if (selected.network === 'unknown' && row.network === true) { return false; }
            return true;
        });
    }
    function updateCards() {
        root.querySelectorAll('.inventory-group').forEach(function (card) {
            card.classList.toggle('is-active', card.dataset.group === selected.group);
            card.setAttribute('aria-pressed', card.dataset.group === selected.group ? 'true' : 'false');
        });
    }
    function update() {
        var filtered = filteredRows();
        body.replaceChildren();
        filtered.forEach(function (row) {
            var tr = element('tr');
            tr.dataset.sourceRow = row.sourceRow;
            tr.dataset.group = row.group;
            var cells = [
                row.id,
                english ? row.nameEn : row.name,
                null,
                row.brand || words.brandEmpty,
                row.model || words.modelEmpty,
                row.year,
                row.sensors,
                null
            ];
            cells.forEach(function (value, index) {
                var cell;
                if (index === 1) {
                    cell = element('th', '', value);
                    cell.scope = 'row';
                    cell.title = row.name;
                } else if (index === 2) {
                    cell = element('td');
                    cell.appendChild(element('span', 'inventory-group-tag group-' + row.group, words.groupNames[row.group]));
                } else if (index === 7) {
                    cell = element('td');
                    cell.appendChild(element('span', 'inventory-network' + (row.network === true ? ' on' : ''), networkText(row.network)));
                } else {
                    cell = element('td', [0, 5, 6].indexOf(index) >= 0 ? 'num' : '', value);
                }
                tr.appendChild(cell);
            });
            body.appendChild(tr);
        });
        if (!filtered.length) {
            var empty = element('tr'), cell = element('td', '', words.empty);
            cell.colSpan = 8; empty.appendChild(cell); body.appendChild(empty);
        }
        var sensors = sum(filtered, 'sensors');
        var marked = filtered.filter(function (row) { return row.network === true; }).length;
        foot.replaceChildren();
        var total = element('tr'), label = element('th', '', words.subtotal + ' · ' + recordText(filtered.length));
        label.colSpan = 6; label.scope = 'row'; total.appendChild(label);
        total.appendChild(element('td', 'num', sensors));
        var network = element('td');
        network.appendChild(element('span', 'inventory-network on', marked + ' / ' + filtered.length));
        total.appendChild(network);
        foot.appendChild(total);
        result.textContent = words.result(filtered.length, sensors, marked);
        updateCards();
    }
    function buildGroupCards() {
        var wrap = element('div', 'inventory-groups');
        var head = element('div', 'inventory-groups-head');
        head.appendChild(element('strong', '', words.groupsTitle));
        head.appendChild(element('span', '', words.groupsHint));
        root.appendChild(head);
        groupOrder.slice(0, 3).forEach(function (key) {
            var subset = groupRows(key);
            var card = element('button', 'inventory-group group-' + key);
            card.type = 'button';
            card.dataset.group = key;
            card.setAttribute('aria-pressed', 'false');
            var label = element('span', 'inventory-group-label');
            label.appendChild(element('i', 'inventory-group-dot'));
            label.appendChild(element('span', '', words.groupNames[key]));
            card.appendChild(label);
            var value = element('span', 'inventory-group-value');
            value.appendChild(element('strong', '', sum(subset, 'sensors')));
            value.appendChild(element('small', '', ' ' + sensorSuffix(sum(subset, 'sensors'))));
            card.appendChild(value);
            card.appendChild(element('span', 'inventory-group-meta',
                recordText(subset.length) + ' · ' + rangeText(subset) + (brandText(subset) ? ' · ' + brandText(subset) : '')));
            card.appendChild(element('span', 'inventory-group-breakdown', words.groupBreakdown[key]));
            card.title = words.groupsHint;
            card.addEventListener('click', function () {
                selected.group = selected.group === key ? '' : key;
                root.querySelector('#inventory-group').value = selected.group;
                update();
            });
            wrap.appendChild(card);
        });
        root.appendChild(wrap);
    }
    function buildLayoutReference() {
        var details = element('details', 'inventory-layout');
        details.appendChild(element('summary', '', words.layoutSummary));
        var figure = element('figure');
        var link = element('a');
        link.href = 'images/equipment/microclimate-network-reference.webp';
        link.target = '_blank';
        link.rel = 'noopener';
        var img = element('img');
        img.src = 'images/equipment/microclimate-network-reference.webp?v=20261129';
        img.alt = words.imageAlt;
        img.loading = 'lazy';
        link.appendChild(img);
        figure.appendChild(link);
        var caption = element('figcaption', '', words.layoutCaption + ' ');
        var open = element('a', 'inventory-open-original', words.openOriginal);
        open.href = link.href; open.target = '_blank'; open.rel = 'noopener';
        caption.appendChild(open);
        figure.appendChild(caption);
        details.appendChild(figure);
        root.appendChild(details);
    }
    function render() {
        english = window.Lang && Lang.current === 'en';
        words = dictionaries[english ? 'en' : 'zh'];
        root.replaceChildren();
        root.setAttribute('aria-label', words.title);
        var heading = element('h4', '', words.title);
        heading.id = 'equipmentInventoryTitle';
        root.setAttribute('aria-labelledby', heading.id);
        root.appendChild(heading);
        root.appendChild(element('p', 'inventory-intro', words.intro));

        var stats = element('div', 'inventory-stats');
        var coreRecords = rows.filter(function (row) { return row.group !== 'other'; }).length;
        [rows.length, sum(rows, 'sensors'), rows.filter(function (row) { return row.network === true; }).length, coreRecords].forEach(function (value, index) {
            var card = element('div', 'inventory-stat');
            card.appendChild(element('strong', '', value));
            card.appendChild(element('span', '', words.stats[index]));
            stats.appendChild(card);
        });
        root.appendChild(stats);
        buildGroupCards();

        var filters = element('div', 'inventory-filters');
        [
            {key: 'group', label: words.filterGroup, options: [['', words.all]].concat(groupOrder.map(function (key) { return [key, words.groupNames[key]]; }))},
            {key: 'network', label: words.filterNetwork, options: [['', words.all], ['yes', words.networkYes], ['unknown', words.networkUnknown]]}
        ].forEach(function (spec) {
            var label = element('label');
            label.appendChild(element('span', '', spec.label));
            var select = element('select');
            select.id = 'inventory-' + spec.key;
            spec.options.forEach(function (optionSpec) {
                var option = element('option', '', optionSpec[1]);
                option.value = optionSpec[0];
                select.appendChild(option);
            });
            select.value = selected[spec.key];
            select.addEventListener('change', function () {
                selected[spec.key] = select.value;
                update();
            });
            label.appendChild(select);
            filters.appendChild(label);
        });
        var reset = element('button', '', words.reset);
        reset.type = 'button';
        reset.addEventListener('click', function () {
            selected.group = ''; selected.network = '';
            root.querySelector('#inventory-group').value = '';
            root.querySelector('#inventory-network').value = '';
            update();
        });
        filters.appendChild(reset);
        root.appendChild(filters);

        result = element('p', 'inventory-result');
        result.setAttribute('role', 'status');
        result.setAttribute('aria-live', 'polite');
        root.appendChild(result);

        var wrap = element('div', 'inventory-table-wrap');
        wrap.tabIndex = 0;
        wrap.setAttribute('role', 'region');
        wrap.setAttribute('aria-label', words.caption);
        var table = element('table', 'data-table inventory-table');
        table.appendChild(element('caption', '', words.caption));
        var head = element('thead'), header = element('tr');
        words.headers.forEach(function (text, index) {
            var cell = element('th', [0, 5, 6].indexOf(index) >= 0 ? 'num' : '', text);
            cell.scope = 'col';
            header.appendChild(cell);
        });
        head.appendChild(header);
        table.appendChild(head);
        body = element('tbody');
        foot = element('tfoot');
        table.appendChild(body);
        table.appendChild(foot);
        wrap.appendChild(table);
        root.appendChild(wrap);
        root.appendChild(element('p', 'inventory-note', words.note));
        root.appendChild(element('p', 'inventory-source', words.source + data.sourceFile + ' · ' + words.sheet + data.sourceSheet));
        buildLayoutReference();
        update();
    }
    if (window.Lang) { Lang.onChange(render); }
    render();
}());
