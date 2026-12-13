/* ==========================================================================
 * 北京森林站数字化与观测体系扩展模块（双语 + 双主题）
 * 数据依据：《植物所台站1_北京森林站_工程建设项目实施方案》及《附表1–6》
 * 仅展示公开科学观测格局、传输拓扑、数据产品、里程碑与核心团队角色，
 * 不包含预算、个人联系方式或安全运维边界细节。
 * ========================================================================== */
(function () {
    'use strict';

    var state = {
        sysView: 'system',   /* system | network | freq */
        topoNode: 'field',   /* field | edge | links | station | institute */
        tierIdx: 0           /* 0..3 */
    };

    function isZh() {
        return window.Lang && window.Lang.current === 'zh';
    }

    function pick(zh, en) {
        return isZh() ? zh : en;
    }

    function esc(s) {
        return String(s == null ? '' : s)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    /* ----------------------------------------------------------------------
     * 1. 台站核心指标 + 6 大样地 + 9 类观测设施
     * ---------------------------------------------------------------------- */
    var KPIS = [
        { val: '30+', valEn: '30+', lblZh: '余年长期定位观测积累（~1,600 万条记录）', lblEn: 'Years of observation (~16M historical records)' },
        { val: '53 / 190', valEn: '53 / 190', lblZh: '水土气生人工观测项目 / 监测指标', lblEn: 'Manual observation items / indicators' },
        { val: '164', valEn: '164', lblZh: '台套自动连续观测系统（228 传感器 / 88 采集器）', lblEn: 'Automated observation systems (228 sensors)' },
        { val: '6 + 11.5 ha', valEn: '6 + 11.5 ha', lblZh: '大固定样地 + 无人机 LiDAR/光谱监测区', lblEn: 'Core plots + UAV LiDAR & spectral zone' }
    ];

    var PLOTS = [
        {
            code: 'BJFZH01', area: '2,100 m²',
            zh: '落叶阔叶混交林综合观测场', en: 'Deciduous Broadleaf Mixed Forest Comprehensive Plot',
            descZh: '核心综合样地，布设枝干径向(44)、液流(7)、植被指数(4)、土壤温湿盐(2)、温室气体(1)及冠层铁塔物候相机(5)。',
            descEn: 'Primary comprehensive plot with dendrometers (44), sap flow (7), NDVI (4), soil T/M/EC (2), GHG (1), and canopy tower phenocams (5).'
        },
        {
            code: 'BJFFZ01', area: '900 m²',
            zh: '油松林辅助观测场', en: 'Chinese Pine (Pinus tabuliformis) Auxiliary Plot',
            descZh: '典型针叶林辅助样地，布设树木枝干直径动态监测(8)、土壤温湿盐(2)与分布式植被指数观测仪(1)。',
            descEn: 'Coniferous auxiliary plot equipped with dendrometers (8), soil T/M/EC sensors (2), and distributed vegetation index sensor (1).'
        },
        {
            code: 'BJFFZ02', area: '1,200 m²',
            zh: '华北落叶松林辅助观测场', en: 'North China Larch (Larix principis-rupprechtii) Plot',
            descZh: '亚高山人工落叶松林样地，布设枝干直径动态监测(20)、液流(7)、分布式植被指数(3)与土壤温湿盐(2)。',
            descEn: 'Subalpine larch plantation plot with dendrometers (20), sap flow (7), vegetation index sensors (3), and soil T/M/EC (2).'
        },
        {
            code: 'BJFFZ03', area: '600 m²',
            zh: '辽东栎林辅助观测场', en: 'Liaodong Oak (Quercus wutaishanica) Auxiliary Plot',
            descZh: '暖温带地带性栎林群落长期定位样地，开展乔木群落结构、更新动态与土壤生态过程人工及联网补点观测。',
            descEn: 'Zonal warm-temperate oak community plot for long-term stand dynamics, regeneration, and soil process monitoring.'
        },
        {
            code: 'BJFFZ04', area: '600 m²',
            zh: '白桦林辅助观测场', en: 'White Birch (Betula platyphylla) Auxiliary Plot',
            descZh: '次生先锋阔叶林样地，布设树木枝干直径动态监测系统(8)，追踪径向生长与群落演替过程。',
            descEn: 'Secondary birch pioneer forest plot with dendrometers (8) tracking radial stem growth and community succession.'
        },
        {
            code: 'BJFQX01', area: '300 m²',
            zh: '综合气象要素观测场', en: 'Comprehensive Meteorological Observation Field',
            descZh: '布设大气气候与环境集成观测系统(1)、宇宙射线中尺度土壤水分仪(1)及植物生长节律物候相机(2)。',
            descEn: 'Equipped with integrated meteorology system (1), cosmic-ray soil moisture probe (1), and phenology cameras (2).'
        }
    ];

    var FACILITIES = [
        { zh: '冠层观测铁塔', en: 'Canopy Tower', count: '4 m²' },
        { zh: '落叶阔叶混交林永久样地', en: 'Mixed Forest Plot', count: '2,100 m²' },
        { zh: '油松林永久样地', en: 'Pine Plot', count: '900 m²' },
        { zh: '华北落叶松林永久样地', en: 'Larch Plot', count: '1,200 m²' },
        { zh: '辽东栎林永久样地', en: 'Oak Plot', count: '600 m²' },
        { zh: '白桦林永久样地', en: 'Birch Plot', count: '600 m²' },
        { zh: '自动/人工气象观测场', en: 'Weather Station', count: '300 m²' },
        { zh: '天然径流流水堰', en: 'Streamflow Weir', count: '15 m²' },
        { zh: '无人机 LiDAR 与高/多光谱监测区', en: 'UAV LiDAR & Spectral Zone', count: '115,260 m²' }
    ];

    /* ----------------------------------------------------------------------
     * 2. 164 台套自动观测系统分类统计（来自附表 3）
     * ---------------------------------------------------------------------- */
    var SYS_VIEWS = {
        system: [
            { zh: '树木枝干直径动态监测系统', en: 'Tree Dendrometer Systems', metaZh: '30 分钟 · 混交林/油松/落叶松/白桦/无人机区', metaEn: '30-min · 5 plots & UAV zone', val: 106 },
            { zh: '树木液流通量监测系统', en: 'Sap Flow Flux Systems', metaZh: '30 分钟 · 混交林永久样地 & 无人机区', metaEn: '30-min · Mixed forest & UAV zone', val: 13 },
            { zh: '林下微气象监测系统', en: 'Understory Microclimate Systems', metaZh: '30 分钟 · 11.5 ha 无人机监测区', metaEn: '30-min · 11.5 ha UAV monitoring zone', val: 12 },
            { zh: '分布式植被指数观测仪', en: 'Distributed Vegetation Index Sensors', metaZh: '30 分钟 · 混交林 / 油松 / 落叶松样地', metaEn: '30-min · Mixed / Pine / Larch plots', val: 8 },
            { zh: '多通道土壤温室气体观测系统', en: 'Multi-channel Soil GHG Systems', metaZh: '30 分钟 · 无人机激光雷达监测区', metaEn: '30-min · UAV LiDAR monitoring zone', val: 8 },
            { zh: '植物生长节律在线自动观测系统', en: 'Automated Phenology Cameras', metaZh: '半日 · 冠层铁塔(5) + 气象场(2)', metaEn: 'Half-day · Canopy tower (5) + Met (2)', val: 7 },
            { zh: '土壤温湿盐自动观测系统', en: 'Soil T/M/EC Automated Systems', metaZh: '30 分钟 · 混交林 / 油松 / 落叶松样地', metaEn: '30-min · Mixed / Pine / Larch plots', val: 6 },
            { zh: '其他核心专项系统（4 类各 1 套）', en: 'Specialized Core Systems (4 × 1 set)', metaZh: '宇宙射线土壤水分 · 大气集成 · 土壤温室气体 · 流水堰径流泥沙', metaEn: 'Cosmic-ray soil · Integrated met · Soil GHG · Weir runoff', val: 4 }
        ],
        network: [
            { zh: '待联网改造（离线存量设备）', en: 'Offline / Pending Network Upgrade', metaZh: '将通过 LoRa / 无线网桥 / 铠装光纤统一接入站侧汇聚节点', metaEn: 'Target for LoRa / 5.8 GHz bridge / armored fiber integration', val: 107 },
            { zh: '4G 无线回传（现有在线）', en: '4G Cellular Telemetry (Existing)', metaZh: '通过物联网专网与站侧加密隧道直传汇聚', metaEn: 'Migrating to encrypted station-first tunnel aggregation', val: 51 },
            { zh: '3G 无线回传（待升级改造）', en: '3G Cellular Telemetry (Upgrading)', metaZh: '随站区网络升级迁移至 4G/5G 或有线/网桥通道', metaEn: 'Upgrading to 4G/5G or wired/wireless bridge links', val: 6 }
        ],
        freq: [
            { zh: '30 分钟高频连续采集', en: '30-Minute High-Frequency Sampling', metaZh: '液流、径向生长、微气象、土壤温湿盐、植被指数、温室气体、宇宙射线', metaEn: 'Sap flow, dendrometer, microclimate, soil, NDVI, GHG, cosmic-ray', val: 156 },
            { zh: '半日影像采集', en: 'Half-Day Imagery Capture', metaZh: '冠层铁塔与气象场植物生长节律物候相机', metaEn: 'Canopy tower & met station phenology cameras', val: 7 },
            { zh: '小时级监测', en: 'Hourly Monitoring', metaZh: '天然径流流水堰径流泥沙实时自动监测仪', metaEn: 'Streamflow weir runoff & sediment monitor', val: 1 }
        ]
    };

    /* ----------------------------------------------------------------------
     * 3. 无线与有线融合传输拓扑节点详情
     * ---------------------------------------------------------------------- */
    var TOPO_NODES = {
        field: {
            zh: '<strong>野外样地感知群（6 大样地 + 9 类设施）</strong>：涵盖落叶阔叶混交林综合观测场、4 处辅助林分样地、气象观测场、冠层铁塔、流水堰及 11.5 公顷无人机 LiDAR/光谱监测区，共 164 台套自动观测设备（SDI-12 / RS232 / RS485 / RJ45 / 4G）。',
            en: '<strong>Field Plot Sensing Layer (6 Plots + 9 Facilities)</strong>: Covers the mixed broadleaf plot, 4 auxiliary forest plots, weather station, canopy tower, weir, and 11.5 ha UAV LiDAR/spectral zone with 164 automated observation systems (SDI-12 / RS232 / RS485 / RJ45 / 4G).'
        },
        edge: {
            zh: '<strong>样地级边缘节点与本地缓存</strong>：部署工业级边缘网关与标准化协议适配模块，实现异构设备协议统一转换、本地循环缓存与断点续传，确保山区弱网环境下观测数据不丢失。',
            en: '<strong>Plot-Level Edge Nodes & Local Cache</strong>: Industrial edge gateways with standardized protocol adapters normalize heterogeneous sensor outputs and provide local ring-buffer caching with resume-on-reconnect.'
        },
        links: {
            zh: '<strong>四类无线/有线混合回传链路</strong>：综合场与气象场等近距/高带宽点位优先铺设<strong>防鼠咬铠装光纤</strong>与 <strong>5.8 GHz 工业级无线网桥</strong>；林下分散节点采用 <strong>LoRa 无线自组网</strong>；辽东栎林/白桦林等远距或遮挡点位采用 <strong>4G/5G 加密隧道</strong>，重要链路配置冗余。',
            en: '<strong>Hybrid Wireless & Wired Backhaul Links</strong>: Combines <strong>armored rodent-proof fiber</strong> and <strong>5.8 GHz industrial wireless bridges</strong> for core plots, <strong>LoRa wireless mesh</strong> for understory nodes, and <strong>encrypted 4G/5G tunnels</strong> for remote or terrain-shaded plots.'
        },
        station: {
            zh: '<strong>台站统一收口层（站侧第一落点）</strong>：部署抗潮工业级工作站、轻量级 NAS 短期循环缓存与 UPS 不间断电源，所有野外数据先收敛至台站节点，再经统一加密出口与 VPN/SD-WAN 隧道直传植物所数据中心。',
            en: '<strong>Station Convergence Node (First Landing Point)</strong>: Moisture-proof industrial workstation, lightweight NAS ring buffer, and UPS ensure all field data land locally at the station first before encrypted VPN/SD-WAN uplink.'
        },
        institute: {
            zh: '<strong>植物所数据中心 & 院级「野外台站数智网」</strong>：依托所级集中存储与新增 GPU 算力运行数据汇聚、服务展示与智能安全运管四套系统，并向上与 CERN 数据中心及院级「野外台站数智网」互联互通。',
            en: '<strong>IBCAS Data Center & CAS Smart Field Network</strong>: Runs data aggregation, service portal, and smart O&M systems on institute storage + GPU compute, linking upward to CERN Data Center and CAS Smart Field Network.'
        }
    };

    /* ----------------------------------------------------------------------
     * 4. 四级数智监测架构（实施方案 图 2）
     * ---------------------------------------------------------------------- */
    var TIERS = [
        {
            numZh: '第 1 级', numEn: 'TIER 1',
            nameZh: '野外感知层', nameEn: 'Field Sensing',
            descZh: '6 大样地、9 类设施与 11.5 ha 无人机监测区多源设备，边缘缓存与断点续传。',
            descEn: 'Multi-source sensors across 6 plots, 9 facilities & 11.5 ha UAV zone with edge caching.',
            detailZh: '<strong>第 1 级 · 野外感知层</strong>：覆盖水、土、气、生 164 台套自动系统与人工采集终端（53 项 190 个指标），通过样地级边缘节点实现协议适配、边缘预处理与断点续传，经 LoRa、铠装光纤、5.8 GHz 无线网桥及 4G/5G 链路汇聚。',
            detailEn: '<strong>Tier 1 · Field Sensing</strong>: Covers 164 automated systems and manual sampling (53 items, 190 indicators) with plot-level edge preprocessing, resume-on-reconnect, and LoRa / fiber / 5.8 GHz bridge / 4G-5G backhaul.'
        },
        {
            numZh: '第 2 级', numEn: 'TIER 2',
            nameZh: '台站收口层', nameEn: 'Station Convergence',
            descZh: '抗潮工作站 + 轻量 NAS 短期缓存 + UPS，实现数据第一落点回归台站。',
            descEn: 'Industrial workstation + lightweight NAS + UPS anchoring first data landing on-site.',
            detailZh: '<strong>第 2 级 · 台站收口层</strong>：在站区建设轻量级数据收口节点，配置防潮密封与 UPS 保障，部署边界控制与加密传输网关，实现观测数据 100% 加密可控并直传研究所数据中心。',
            detailEn: '<strong>Tier 2 · Station Convergence</strong>: Lightweight station convergence node with moisture protection, UPS, and encrypted gateway ensuring 100% controlled, encrypted uplink to the institute data center.'
        },
        {
            numZh: '第 3 级', numEn: 'TIER 3',
            nameZh: '所级处理层', nameEn: 'Institute Processing',
            descZh: '植物所数据中心集中存储与 GPU 算力，部署汇聚、服务与安全运管四套系统。',
            descEn: 'IBCAS centralized storage & GPU compute hosting 4 core management & service systems.',
            detailZh: '<strong>第 3 级 · 所级处理层</strong>：依托植物所数据中心扩充集中存储与专业 GPU 显卡（支撑无人机遥感与深度学习反演），部署数据汇聚管理、服务展示、智能运管与安全韧性保障四套核心系统，清洗迁移约 1,600 万条历史记录。',
            detailEn: '<strong>Tier 3 · Institute Processing</strong>: Expands IBCAS storage & GPU nodes for UAV/deep-learning workflows, deploying 4 core systems and migrating ~16M historical records.'
        },
        {
            numZh: '第 4 级', numEn: 'TIER 4',
            nameZh: '院级汇交与纳管层', nameEn: 'CAS & CERN Aggregation',
            descZh: '对接 CERN 数据中心与院级「野外台站数智网」，支撑规范汇交与共享服务。',
            descEn: 'Connects to CERN Data Center and CAS Smart Field Network for unified governance & sharing.',
            detailZh: '<strong>第 4 级 · 院级汇交与统一纳管层</strong>：作为院级「示范引领站」，通过加密专网通道向上对接 CERN 数据中心与院级「野外台站数智网」控制平台，实现规定数据汇交率 ≥ 90%、全站设备统一纳管与科研数据共享服务。',
            detailEn: '<strong>Tier 4 · CAS & CERN Aggregation</strong>: Serves as a CAS Demonstration Station, connecting to CERN Data Center and CAS Smart Network with ≥ 90% mandated data submission and unified device governance.'
        }
    ];

    /* ----------------------------------------------------------------------
     * 5. 数据产品（常规 + AI Ready）与 2026–2027 里程碑
     * ---------------------------------------------------------------------- */
    var PRODUCTS = [
        {
            isAi: true,
            tagZh: 'AI Ready 数据集 1', tagEn: 'AI Ready Dataset 1',
            titleZh: '森林生长与水分利用高频数据集', titleEn: 'High-Frequency Forest Growth & Water-Use Dataset',
            descZh: '融合树干液流、树干径向变化、土壤水热与气象连续观测，完成多源质控、时间对齐与智能插补，直接支撑生理生态过程反演。',
            descEn: 'Fuses sap flow, dendrometer, soil moisture/heat, and meteorology with multi-source QC, time alignment, and intelligent gap-filling.'
        },
        {
            isAi: true,
            tagZh: 'AI Ready 数据集 2', tagEn: 'AI Ready Dataset 2',
            titleZh: '山地森林微气候时空动态数据集', titleEn: 'Mountain Forest Microclimate Spatiotemporal Dataset',
            descZh: '整合林下微气象阵列、长期气象场、地形因子与植被三维结构，支撑山地微气候空间降尺度反演与生态效应预测。',
            descEn: 'Combines understory microclimate arrays, long-term weather records, terrain, and 3D canopy structure for spatial downscaling.'
        },
        {
            isAi: true,
            tagZh: 'AI Ready 数据集 3', tagEn: 'AI Ready Dataset 3',
            titleZh: '森林结构与功能性状多模态遥感数据集', titleEn: 'Multimodal Forest Structure & Trait Remote Sensing Dataset',
            descZh: '融合地面/背包/无人机 LiDAR 点云与高/多光谱影像，服务单木分割、冠层参数反演与功能性状提取。',
            descEn: 'Integrates TLS, backpack, and UAV LiDAR point clouds with hyperspectral/multispectral imagery at individual-tree scale.'
        },
        {
            isAi: false,
            tagZh: '常规数据产品 ≥ 6 套', tagEn: '6+ Standard Data Products',
            titleZh: '长序列生态要素与碳水循环产品体系', titleEn: 'Long-Term Ecological & Carbon-Water Product Suite',
            descZh: '覆盖长序列气象要素、乔木径向生长、植物物候动态、土壤温室气体通量、林内微气象及森林碳水循环多源融合产品。',
            descEn: 'Covers long-term meteorology, tree radial growth, phenology dynamics, soil GHG fluxes, understory microclimate, and carbon-water fusion.'
        }
    ];

    var MILESTONES = [
        { date: '2026.11 – 2027.01', zh: '方案确认与台账摸底', en: 'Design & Asset Inventory', descZh: '完成附表 1–6 设备台账、网络拓扑现状摸底与实施方案评审。', descEn: 'Complete 164-system asset inventory, topology survey, and implementation review.' },
        { date: '2027.02 – 2027.05', zh: '现场改造与联网部署', en: 'Field Upgrade & Networking', descZh: '推进离线设备联网改造、铠装光纤/无线网桥/LoRa 敷设与边缘节点部署。', descEn: 'Upgrade offline sensors, deploy fiber/bridge/LoRa links, and install edge nodes.' },
        { date: '2027.06 – 2027.07', zh: '系统联调与试运行', en: 'Integration & Trial Run', descZh: '所级数据中心四套系统部署联调，实现数据直传、加密回传与智能运管对接。', descEn: 'Deploy 4 core systems at IBCAS, verifying encrypted uplink and smart O&M.' },
        { date: '2027.08 – 2027.10', zh: '数据产品与示范验收', en: 'Products & Acceptance', descZh: '完成约 1,600 万条历史数据迁移、目录编制及 6+ 常规与 3 套 AI Ready 产品交付。', descEn: 'Migrate ~16M historical records and deliver 6+ standard & 3 AI Ready datasets.' }
    ];

    /* ----------------------------------------------------------------------
     * 6. 核心团队（公开学术职务与分工，不含敏感个人信息）
     * ---------------------------------------------------------------------- */
    var TEAM = [
        { name: '刘玲莉', nameEn: 'Lingli Liu', roleZh: '站长 · 研究员', roleEn: 'Station Director · Prof.', descZh: '中国科学院植物研究所研究员、博导，国家杰青。统筹台站科研监测与数智化建设总体技术路线与科学把关。', descEn: 'Professor at IBCAS; leads overall scientific direction, carbon-nitrogen cycle research, and digitalization integration.' },
        { name: '王欣', nameEn: 'Xin Wang', roleZh: '副站长 · 副研究员', roleEn: 'Deputy Director · Assoc. Prof.', descZh: '从事植物生理生态与全球变化响应研究，负责观测数据质量管理、科研需求对接与技术协调。', descEn: 'Focuses on plant ecophysiology and global change; oversees observation data quality and research alignment.' },
        { name: '王杨', nameEn: 'Yang Wang', roleZh: '执行站长 · 高级工程师', roleEn: 'Executive Director · Sr. Eng.', descZh: '长期负责台站运行与基础设施建设，分管观测设备联网改造、站区传输网络与现场施工组织。', descEn: 'Leads daily station operations, field infrastructure, sensor networking upgrades, and on-site engineering.' },
        { name: '王顺忠', nameEn: 'Shunzhong Wang', roleZh: '高级工程师', roleEn: 'Senior Engineer', descZh: '承担台站水文、气象观测系统运维与质量监督，分管设备台账管理、协议接入与运维体系建设。', descEn: 'Oversees hydrological/meteorological systems, equipment inventory, protocol integration, and O&M standards.' },
        { name: '白帆', nameEn: 'Fan Bai', roleZh: '工程师', roleEn: 'Engineer', descZh: '负责生物监测及台站数据、档案、网站与数据库管理，分管历史数据迁移、数据目录与产品生产。', descEn: 'Manages biological monitoring, station database/website, historical data migration, and data product delivery.' }
    ];

    /* ----------------------------------------------------------------------
     * 渲染函数
     * ---------------------------------------------------------------------- */
    function renderOverview() {
        var mount = document.getElementById('sdOverviewMount');
        if (!mount) { return; }

        var kpiHtml = '<div class="sd-kpi-row">' + KPIS.map(function (k) {
            return '<div class="sd-kpi"><span class="sd-kpi-val">' + esc(pick(k.val, k.valEn)) +
                '</span><span class="sd-kpi-lbl">' + esc(pick(k.lblZh, k.lblEn)) + '</span></div>';
        }).join('') + '</div>';

        var plotsHtml = '<div class="sd-block">' +
            '<div class="sd-head"><h4 class="sd-title">' + esc(pick('台站立体观测格局：6 大样地与 9 类观测设施', 'Station Observation Layout: 6 Core Plots & 9 Facilities')) +
            '</h4><span class="sd-badge">' + esc(pick('院级示范引领站', 'CAS Demonstration Station')) + '</span></div>' +
            '<p class="sd-sub">' + esc(pick(
                '北京森林站围绕暖温带森林生态系统结构、功能与碳水过程，构建了覆盖「根—茎—叶」一体化与天空地协同的立体观测体系，并设有 11.5 公顷无人机 LiDAR 与高/多光谱监测区。',
                'Focusing on warm-temperate forest structure, function, and carbon-water cycles, BFERS integrates root-stem-leaf monitoring with sky-ground coordination, including an 11.5 ha UAV LiDAR & spectral zone.'
            )) + '</p>' +
            '<div class="sd-plots-grid">' + PLOTS.map(function (p) {
                return '<article class="sd-plot-card">' +
                    '<div class="sd-plot-top"><span class="sd-plot-code">' + esc(p.code) + '</span><span class="sd-plot-area">' + esc(p.area) + '</span></div>' +
                    '<h5 class="sd-plot-name">' + esc(pick(p.zh, p.en)) + '</h5>' +
                    '<p class="sd-plot-desc">' + esc(pick(p.descZh, p.descEn)) + '</p>' +
                    '</article>';
            }).join('') + '</div>' +
            '<div class="sd-facilities-strip">' + FACILITIES.map(function (f) {
                return '<span class="sd-fac-chip"><strong>' + esc(pick(f.zh, f.en)) + '</strong><span>' + esc(f.count) + '</span></span>';
            }).join('') + '</div></div>';

        mount.innerHTML = kpiHtml + plotsHtml;
    }

    function renderNetwork() {
        var mount = document.getElementById('sdNetworkMount');
        if (!mount) { return; }

        /* 1) 164 台套分布交互图 */
        var rows = SYS_VIEWS[state.sysView] || SYS_VIEWS.system;
        var maxVal = rows.reduce(function (m, r) { return Math.max(m, r.val); }, 1);
        var tabs = [
            { id: 'system', zh: '按观测系统分类（164 台套）', en: 'By System Type (164 sets)' },
            { id: 'network', zh: '按联网现状分类', en: 'By Connectivity Status' },
            { id: 'freq', zh: '按采集频率分类', en: 'By Sampling Frequency' }
        ];

        var sysHtml = '<div class="sd-card">' +
            '<div class="sd-head"><h4 class="sd-title">' + esc(pick('全站 164 台套自动观测系统分布', 'Distribution of 164 Automated Observation Systems')) +
            '</h4><span class="sd-badge">' + esc(pick('228 个传感器 · 88 台采集器', '228 sensors · 88 loggers')) + '</span></div>' +
            '<div class="sd-sys-tabs" role="tablist">' + tabs.map(function (tb) {
                var act = state.sysView === tb.id ? ' is-active' : '';
                return '<button type="button" class="sd-tab' + act + '" data-sys-view="' + tb.id + '" role="tab" aria-selected="' + (state.sysView === tb.id) + '">' + esc(pick(tb.zh, tb.en)) + '</button>';
            }).join('') + '</div>' +
            '<div class="sd-bars">' + rows.map(function (r) {
                var pct = Math.max(4, Math.round((r.val / maxVal) * 100));
                return '<div class="sd-bar-row">' +
                    '<div class="sd-bar-label">' + esc(pick(r.zh, r.en)) + '<span class="sd-bar-meta">' + esc(pick(r.metaZh, r.metaEn)) + '</span></div>' +
                    '<div class="sd-bar-track"><div class="sd-bar-fill" style="width:' + pct + '%"></div></div>' +
                    '<div class="sd-bar-val">' + r.val + ' ' + esc(pick('台套', 'sets')) + '</div>' +
                    '</div>';
            }).join('') + '</div></div>';

        /* 2) 无线/有线混合传输架构图（交互式 SVG） */
        var activeNode = TOPO_NODES[state.topoNode] || TOPO_NODES.field;
        var svg = '<svg class="sd-topo-svg" viewBox="0 0 980 260" role="img" aria-label="' + esc(pick('北京森林站无线与有线观测数据传输拓扑图', 'BFERS Wireless & Wired Observation Data Transmission Topology')) + '">' +
            '<defs><marker id="sdArr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="var(--text-soft)"/></marker></defs>' +
            /* 连线 */
            '<path d="M 190 130 L 240 130" stroke="var(--text-soft)" stroke-width="2" marker-end="url(#sdArr)"/>' +
            '<path d="M 405 80 C 440 80, 445 60, 480 60" stroke="var(--sapflow)" stroke-width="2.2" fill="none" marker-end="url(#sdArr)"/>' +
            '<path d="M 405 110 C 440 110, 445 106, 480 106" stroke="var(--heading)" stroke-width="2.2" stroke-dasharray="5 3" fill="none" marker-end="url(#sdArr)"/>' +
            '<path d="M 405 150 C 440 150, 445 154, 480 154" stroke="var(--accent)" stroke-width="2.2" stroke-dasharray="3 3" fill="none" marker-end="url(#sdArr)"/>' +
            '<path d="M 405 180 C 440 180, 445 200, 480 200" stroke="var(--radial)" stroke-width="2.2" stroke-dasharray="6 4" fill="none" marker-end="url(#sdArr)"/>' +
            '<path d="M 650 60 C 685 60, 685 115, 715 115" stroke="var(--sapflow)" stroke-width="2" fill="none"/>' +
            '<path d="M 650 106 C 685 106, 685 122, 715 122" stroke="var(--heading)" stroke-width="2" stroke-dasharray="5 3" fill="none"/>' +
            '<path d="M 650 154 C 685 154, 685 138, 715 138" stroke="var(--accent)" stroke-width="2" stroke-dasharray="3 3" fill="none"/>' +
            '<path d="M 650 200 C 685 200, 685 145, 715 145" stroke="var(--radial)" stroke-width="2" stroke-dasharray="6 4" fill="none"/>' +
            '<path d="M 835 130 L 860 130" stroke="var(--sapflow)" stroke-width="2.4" marker-end="url(#sdArr)"/>' +

            /* 节点 1：野外样地 */
            '<g class="sd-topo-node' + (state.topoNode === 'field' ? ' is-active' : '') + '" data-topo="field" tabindex="0">' +
            '<rect class="sd-box" x="15" y="45" width="175" height="170" rx="10" fill="var(--surface-2)" stroke="var(--rule-strong)" stroke-width="1.4"/>' +
            '<text x="102" y="76" text-anchor="middle" fill="var(--heading)" font-size="13" font-weight="700">' + esc(pick('野外样地感知群', 'Field Plots & UAV')) + '</text>' +
            '<text x="102" y="102" text-anchor="middle" fill="var(--text)" font-size="11.5">' + esc(pick('6 大样地 · 9 类设施', '6 Plots · 9 Facilities')) + '</text>' +
            '<text x="102" y="124" text-anchor="middle" fill="var(--text-soft)" font-size="11">' + esc(pick('164 台套自动系统', '164 Auto Systems')) + '</text>' +
            '<text x="102" y="146" text-anchor="middle" fill="var(--text-soft)" font-size="11">SDI-12 / RS232 / RS485</text>' +
            '<text x="102" y="168" text-anchor="middle" fill="var(--text-soft)" font-size="11">' + esc(pick('11.5 ha 无人机监测区', '11.5 ha UAV Zone')) + '</text>' +
            '<text x="102" y="196" text-anchor="middle" fill="var(--accent-ink)" font-size="10.5">' + esc(pick('点击查看详情', 'Click for details')) + '</text>' +
            '</g>' +

            /* 节点 2：边缘节点 */
            '<g class="sd-topo-node' + (state.topoNode === 'edge' ? ' is-active' : '') + '" data-topo="edge" tabindex="0">' +
            '<rect class="sd-box" x="242" y="65" width="163" height="130" rx="10" fill="var(--surface-2)" stroke="var(--rule-strong)" stroke-width="1.4"/>' +
            '<text x="323" y="96" text-anchor="middle" fill="var(--strong)" font-size="12.5" font-weight="700">' + esc(pick('样地边缘节点', 'Plot Edge Nodes')) + '</text>' +
            '<text x="323" y="120" text-anchor="middle" fill="var(--text-soft)" font-size="11">' + esc(pick('标准化协议适配', 'Protocol Adapter')) + '</text>' +
            '<text x="323" y="142" text-anchor="middle" fill="var(--text-soft)" font-size="11">' + esc(pick('边缘缓存 · 断点续传', 'Local Ring Buffer')) + '</text>' +
            '<text x="323" y="164" text-anchor="middle" fill="var(--text-soft)" font-size="11">' + esc(pick('太阳能/储能供电', 'Solar + Battery')) + '</text>' +
            '</g>' +

            /* 节点 3：四类回传链路 */
            '<g class="sd-topo-node' + (state.topoNode === 'links' ? ' is-active' : '') + '" data-topo="links" tabindex="0">' +
            '<rect class="sd-box" x="482" y="42" width="168" height="36" rx="7" fill="var(--surface-2)" stroke="var(--sapflow)" stroke-width="1.3"/>' +
            '<text x="566" y="64" text-anchor="middle" fill="var(--strong)" font-size="11.5" font-weight="600">' + esc(pick('防鼠咬铠装光纤（近距主干）', 'Armored Fiber (Backbone)')) + '</text>' +
            '<rect class="sd-box" x="482" y="88" width="168" height="36" rx="7" fill="var(--surface-2)" stroke="var(--heading)" stroke-width="1.3"/>' +
            '<text x="566" y="110" text-anchor="middle" fill="var(--strong)" font-size="11.5" font-weight="600">' + esc(pick('5.8 GHz 无线网桥（视距）', '5.8 GHz Wireless Bridge')) + '</text>' +
            '<rect class="sd-box" x="482" y="136" width="168" height="36" rx="7" fill="var(--surface-2)" stroke="var(--accent)" stroke-width="1.3"/>' +
            '<text x="566" y="158" text-anchor="middle" fill="var(--strong)" font-size="11.5" font-weight="600">' + esc(pick('LoRa 无线自组网（林下）', 'LoRa Mesh (Understory)')) + '</text>' +
            '<rect class="sd-box" x="482" y="182" width="168" height="36" rx="7" fill="var(--surface-2)" stroke="var(--radial)" stroke-width="1.3"/>' +
            '<text x="566" y="204" text-anchor="middle" fill="var(--strong)" font-size="11.5" font-weight="600">' + esc(pick('4G/5G 加密隧道（远距）', 'Encrypted 4G/5G Tunnel')) + '</text>' +
            '</g>' +

            /* 节点 4：台站收口层 */
            '<g class="sd-topo-node' + (state.topoNode === 'station' ? ' is-active' : '') + '" data-topo="station" tabindex="0">' +
            '<rect class="sd-box" x="716" y="55" width="120" height="150" rx="10" fill="var(--surface-2)" stroke="var(--rule-strong)" stroke-width="1.4"/>' +
            '<text x="776" y="88" text-anchor="middle" fill="var(--heading)" font-size="12.5" font-weight="700">' + esc(pick('台站收口层', 'Station Node')) + '</text>' +
            '<text x="776" y="112" text-anchor="middle" fill="var(--text-soft)" font-size="10.8">' + esc(pick('抗潮工作站', 'Workstation')) + '</text>' +
            '<text x="776" y="132" text-anchor="middle" fill="var(--text-soft)" font-size="10.8">' + esc(pick('轻量 NAS 缓存', 'NAS Ring Cache')) + '</text>' +
            '<text x="776" y="152" text-anchor="middle" fill="var(--text-soft)" font-size="10.8">UPS + VPN</text>' +
            '<text x="776" y="176" text-anchor="middle" fill="var(--sapflow)" font-size="10.5" font-weight="600">' + esc(pick('数据第一落点', 'First Landing')) + '</text>' +
            '</g>' +

            /* 节点 5：所级与院级 */
            '<g class="sd-topo-node' + (state.topoNode === 'institute' ? ' is-active' : '') + '" data-topo="institute" tabindex="0">' +
            '<rect class="sd-box" x="862" y="55" width="104" height="150" rx="10" fill="var(--heading-weak)" stroke="var(--heading)" stroke-width="1.5"/>' +
            '<text x="914" y="92" text-anchor="middle" fill="var(--strong)" font-size="12" font-weight="700">' + esc(pick('植物所 & 院网', 'IBCAS & CAS')) + '</text>' +
            '<text x="914" y="116" text-anchor="middle" fill="var(--text)" font-size="10.8">' + esc(pick('集中存储 / GPU', 'Storage & GPU')) + '</text>' +
            '<text x="914" y="136" text-anchor="middle" fill="var(--text)" font-size="10.8">' + esc(pick('CERN 数据中心', 'CERN Center')) + '</text>' +
            '<text x="914" y="158" text-anchor="middle" fill="var(--heading)" font-size="10.5" font-weight="600">' + esc(pick('野外台站数智网', 'Smart Network')) + '</text>' +
            '</g>' +
            '</svg>';

        var topoHtml = '<div class="sd-card">' +
            '<div class="sd-head"><h4 class="sd-title">' + esc(pick('无线与有线融合传输拓扑架构', 'Hybrid Wireless & Wired Transmission Topology')) +
            '</h4><span class="sd-badge">' + esc(pick('点击节点查看说明', 'Click any node for details')) + '</span></div>' +
            '<p class="sd-sub">' + esc(pick(
                '针对东灵山山区林冠遮蔽与样地分散特征，按点位条件融合防鼠咬铠装光纤、5.8 GHz 无线网桥、LoRa 无线自组网与 4G/5G 加密链路，确保数据先收敛至台站节点，再直传研究所。',
                'Adapted to mountain terrain and canopy shading, the station combines armored fiber, 5.8 GHz wireless bridges, LoRa mesh, and encrypted 4G/5G links so data land at the station first.'
            )) + '</p>' +
            '<div class="sd-topo-scroll">' + svg + '</div>' +
            '<div class="sd-legend-row">' +
            '<span class="sd-legend-item"><i class="sd-swatch" style="background:var(--sapflow)"></i>' + esc(pick('铠装光纤主干', 'Armored Fiber')) + '</span>' +
            '<span class="sd-legend-item"><i class="sd-swatch" style="background:var(--heading)"></i>' + esc(pick('5.8 GHz 无线网桥', '5.8 GHz Bridge')) + '</span>' +
            '<span class="sd-legend-item"><i class="sd-swatch" style="background:var(--accent)"></i>' + esc(pick('LoRa 无线自组网', 'LoRa Mesh')) + '</span>' +
            '<span class="sd-legend-item"><i class="sd-swatch" style="background:var(--radial)"></i>' + esc(pick('4G/5G 加密隧道', '4G/5G Tunnel')) + '</span>' +
            '</div>' +
            '<div class="sd-topo-detail" id="sdTopoDetail">' + pick(activeNode.zh, activeNode.en) + '</div>' +
            '</div>';

        /* 3) 四级数智监测架构 */
        var activeTier = TIERS[state.tierIdx] || TIERS[0];
        var tiersHtml = '<div class="sd-card">' +
            '<div class="sd-head"><h4 class="sd-title">' + esc(pick('北京森林站四级数智监测总体架构', 'Four-Tier Smart Monitoring Architecture')) +
            '</h4><span class="sd-badge">' + esc(pick('站侧轻量缓存 · 所级集中算力', 'Light Station Cache · Institute Compute')) + '</span></div>' +
            '<div class="sd-tiers">' + TIERS.map(function (tr, idx) {
                var act = idx === state.tierIdx ? ' is-active' : '';
                return '<button type="button" class="sd-tier' + act + '" data-tier="' + idx + '">' +
                    '<span class="sd-tier-num">' + esc(pick(tr.numZh, tr.numEn)) + '</span>' +
                    '<span class="sd-tier-name">' + esc(pick(tr.nameZh, tr.nameEn)) + '</span>' +
                    '<span class="sd-tier-desc">' + esc(pick(tr.descZh, tr.descEn)) + '</span>' +
                    '</button>';
            }).join('') + '</div>' +
            '<div class="sd-topo-detail">' + pick(activeTier.detailZh, activeTier.detailEn) + '</div>' +
            '</div>';

        mount.innerHTML = sysHtml + topoHtml + tiersHtml;
    }

    function renderProducts() {
        var mount = document.getElementById('sdProductsMount');
        if (!mount) { return; }

        var prodHtml = '<div class="sd-block">' +
            '<div class="sd-head"><h4 class="sd-title">' + esc(pick('科研数据产品与 AI Ready 数据集', 'Research Data Products & AI Ready Datasets')) +
            '</h4><span class="sd-badge">' + esc(pick('6+ 常规产品 · 3 套 AI Ready', '6+ Standard · 3 AI Ready')) + '</span></div>' +
            '<p class="sd-sub">' + esc(pick(
                '依托本站长期定位观测与高精度传感器网络，面向 AI4S（AI for Science）研制时空对齐、缺测智能插补、质量标识完备的标准化数据集。',
                'Built on long-term monitoring and multi-sensor arrays, providing time-aligned, gap-filled, quality-flagged datasets for AI for Science.'
            )) + '</p>' +
            '<div class="sd-products-grid">' + PRODUCTS.map(function (pr) {
                return '<article class="sd-prod-card' + (pr.isAi ? ' is-ai' : '') + '">' +
                    '<span class="sd-prod-tag">' + esc(pick(pr.tagZh, pr.tagEn)) + '</span>' +
                    '<h5 class="sd-prod-title">' + esc(pick(pr.titleZh, pr.titleEn)) + '</h5>' +
                    '<p class="sd-prod-desc">' + esc(pick(pr.descZh, pr.descEn)) + '</p>' +
                    '</article>';
            }).join('') + '</div></div>';

        var mileHtml = '<div class="sd-card">' +
            '<div class="sd-head"><h4 class="sd-title">' + esc(pick('2026–2027 数字化建设里程碑', '2026–2027 Digitalization Milestones')) +
            '</h4><span class="sd-badge">2026.11 – 2027.10</span></div>' +
            '<div class="sd-timeline">' + MILESTONES.map(function (m) {
                return '<div class="sd-step">' +
                    '<span class="sd-step-date">' + esc(m.date) + '</span>' +
                    '<span class="sd-step-title">' + esc(pick(m.zh, m.en)) + '</span>' +
                    '<p class="sd-step-text">' + esc(pick(m.descZh, m.descEn)) + '</p>' +
                    '</div>';
            }).join('') + '</div></div>';

        mount.innerHTML = prodHtml + mileHtml;
    }

    function renderTeam() {
        var mount = document.getElementById('sdTeamMount');
        if (!mount) { return; }

        mount.innerHTML = '<div class="sd-block">' +
            '<div class="sd-head"><h4 class="sd-title">' + esc(pick('台站运行与数智化建设核心团队', 'Core Station & Digitalization Team')) +
            '</h4><span class="sd-badge">' + esc(pick('科学需求—工程建设—数据产出闭环', 'Science–Engineering–Data Loop')) + '</span></div>' +
            '<div class="sd-team-grid">' + TEAM.map(function (m) {
                return '<article class="sd-member">' +
                    '<div class="sd-member-head"><span class="sd-member-name">' + esc(pick(m.name, m.nameEn)) + '</span>' +
                    '<span class="sd-member-role">' + esc(pick(m.roleZh, m.roleEn)) + '</span></div>' +
                    '<p class="sd-member-desc">' + esc(pick(m.descZh, m.descEn)) + '</p>' +
                    '</article>';
            }).join('') + '</div></div>';
    }

    function renderAll() {
        renderOverview();
        renderNetwork();
        renderProducts();
        renderTeam();
    }

    function bindEvents() {
        document.addEventListener('click', function (e) {
            var sysBtn = e.target.closest && e.target.closest('[data-sys-view]');
            if (sysBtn) {
                state.sysView = sysBtn.getAttribute('data-sys-view');
                renderNetwork();
                return;
            }
            var topoEl = e.target.closest && e.target.closest('[data-topo]');
            if (topoEl) {
                state.topoNode = topoEl.getAttribute('data-topo');
                renderNetwork();
                return;
            }
            var tierEl = e.target.closest && e.target.closest('[data-tier]');
            if (tierEl) {
                state.tierIdx = parseInt(tierEl.getAttribute('data-tier'), 10) || 0;
                renderNetwork();
            }
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Enter' || e.key === ' ') {
                var topoEl = e.target.closest && e.target.closest('[data-topo]');
                if (topoEl) {
                    e.preventDefault();
                    state.topoNode = topoEl.getAttribute('data-topo');
                    renderNetwork();
                }
            }
        });
    }

    function init() {
        renderAll();
        bindEvents();
        if (window.Lang && window.Lang.onChange) {
            window.Lang.onChange(renderAll);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
}());
