/**
 * 沪教版（五四学制）初中数学 · 几何互动实验室
 * 专题 00：全学段知识依赖框架与全景图谱（六年级 → 七年级 → 八年级 → 九年级 → 中考压轴）
 * 展示“哪个知识点的基础是哪个/哪几个”，支持点击节点溯源上下游依赖链、主干学习路径筛选、掌握度自检与一键直达 7 大互动实验室
 */
(function () {
  'use strict';

  const STORAGE_KEY = 'shanghai_geo_mastered_v1';

  // 5-column symmetric swimlane layout in 1000 x 476 SVG viewBox (8..992 span, zero clipping)
  const COLUMNS = [
    { id: 1, title: '第一阶 · 六年级', sub: '空间直观与工具', x: 100 },
    { id: 2, title: '第二阶 · 七年级', sub: '变换与推理分水岭', x: 300 },
    { id: 3, title: '第三阶 · 八年级', sub: '计算地基与四边形', x: 500 },
    { id: 4, title: '第四阶 · 九年级', sub: '比例 · 三角 · 圆', x: 700 },
    { id: 5, title: '第五阶 · 中考压轴', sub: '综合与最值大成', x: 900 }
  ];

  const NODE_W = 160;
  const NODE_H = 66;

  const NODES = [
    // Col 1: Grade 6 & Basic Tools
    {
      id: 'n_seg',
      col: 1,
      x: 100,
      y: 106,
      grade: '六上 第4章',
      title: '线段与角',
      shortSub: '中点 · 余补角 · 最短',
      topicKey: 'seg',
      topicLabel: '专题 12 · 线段与角实验室',
      spines: ['proof', 'calc', 'exam'],
      summary: '整个初中几何的“字母表”：基本事实（两点之间线段最短）、中点、角平分线以及极其高频的“同角或等角的余角/补角相等”。',
      keyPoints: [
        '两点之间线段最短（将军饮马最值的终极公理）',
        '线段中点与角平分线的符号表达',
        '同角/等角的余角相等（一线三垂直、相似倒角必备）'
      ]
    },
    {
      id: 'n_cir6',
      col: 1,
      x: 100,
      y: 204,
      grade: '六下 第6章',
      title: '圆与扇形',
      shortSub: '弧长 · 扇形面积',
      topicKey: 'sec',
      topicLabel: '专题 13 · 圆扇形与旋转体实验室',
      spines: ['calc'],
      summary: '圆的度量启蒙：建立圆周长、弧长、扇形面积与割补法求阴影面积的空间度量直觉。',
      keyPoints: [
        '弧长 l = nπr / 180 与扇形面积 S = ½lr',
        '割补法、容斥法与等积变形求阴影面积'
      ]
    },
    {
      id: 'n_cyl',
      col: 1,
      x: 100,
      y: 302,
      grade: '六下 第8章',
      title: '圆柱与圆锥',
      shortSub: '侧面展开 · 3D→2D',
      topicKey: 'sec',
      topicLabel: '专题 13 · 圆扇形与旋转体实验室',
      spines: ['calc'],
      summary: '建立立体表面与平面展开图的转化思维，直接为八上“蚂蚁爬行最短路径”与九上“三视图”打下空间直观。',
      keyPoints: [
        '圆柱侧面展开是矩形（宽 = 底面周长 2πr）',
        '圆锥侧面展开扇形弧长 = 底面圆周长'
      ]
    },
    {
      id: 'n_compass',
      col: 1,
      x: 100,
      y: 400,
      grade: '全学段 新课标必考',
      title: '尺规作图工坊',
      shortSub: '五大作图 · 外心/内心',
      topicKey: 'compass',
      topicLabel: '专题 18 · 尺规作图互动工坊',
      spines: ['proof', 'exam'],
      summary: '贯通六至九年级的无刻度直尺+圆规操作规范：五大基本作图、半径 > ½AB 反例、外接圆/内切圆对照与痕迹逆推识图！',
      keyPoints: [
        '中垂线、角平分线、作等角、作垂线与残缺弧找圆心',
        '三角形外心(中垂线) vs 内心(角平分线)动态对比',
        '所有尺规作图正确性的底层证明：SSS 全等'
      ]
    },

    // Col 2: Grade 7
    {
      id: 'n_para',
      col: 2,
      x: 300,
      y: 106,
      grade: '七下 第16章',
      title: '相交与平行线',
      shortSub: '三线八角 · ∵/∴证明',
      topicKey: 'para',
      topicLabel: '专题 11 · 相交线与平行线实验室',
      spines: ['proof', 'exam'],
      summary: '新版沪教版将《命题与证明》前置到此章：学会规范书写 ∵/∴ 因果证明，掌握同位角/内错角/同旁内角倒角引擎。',
      keyPoints: [
        '三线八角：由角定线（判定）与由线定角（性质）互逆',
        '规范书写演绎证明（∵ / ∴ 步步有据）',
        '点到直线的距离（垂线段最短）'
      ]
    },
    {
      id: 'n_cong',
      col: 2,
      x: 300,
      y: 204,
      grade: '七下 第17章',
      title: '全等三角形',
      shortSub: 'SSS/SAS/ASA · 辅助线',
      topicKey: 'congruence',
      topicLabel: '专题 01 · 全等三角形实验室',
      spines: ['proof', 'exam'],
      summary: '初中几何推理第一道分水岭！通过证明两个三角形完全重合，把分散的边、角“搬家”到一起，奠定几乎所有几何证明与辅助线技法。',
      keyPoints: [
        '四大判定 SSS / SAS / ASA / AAS（警惕 SSA 反例）',
        '高频辅助线：倍长中线、截长补短、手拉手旋转、K字型',
        '三角形内角和 180° 与外角定理'
      ]
    },
    {
      id: 'n_iso',
      col: 2,
      x: 300,
      y: 302,
      grade: '七下 第18章',
      title: '等腰与中垂线',
      shortSub: '三线合一 · 等边 · 外心',
      topicKey: 'iso',
      topicLabel: '专题 08 · 等腰与垂直平分线实验室',
      spines: ['proof', 'exam'],
      summary: '新版前置的核心枢纽！“等边对等角”“三线合一”与“垂直平分线”是直角三角形、圆周角证明和大量倒角题的直接发动机。',
      keyPoints: [
        '等腰三角形“三线合一”与等边对等角',
        '等边三角形 60° 构造与分类讨论',
        '垂直平分线性质/逆定理（外接圆圆心依据）'
      ]
    },
    {
      id: 'n_trans',
      col: 2,
      x: 300,
      y: 400,
      grade: '七上 第14章',
      title: '图形的运动',
      shortSub: '平移 · 旋转 · 轴对称',
      topicKey: 'motion',
      topicLabel: '专题 09 · 图形的运动实验室',
      spines: ['proof', 'calc', 'exam'],
      summary: '几何辅助线的“总导演”：平移、旋转、轴对称、中心对称都是刚体变换（保形保大小），全等模型、折纸、半角旋转与将军饮马全靠它！',
      keyPoints: [
        '轴对称（翻折）：对称轴垂直平分对应点连线',
        '旋转：共顶点旋转（手拉手、45°半角、旋转相似）',
        '中心对称（旋转 180°：平行四边形与倍长中线本质）'
      ]
    },

    // Col 3: Grade 8 & Angle-Chasing Bridge
    {
      id: 'n_tripoly',
      col: 3,
      x: 500,
      y: 106,
      grade: '七下/八下 倒角基础',
      title: '三角形与多边形倒角',
      shortSub: '三边 · 飞镖8字 · 360°',
      topicKey: 'tripoly',
      topicLabel: '专题 16 · 三角形与多边形倒角实验室',
      spines: ['proof', 'calc'],
      summary: '打通七下 17.1–17.2 与八下 23.1：用折棒反例吃透三边关系，用动态倒角秒杀飞镖/8字/双角平分线，并动画演绎多边形内角和与外角和恒 360°！',
      keyPoints: [
        '三边关系折棒反例与绝对值化简',
        '8字、飞镖、双内/内外角平分线四大高频倒角模型',
        '多边形内角和 (n−2)×180°、外角和恒 360° 与少算内角破题'
      ]
    },
    {
      id: 'n_quad',
      col: 3,
      x: 500,
      y: 204,
      grade: '八下 第23章',
      title: '四边形',
      shortSub: '矩菱正 · 中位线 · 半角',
      topicKey: 'quad',
      topicLabel: '专题 05 · 四边形实验室',
      spines: ['proof', 'exam'],
      summary: '上海中考 23 题几何证明常客！把平行线、全等与直角三角形综合升级为平行四边形 → 矩形/菱形 → 正方形的严密判定链。',
      keyPoints: [
        '平行四边形五大判定 & 三角形中位线定理',
        '矩形、菱形、正方形的对角线性质与递进判定',
        '矩形折纸勾股方程 & 正方形 45° 半角旋转模型'
      ]
    },
    {
      id: 'n_rt',
      col: 3,
      x: 500,
      y: 302,
      grade: '八上 第22章',
      title: '直角△与勾股',
      shortSub: '勾股 · 斜边中线 · 30°',
      topicKey: 'rt',
      topicLabel: '专题 06 · 直角△与勾股实验室',
      spines: ['proof', 'calc', 'exam'],
      summary: '初中几何计算的“终极地基”！勾股定理第一次把图形（直角）与代数方程（a²+b²=c²）打通，直接支撑四边形、坐标系、三角比、圆与最值！',
      keyPoints: [
        '勾股定理与逆定理、常见勾股数与无图双解避坑',
        '斜边中线等于斜边一半、30° 对边等于斜边一半、HL 判定',
        '3D→2D 立体表面蚂蚁爬行最短路径'
      ]
    },
    {
      id: 'n_coord',
      col: 3,
      x: 500,
      y: 400,
      grade: '八下 第24章',
      title: '平面直角坐标系',
      shortSub: '对称坐标 · 距离 · 中点',
      topicKey: 'coord',
      topicLabel: '专题 10 · 平面直角坐标系实验室',
      spines: ['calc', 'exam'],
      summary: '数形结合的总开关：用坐标刻画平移与对称，用勾股定理推导两点距离公式，直接桥接九年级二次函数压轴题与动点坐标计算。',
      keyPoints: [
        '点关于 x 轴、y 轴与原点对称的坐标规律',
        '两点间距离公式 d = √[(x₁−x₂)² + (y₁−y₂)²]',
        '中点坐标公式与一线三垂直求点坐标'
      ]
    },

    // Col 4: Grade 9
    {
      id: 'n_sim',
      col: 4,
      x: 700,
      y: 106,
      grade: '九上 第28章',
      title: '相似三角形',
      shortSub: 'A/8/母子 · k² · 一线三等角',
      topicKey: 'similarity',
      topicLabel: '专题 02 · 相似三角形实验室',
      spines: ['proof', 'calc', 'exam'],
      summary: '全等三角形的“缩放升级版”（k ≠ 1），也是上海中考 23/24/25 压轴题的绝对比例计算引擎！',
      keyPoints: [
        '平行线分线段成比例（正 A / 反 A / 8 字型）',
        'AA / SAS / SSS / HL 相似判定与面积比 k²',
        '母子型乘积式（射影定理）、一线三等角与旋转相似'
      ]
    },
    {
      id: 'n_trig',
      col: 4,
      x: 700,
      y: 204,
      grade: '九上 第29章',
      title: '锐角三角比',
      shortSub: 'sin/cos/tan · 坡比 · 破斜',
      topicKey: 'trig',
      topicLabel: '专题 07 · 锐角三角比实验室',
      spines: ['calc', 'exam'],
      summary: '相似三角形 + 直角勾股的直接结晶！把“角的大小”翻译成“边长比值”，成为解直角三角形应用题与斜三角形作高的利器。',
      keyPoints: [
        '由 AA 相似保证的 sin/cos/tan 缩放不变量与 30°/45°/60°',
        '仰俯角测高、坡度 i = h:l、航海方向角建模',
        '破斜为直作高法则 & 网格格点三板斧'
      ]
    },
    {
      id: 'n_cir9',
      col: 4,
      x: 700,
      y: 302,
      grade: '九下 第31章',
      title: '圆',
      shortSub: '垂径 · 圆周角 · 切线长',
      topicKey: 'circle',
      topicLabel: '专题 03 · 圆综合实验室',
      spines: ['proof', 'calc', 'exam'],
      summary: '初中平面几何集大成的收官重章：一张切线或垂径图里同时串联了等腰三角形、HL 全等、勾股方程与母子相似射影！',
      keyPoints: [
        '垂径定理“知二推三”与设半径 R 列勾股方程',
        '圆周角定理、直径 90° 与圆内接四边形对角互补',
        '切线判定/切线长定理、内外心对比与正多边形'
      ]
    },
    {
      id: 'n_proj',
      col: 4,
      x: 700,
      y: 400,
      grade: '九上 第30章',
      title: '投影与视图',
      shortSub: '主俯左三视图还原',
      topicKey: 'proj',
      topicLabel: '专题 14 · 投影与视图实验室',
      spines: ['calc'],
      summary: '新版沪教新增章节，承接六下立体几何直观，用“长对正、高平齐、宽相等”实现三维物体与二维视图的双向互译。',
      keyPoints: [
        '平行投影（正投影）与中心投影区别',
        '三视图画法与还原：主俯长对正、主左高平齐、俯左宽相等'
      ]
    },

    // Col 5: Zhongkao Synthesis & Shanghai Extensions
    {
      id: 'n_ext',
      col: 5,
      x: 900,
      y: 106,
      grade: '中考 18 / 24 压轴',
      title: '动点最值压轴',
      shortSub: '将军饮马 · 隐圆 · 胡不归',
      topicKey: 'extremum',
      topicLabel: '专题 04 · 动点最值实验室',
      spines: ['calc', 'exam'],
      summary: '上海中考填空 18 题与函数压轴最拉分的综合专题：把轴对称、勾股、锐角三角比、隐圆轨迹与坐标最值熔于一炉！',
      keyPoints: [
        '将军饮马：轴对称翻折 + 两点之间线段最短',
        '隐圆最值：定点定长 / 90° 定弦定角 + 一箭穿心 d ± r',
        '胡不归：sin α = k 构造垂线段最短（加权折线最值）'
      ]
    },
    {
      id: 'n_quad24',
      col: 5,
      x: 900,
      y: 204,
      grade: '中考 24 题压轴',
      title: '二次函数与几何综合',
      shortSub: '铅垂高 · 两圆一线 · 相似',
      topicKey: 'quad24',
      topicLabel: '专题 15 · 二次函数与几何综合实验室',
      spines: ['calc', 'exam'],
      summary: '上海中考 24 题函数几何综合压轴：融合铅垂高面积极值、两圆一线找等腰（剔除共线伪解）、两线一圆找直角与相似对应边双解分类！',
      keyPoints: [
        '铅垂法求面积最大值：S = ½ × 水平宽 × 铅垂高（中点取最值）',
        '等腰存在性（两圆一线防共线）& 直角存在性（两线一圆 90°）',
        '相似存在性对应边双解翻转 & 平行四边形对角线中点秒杀'
      ]
    },
    {
      id: 'n_exam23',
      col: 5,
      x: 900,
      y: 302,
      grade: '中考 23 / 25 压轴',
      title: '辅助线模型大合集',
      shortSub: '倍长 · 截长 · 瓜豆阿氏圆',
      topicKey: 'models25',
      topicLabel: '专题 17 · 中考 23/25 辅助线模型大合集',
      spines: ['proof', 'exam'],
      summary: '上海中考 23/25 题核心跨章压轴模型总复习台：倍长中线、截长补短、手拉手旋转相似、瓜豆原理主从轨迹与阿氏圆母子反演！',
      keyPoints: [
        '倍长中线 180° 旋转造 8 字全等 & 截长补短证 a + b = c',
        '手拉手旋转相似：定比 AC/BD = OA/OB + 定角 = 顶角',
        '瓜豆原理（主从双轨迹）& 阿氏圆母子相似转化 PA + k·PB'
      ]
    },
    {
      id: 'n_shext',
      col: 5,
      x: 900,
      y: 400,
      grade: '上海特色拓展 / 自招',
      title: '共圆 · 两圆 · 向量',
      shortSub: '四点共圆 · 公切线 · 向量',
      topicKey: 'shext',
      topicLabel: '专题 19 · 上海特色拓展实验室',
      spines: ['proof', 'calc', 'exam'],
      summary: '对标上海本土拓展与自招/高中衔接：圆与圆五种位置关系与公切线、四点共圆四大判定倒角、以及上海独有的平面向量线性运算！',
      keyPoints: [
        '两圆位置关系（d vs R+r / |R−r|）与 4→0 条公切线',
        '四点共圆三大高频判定：同侧等张角 / 对角互补 / 共斜边双 90°',
        '平面向量三角形法则、平行四边形法则、减法防反向与中点公式'
      ]
    }
  ];

  // Directed prerequisite edges: from (foundation) -> to (advanced), with explicit "why" bridge explanation!
  const EDGES = [
    // From Grade 6
    { from: 'n_seg', to: 'n_para', why: '角平分线、邻补角、对顶角与同角余角相等是三线八角倒角的语言基础' },
    { from: 'n_seg', to: 'n_trans', why: '两点之间线段最短、中点与垂直关系是轴对称/平移/旋转作图的前提' },
    { from: 'n_seg', to: 'n_compass', why: '线段、角平分线与中垂线是尺规基本作图最直接的操作对象' },
    { from: 'n_compass', to: 'n_iso', why: '尺规作垂直平分线与等边三角形直接验证中垂线性质与外心定位' },
    { from: 'n_compass', to: 'n_cir9', why: '尺规作三角形外接圆、内切圆与残缺弧找圆心直接贯通圆章核心' },
    { from: 'n_cir6', to: 'n_cir9', why: '弧长与扇形面积直觉升级为圆心角、圆周角与圆内综合度量' },
    { from: 'n_cyl', to: 'n_rt', why: '圆柱/长方体侧面展开为平面矩形，直接用于勾股“蚂蚁爬行最短路径”' },
    { from: 'n_cyl', to: 'n_proj', why: '常见几何体结构直觉是三视图画法与立体还原的空间前置' },

    // From Grade 7
    { from: 'n_para', to: 'n_tripoly', why: '过顶点作平行线利用内错角/同位角一步证出三角形内角和 180° 与外角定理' },
    { from: 'n_para', to: 'n_cong', why: '平行线的同位角/内错角提供等角条件，且 ∵/∴ 演绎格式在此全面落地' },
    { from: 'n_trans', to: 'n_cong', why: '旋转(手拉手)、翻折(截长补短)、中心对称(倍长中线)直接生成全等辅助线' },
    { from: 'n_cong', to: 'n_iso', why: '用全等三角形证明“等边对等角”“三线合一”及中垂线性质定理' },
    { from: 'n_trans', to: 'n_iso', why: '等腰三角形本质是轴对称图形，对称轴即底边垂直平分线' },
    { from: 'n_para', to: 'n_quad', why: '平行四边形定义与对边平行性质、内错角倒角均直接源于平行线' },

    // Into Grade 8
    { from: 'n_tripoly', to: 'n_quad', why: '多边形内角和 (n−2)×180° 与外角和 360° 是四边形角度计算的直接前置' },
    { from: 'n_cong', to: 'n_quad', why: '平行四边形对边/对角/对角线平分及半角模型全靠全等三角形证明' },
    { from: 'n_trans', to: 'n_quad', why: '平行四边形是中心对称图形；矩形折纸(轴对称)与正方形 45° 半角(旋转)全靠变换' },
    { from: 'n_cong', to: 'n_rt', why: 'HL 判定升级自一般全等；赵爽弦图用 4 个全等直角△重排证明勾股定理' },
    { from: 'n_iso', to: 'n_rt', why: '斜边中线拆出两个等腰△；30° 倍长拼出等边△；角平分线与中垂线互为姊妹' },
    { from: 'n_rt', to: 'n_quad', why: '矩形/菱形对角线垂直平分产生大量直角△，折纸与边长计算全靠勾股方程' },
    { from: 'n_rt', to: 'n_coord', why: '平面内两点间距离公式直接就是坐标系里的勾股定理' },
    { from: 'n_trans', to: 'n_coord', why: '平移、轴对称、中心对称直接翻译为横纵坐标的加减与变号规律' },

    // Into Grade 9
    { from: 'n_para', to: 'n_sim', why: '平行线分线段成比例定理直接诞生相似两大母图：正 A 字与 8 字型' },
    { from: 'n_cong', to: 'n_sim', why: '全等是相似比 k=1 的特例；SSS/SAS/AA 判定与手拉手/K字型结构完全一脉相承' },
    { from: 'n_quad', to: 'n_sim', why: '三角形中位线是 k=½ 的 A 字相似；平行四边形/梯形是中考 A/8 相似主舞台' },
    { from: 'n_sim', to: 'n_trig', why: 'AA 相似保证了直角三角形放大缩小时 sin/cos/tan 只取决于角度（核心理论基石！）' },
    { from: 'n_rt', to: 'n_trig', why: '三角比严格定义在直角△中，30°/45°/60° 值、sin²+cos²=1 与坡比斜边全靠勾股' },
    { from: 'n_iso', to: 'n_cir9', why: '“同圆半径相等”造出大量等腰△，直接推出圆周角 = ½圆心角与外心定理' },
    { from: 'n_rt', to: 'n_cir9', why: '垂径定理设 R 勾股方程、直径所对 90°(斜边中线)、切线长 HL 全等全以直角为核心' },
    { from: 'n_sim', to: 'n_cir9', why: '圆中同弧圆周角相等自动送 AA 相似，切线长母图直接触发射影相似 OA²=OH·OP' },
    { from: 'n_rt', to: 'n_proj', why: '正投影长度计算与空间高/宽对应关系需要直角投影思维' },

    // Into Zhongkao Synthesis & Shanghai Extensions
    { from: 'n_trans', to: 'n_ext', why: '将军饮马用轴对称“化折为直”；旋转/折叠定点定长催生隐圆轨迹' },
    { from: 'n_rt', to: 'n_ext', why: '所有折线拉直或穿心后，最终求最短线段长度几乎全靠勾股定理收尾' },
    { from: 'n_trig', to: 'n_ext', why: '胡不归 PA+k·PB 用 sin α = k 构造垂线段转化加权线段' },
    { from: 'n_cir9', to: 'n_ext', why: '定点定长与 90° 定弦定角构造隐圆，利用圆外/圆内点到圆最值 d ± r 一箭穿心' },
    { from: 'n_coord', to: 'n_ext', why: '中考 24 题在抛物线/坐标系中找动点最值与将军饮马交点坐标' },

    { from: 'n_coord', to: 'n_quad24', why: '铅垂高坐标差、两点距离、对角线中点公式是二次函数综合题的底层引擎' },
    { from: 'n_iso', to: 'n_quad24', why: '两圆一线（圆心半径与垂直平分线）直接解决抛物线等腰三角形存在性' },
    { from: 'n_rt', to: 'n_quad24', why: '勾股方程与两线一圆（直径 90°）直接解决抛物线直角三角形存在性' },
    { from: 'n_sim', to: 'n_quad24', why: '相似对应边双解翻转是上海中考 24 题压轴第 (3) 问核心拉分点' },
    { from: 'n_cir9', to: 'n_quad24', why: '直径所对圆周角 90° 与圆方程是“两圆一线 / 两线一圆”的几何实质' },

    { from: 'n_quad', to: 'n_exam23', why: '中考 23 题高频以平行四边形/矩菱正为载体考察证明与辅助线' },
    { from: 'n_sim', to: 'n_exam23', why: '手拉手旋转相似、瓜豆原理与阿氏圆母子相似全是相似核心升级' },
    { from: 'n_trig', to: 'n_exam23', why: '用锐角三角比设参数（如设 3k, 4k, 5k）大幅简化 25 题代数计算' },
    { from: 'n_cir9', to: 'n_exam23', why: '25 题动态相切、圆内接多边形与隐圆综合压轴' },

    { from: 'n_cir9', to: 'n_shext', why: '圆周角与圆内接四边形直接拓展出四点共圆倒角与两圆五种位置关系' },
    { from: 'n_quad', to: 'n_shext', why: '平行四边形对角线与平移向量构成上海平面向量加减法的几何基础' }
  ];

  const nodeMap = Object.fromEntries(NODES.map((n) => [n.id, n]));

  function loadMastered() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const arr = JSON.parse(raw);
        if (Array.isArray(arr)) return new Set(arr);
      }
    } catch (_) {}
    return new Set(['n_seg']);
  }

  function saveMastered(set) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...set]));
    } catch (_) {}
  }

  const fwState = {
    selectedId: 'n_exam23',
    spine: 'all', // 'all' | 'proof' | 'calc' | 'exam' | 'labs'
    traceDeep: true, // true = highlight full ancestor/descendant chain; false = direct neighbors only
    mastered: loadMastered()
  };

  function getDirectPrereqs(id) {
    return EDGES.filter((e) => e.to === id);
  }

  function getDirectUnlocks(id) {
    return EDGES.filter((e) => e.from === id);
  }

  function getAllAncestors(id) {
    const visited = new Set();
    const stack = [id];
    while (stack.length) {
      const cur = stack.pop();
      for (const e of EDGES) {
        if (e.to === cur && !visited.has(e.from)) {
          visited.add(e.from);
          stack.push(e.from);
        }
      }
    }
    return visited;
  }

  function getAllDescendants(id) {
    const visited = new Set();
    const stack = [id];
    while (stack.length) {
      const cur = stack.pop();
      for (const e of EDGES) {
        if (e.from === cur && !visited.has(e.to)) {
          visited.add(e.to);
          stack.push(e.to);
        }
      }
    }
    return visited;
  }

  function updateOverviewProgress() {
    if (document.documentElement.getAttribute('data-active-topic') !== 'overview') return;
    const total = NODES.length;
    const count = fwState.mastered.size;
    const pct = Math.min(100, Math.round((count / total) * 100));
    const textEl = document.getElementById('learning-progress-text');
    const barEl = document.getElementById('learning-progress-bar');
    if (textEl) textEl.textContent = `${count} / ${total} 已掌握`;
    if (barEl) barEl.style.width = `${Math.max(6, pct)}%`;
  }

  function getEdgePath(fromNode, toNode) {
    if (fromNode.col === toNode.col) {
      // Same-column vertical arc on right side so it never overlaps node text
      const sx = fromNode.x + NODE_W / 2 - 4;
      const sy = fromNode.y + (toNode.y > fromNode.y ? 12 : -12);
      const ex = toNode.x + NODE_W / 2 - 4;
      const ey = toNode.y + (toNode.y > fromNode.y ? -12 : 12);
      const bulge = 32;
      return `M ${sx} ${sy} C ${sx + bulge} ${sy}, ${ex + bulge} ${ey}, ${ex} ${ey}`;
    }
    const sx = fromNode.x + NODE_W / 2;
    const sy = fromNode.y;
    const ex = toNode.x - NODE_W / 2;
    const ey = toNode.y;
    const dx = Math.max(36, (ex - sx) * 0.48);
    // Subtle vertical arch for multi-column skips so long edges avoid crossing middle boxes
    const colSpan = toNode.col - fromNode.col;
    let cyOffset = 0;
    if (colSpan >= 2) {
      cyOffset = (sy + ey) / 2 < 280 ? -36 * (colSpan - 1) : 34 * (colSpan - 1);
    }
    return `M ${sx} ${sy} C ${sx + dx} ${sy + cyOffset}, ${ex - dx} ${ey + cyOffset}, ${ex} ${ey}`;
  }

  function isNodeInSpine(node) {
    if (fwState.spine === 'all') return true;
    if (fwState.spine === 'labs') return !!node.topicKey;
    return node.spines.includes(fwState.spine);
  }

  function renderFrameworkGraph() {
    const svg = document.getElementById('fw-graph-svg');
    if (!svg) return;

    const sel = fwState.selectedId;
    const directPre = new Set(getDirectPrereqs(sel).map((e) => e.from));
    const directNext = new Set(getDirectUnlocks(sel).map((e) => e.to));
    const allAnc = fwState.traceDeep ? getAllAncestors(sel) : directPre;
    const allDesc = fwState.traceDeep ? getAllDescendants(sel) : directNext;

    const spineFilterActive = fwState.spine !== 'all';

    // Build SVG markup
    let html = `
      <defs>
        <marker id="fw-arr-muted" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
          <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" class="fw-marker-muted"></path>
        </marker>
        <marker id="fw-arr-pre" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
          <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" class="fw-marker-pre"></path>
        </marker>
        <marker id="fw-arr-next" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
          <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" class="fw-marker-next"></path>
        </marker>
      </defs>
    `;

    // Swimlane column headers & subtle backdrops
    COLUMNS.forEach((col, idx) => {
      const bx = col.x - 92;
      const bw = 184;
      html += `
        <g class="fw-lane">
          <rect x="${bx}" y="10" width="${bw}" height="456" rx="12" class="fw-lane-bg ${idx % 2 === 0 ? 'is-alt' : ''}"></rect>
          <text x="${col.x}" y="32" text-anchor="middle" class="fw-lane-title">${col.title}</text>
          <text x="${col.x}" y="50" text-anchor="middle" class="fw-lane-sub">${col.sub}</text>
        </g>
      `;
    });

    // Render edges (inactive first, active on top)
    const edgeItems = EDGES.map((edge) => {
      const fn = nodeMap[edge.from];
      const tn = nodeMap[edge.to];
      let role = 'dim';
      let z = 0;

      const inSpine = !spineFilterActive || (isNodeInSpine(fn) && isNodeInSpine(tn));

      if (edge.to === sel) {
        role = 'pre-direct';
        z = 4;
      } else if (edge.from === sel) {
        role = 'next-direct';
        z = 4;
      } else if (fwState.traceDeep && allAnc.has(edge.from) && allAnc.has(edge.to)) {
        role = 'pre-deep';
        z = 2;
      } else if (fwState.traceDeep && allDesc.has(edge.from) && allDesc.has(edge.to)) {
        role = 'next-deep';
        z = 2;
      } else if (spineFilterActive && inSpine) {
        role = 'spine';
        z = 1;
      }
      return { edge, fn, tn, role, z };
    }).sort((a, b) => a.z - b.z);

    html += '<g class="fw-edges">';
    edgeItems.forEach(({ fn, tn, role }) => {
      const d = getEdgePath(fn, tn);
      const marker =
        role === 'pre-direct' || role === 'pre-deep'
          ? 'url(#fw-arr-pre)'
          : role === 'next-direct' || role === 'next-deep'
          ? 'url(#fw-arr-next)'
          : 'url(#fw-arr-muted)';
      html += `<path d="${d}" class="fw-edge is-${role}" marker-end="${marker}"></path>`;
    });
    html += '</g>';

    // Render nodes
    html += '<g class="fw-nodes">';
    NODES.forEach((node) => {
      const nx = node.x - NODE_W / 2;
      const ny = node.y - NODE_H / 2;
      const isSel = node.id === sel;
      const isPreDirect = directPre.has(node.id);
      const isNextDirect = directNext.has(node.id);
      const isPreDeep = !isPreDirect && allAnc.has(node.id);
      const isNextDeep = !isNextDirect && allDesc.has(node.id);
      const isMastered = fwState.mastered.has(node.id);
      const hasLab = !!node.topicKey && node.id !== 'n_exam23';

      // Check readiness: all direct prerequisites mastered
      const preList = getDirectPrereqs(node.id);
      const allPreReady = preList.every((e) => fwState.mastered.has(e.from));

      let roleClass = 'is-dim';
      if (isSel) roleClass = 'is-selected';
      else if (isPreDirect) roleClass = 'is-pre-direct';
      else if (isNextDirect) roleClass = 'is-next-direct';
      else if (isPreDeep) roleClass = 'is-pre-deep';
      else if (isNextDeep) roleClass = 'is-next-deep';
      else if (spineFilterActive && isNodeInSpine(node)) roleClass = 'is-spine';
      else if (!spineFilterActive && !sel) roleClass = 'is-normal';

      const statusBadge = isMastered
        ? '✅ 已掌握'
        : hasLab
        ? '⚡ 互动实验室'
        : allPreReady
        ? '🟢 可学习'
        : '📋 基础章节';

      const relationTag = isSel
        ? '当前焦点'
        : isPreDirect
        ? '直接前置'
        : isNextDirect
        ? '直接解锁'
        : isPreDeep
        ? '底层根基'
        : isNextDeep
        ? '远期进阶'
        : '';

      html += `
        <g class="fw-node ${roleClass} ${isMastered ? 'is-mastered' : ''} ${hasLab ? 'has-lab' : ''}" data-fw-node="${node.id}" role="button" tabindex="0" aria-label="${node.grade} ${node.title}">
          <rect x="${nx}" y="${ny}" width="${NODE_W}" height="${NODE_H}" rx="10" class="fw-node-rect"></rect>
          ${
            relationTag
              ? `<rect x="${nx + NODE_W - 60}" y="${ny - 9}" width="56" height="18" rx="9" class="fw-rel-pill"></rect>
                 <text x="${nx + NODE_W - 32}" y="${ny + 4}" text-anchor="middle" class="fw-rel-text">${relationTag}</text>`
              : ''
          }
          <text x="${nx + 10}" y="${ny + 18}" class="fw-node-grade">${node.grade}</text>
          <text x="${nx + 10}" y="${ny + 38}" class="fw-node-title">${node.title}</text>
          <text x="${nx + 10}" y="${ny + 56}" class="fw-node-sub">${statusBadge}</text>
        </g>
      `;
    });
    html += '</g>';

    svg.innerHTML = html;

    // Bind click, double-click (jump directly to lab), & keyboard events on nodes
    svg.querySelectorAll('[data-fw-node]').forEach((el) => {
      const nid = el.getAttribute('data-fw-node');
      const selectIt = () => {
        fwState.selectedId = nid;
        renderFrameworkAll();
      };
      el.addEventListener('click', selectIt);
      el.addEventListener('dblclick', () => {
        const nd = nodeMap[nid];
        if (nd && nd.topicKey && typeof window.switchGeometryTopic === 'function') {
          window.switchGeometryTopic(nd.topicKey);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          selectIt();
        }
      });
    });
  }

  function renderFrameworkInspector() {
    const mount = document.getElementById('fw-inspector-mount');
    if (!mount) return;

    const node = nodeMap[fwState.selectedId];
    if (!node) return;

    const preEdges = getDirectPrereqs(node.id);
    const nextEdges = getDirectUnlocks(node.id);
    const allAnc = getAllAncestors(node.id);
    const allDesc = getAllDescendants(node.id);
    const isMastered = fwState.mastered.has(node.id);
    const unmasteredPre = preEdges.filter((e) => !fwState.mastered.has(e.from));

    const preHtml = preEdges.length
      ? preEdges
          .map((e) => {
            const fn = nodeMap[e.from];
            const done = fwState.mastered.has(fn.id);
            return `
              <button type="button" class="fw-dep-card is-pre" data-fw-jump="${fn.id}">
                <div class="fw-dep-head">
                  <strong>${done ? '✅' : '🧱'} ${fn.grade} · ${fn.title}</strong>
                  <span class="fw-dep-tag">${fn.topicKey ? '有实验室' : '溯源 →'}</span>
                </div>
                <div class="fw-dep-why">${e.why}</div>
              </button>`;
          })
          .join('')
      : '<div class="text-xs opacity-75">🌱 这是整个初中几何体系的<strong>最底层起始基石</strong>，无需其他前置章节！</div>';

    const nextHtml = nextEdges.length
      ? nextEdges
          .map((e) => {
            const tn = nodeMap[e.to];
            return `
              <button type="button" class="fw-dep-card is-next" data-fw-jump="${tn.id}">
                <div class="fw-dep-head">
                  <strong>🚀 ${tn.grade} · ${tn.title}</strong>
                  <span class="fw-dep-tag">${tn.topicKey ? '有实验室' : '查看 →'}</span>
                </div>
                <div class="fw-dep-why">${e.why}</div>
              </button>`;
          })
          .join('')
      : '<div class="text-xs opacity-75">🏆 这是初中几何的<strong>中考终极压轴出口</strong>，汇集前面所有核心定理与模型！</div>';

    const readyBanner =
      isMastered
        ? `<div class="callout-box is-success">✅ 已标记<strong>已掌握</strong>！可点右侧“直接解锁”继续进阶。</div>`
        : unmasteredPre.length === 0
        ? `<div class="callout-box is-success">🟢 <strong>前置条件已齐备！</strong>可直接攻克本章。</div>`
        : `<div class="callout-box">💡 建议先巩固前置：<strong>${unmasteredPre.map((e) => nodeMap[e.from].title).join('、')}</strong>（${unmasteredPre.length} 项未标掌握）</div>`;

    mount.innerHTML = `
      <div class="fw-inspector-grid">
        <div class="fw-insp-col">
          <div class="fw-inspector-head">
            <div>
              <span class="tag-pill">${node.grade}</span>
              <h3 class="text-base font-bold mt-1">${node.title}</h3>
            </div>
            <button type="button" id="btn-fw-toggle-master" class="action-chip ${isMastered ? 'is-active' : ''}">
              ${isMastered ? '✅ 已掌握' : '⬜ 标记掌握'}
            </button>
          </div>
          <p class="text-xs leading-relaxed opacity-90 mb-2">${node.summary}</p>
          <div class="invariant-strip mb-2" style="margin-top:0;">
            <div class="invariant-kpi">
              <span class="kpi-label">直接前置 / 根基</span>
              <span class="kpi-val">${preEdges.length} / ${allAnc.size} 章</span>
            </div>
            <div class="invariant-kpi">
              <span class="kpi-label">直接解锁 / 辐射</span>
              <span class="kpi-val">${nextEdges.length} / ${allDesc.size} 章</span>
            </div>
          </div>
          ${readyBanner}
          ${
            node.topicKey
              ? `<div class="mt-2">
                   <button type="button" id="btn-fw-open-lab" class="primary-next-btn" style="width:100%;">
                     ⚡ 进入【${node.topicLabel}】→
                   </button>
                 </div>`
              : `<div class="mt-2 text-xs opacity-75" style="padding:7px 10px;border-radius:8px;border:1px dashed var(--border);">
                   📌 框架节点（未单开实验室），可先点旁侧前置/进阶的互动实验室！
                 </div>`
          }
          <div class="fw-dep-section">
            <div class="fw-dep-title">🔑 本章核心考点</div>
            <ul class="text-xs leading-relaxed space-y-1" style="margin:0;padding-left:18px;">
              ${node.keyPoints.map((kp) => `<li>${kp}</li>`).join('')}
            </ul>
          </div>
        </div>

        <div class="fw-insp-col">
          <div class="fw-dep-title is-pre">🧱 直接前置基础（靠谁打底？）</div>
          <div class="space-y-2">${preHtml}</div>
        </div>

        <div class="fw-insp-col">
          <div class="fw-dep-title is-next">🚀 直接解锁进阶（通往哪里？）</div>
          <div class="space-y-2">${nextHtml}</div>
        </div>
      </div>
    `;

    document.getElementById('btn-fw-toggle-master')?.addEventListener('click', () => {
      if (fwState.mastered.has(node.id)) fwState.mastered.delete(node.id);
      else fwState.mastered.add(node.id);
      saveMastered(fwState.mastered);
      renderFrameworkAll();
    });

    document.getElementById('btn-fw-open-lab')?.addEventListener('click', () => {
      if (node.topicKey && typeof window.switchGeometryTopic === 'function') {
        window.switchGeometryTopic(node.topicKey);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });

    mount.querySelectorAll('[data-fw-jump]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nid = btn.getAttribute('data-fw-jump');
        fwState.selectedId = nid;
        if (nodeMap[nid]) fwState.mobileCol = nodeMap[nid].col;
        renderFrameworkAll();
      });
    });
  }

  function renderFrameworkMobileDeck() {
    const deck = document.getElementById('fw-mobile-deck');
    const cardWrap = document.getElementById('fw-graph-card');
    if (!deck) return;

    const sel = fwState.selectedId;
    if (!fwState.mobileCol) {
      fwState.mobileCol = nodeMap[sel] ? nodeMap[sel].col : 1;
    }
    const directPre = new Set(getDirectPrereqs(sel).map((e) => e.from));
    const directNext = new Set(getDirectUnlocks(sel).map((e) => e.to));
    const allAnc = fwState.traceDeep ? getAllAncestors(sel) : directPre;
    const allDesc = fwState.traceDeep ? getAllDescendants(sel) : directNext;

    const shortCols = [
      { id: 1, label: '六年级' },
      { id: 2, label: '七年级' },
      { id: 3, label: '八年级' },
      { id: 4, label: '九年级' },
      { id: 5, label: '压轴拓展' }
    ];

    const colNodes = NODES.filter((n) => n.col === fwState.mobileCol);
    const tabsHtml = shortCols
      .map((c) => {
        const hasRel = NODES.some((n) => n.col === c.id && (n.id === sel || directPre.has(n.id) || directNext.has(n.id)));
        const active = c.id === fwState.mobileCol;
        return `<button type="button" class="fw-m-tab ${active ? 'is-active' : ''}" data-fw-mcol="${c.id}">${c.label}${hasRel && !active ? ' ·' : ''}</button>`;
      })
      .join('');

    const cardsHtml = colNodes
      .map((n) => {
        let relCls = '';
        let badge = '';
        if (n.id === sel) {
          relCls = 'is-selected';
          badge = '<span class="fw-m-badge is-sel">当前</span>';
        } else if (directPre.has(n.id)) {
          relCls = 'is-pre';
          badge = '<span class="fw-m-badge is-pre">直接前置</span>';
        } else if (directNext.has(n.id)) {
          relCls = 'is-next';
          badge = '<span class="fw-m-badge is-next">直接解锁</span>';
        } else if (allAnc.has(n.id)) {
          relCls = 'is-pre-deep';
          badge = '<span class="fw-m-badge is-pre">底层根基</span>';
        } else if (allDesc.has(n.id)) {
          relCls = 'is-next-deep';
          badge = '<span class="fw-m-badge is-next">远期延伸</span>';
        }
        const mastered = fwState.mastered.has(n.id);
        return `
          <div class="fw-m-card ${relCls}" data-fw-mnode="${n.id}" role="button" tabindex="0">
            <div class="fw-m-card-top">
              <span class="fw-m-grade">${n.grade}${mastered ? ' ✓' : ''}</span>
              ${badge}
            </div>
            <div class="fw-m-title">${n.title}</div>
            <div class="fw-m-sub">${n.shortSub}</div>
            ${n.topicKey ? `<button type="button" class="fw-m-go" data-fw-mlab="${n.topicKey}">⚡ 进入实验室 →</button>` : ''}
          </div>
        `;
      })
      .join('');

    deck.innerHTML = `
      <div class="fw-m-head">
        <div class="fw-m-tabs">${tabsHtml}</div>
        <button type="button" id="btn-fw-toggle-svg" class="action-chip ${fwState.mobileShowSvg ? 'is-active' : ''}" style="white-space:nowrap;">
          ${fwState.mobileShowSvg ? '📱 收起大图' : '🗺️ 横向大图'}
        </button>
      </div>
      <div class="fw-m-grid">${cardsHtml}</div>
      <div class="text-xs opacity-75 mt-2">👆 点卡片看下方“前置基础 &amp; 后续解锁”，点 ⚡ 直接做互动实验</div>
    `;

    cardWrap?.classList.toggle('is-svg-open', !!fwState.mobileShowSvg);

    const tabsWrap = deck.querySelector('.fw-m-tabs');
    const activeTab = deck.querySelector('.fw-m-tab.is-active');
    if (tabsWrap && activeTab) {
      tabsWrap.scrollLeft = Math.max(0, activeTab.offsetLeft - (tabsWrap.clientWidth - activeTab.offsetWidth) / 2);
    }

    deck.querySelectorAll('[data-fw-mcol]').forEach((btn) => {
      btn.addEventListener('click', () => {
        fwState.mobileCol = parseInt(btn.getAttribute('data-fw-mcol'), 10);
        renderFrameworkMobileDeck();
      });
    });

    document.getElementById('btn-fw-toggle-svg')?.addEventListener('click', () => {
      fwState.mobileShowSvg = !fwState.mobileShowSvg;
      renderFrameworkMobileDeck();
    });

    deck.querySelectorAll('[data-fw-mnode]').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (e.target.closest('[data-fw-mlab]')) return;
        fwState.selectedId = el.getAttribute('data-fw-mnode');
        renderFrameworkAll();
      });
    });

    deck.querySelectorAll('[data-fw-mlab]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const tk = btn.getAttribute('data-fw-mlab');
        if (tk && typeof window.switchGeometryTopic === 'function') {
          window.switchGeometryTopic(tk);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    });
  }

  function renderFrameworkMatrix() {
    const tbody = document.getElementById('fw-matrix-tbody');
    if (!tbody) return;
    tbody.innerHTML = NODES.map((n) => {
      const pres = getDirectPrereqs(n.id).map((e) => nodeMap[e.from].title);
      const nexts = getDirectUnlocks(n.id).map((e) => nodeMap[e.to].title);
      const isLab = !!n.topicKey;
      return `
        <tr>
          <td><strong>${n.grade}</strong><br>${n.title}</td>
          <td>${pres.length ? pres.join('、') : '<em>最底层公理起点</em>'}</td>
          <td>${nexts.length ? nexts.join('、') : '<em>中考终极压轴出口</em>'}</td>
          <td>
            ${
              isLab
                ? `<button type="button" class="action-chip" data-fw-table-lab="${n.topicKey}">⚡ 进实验室 →</button>`
                : `<button type="button" class="action-chip" data-fw-table-focus="${n.id}">🔍 图谱定位</button>`
            }
          </td>
        </tr>
      `;
    }).join('');

    tbody.querySelectorAll('[data-fw-table-lab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (typeof window.switchGeometryTopic === 'function') {
          window.switchGeometryTopic(btn.getAttribute('data-fw-table-lab'));
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    });

    tbody.querySelectorAll('[data-fw-table-focus]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nid = btn.getAttribute('data-fw-table-focus');
        fwState.selectedId = nid;
        if (nodeMap[nid]) fwState.mobileCol = nodeMap[nid].col;
        renderFrameworkAll();
        document.getElementById('fw-graph-card')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });
  }

  function renderFrameworkAll() {
    updateOverviewProgress();
    renderFrameworkGraph();
    renderFrameworkMobileDeck();
    renderFrameworkInspector();
  }

  function initFrameworkControls() {
    document.querySelectorAll('.fw-spine-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        fwState.spine = btn.getAttribute('data-fw-spine');
        document.querySelectorAll('.fw-spine-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
        // Auto-select a representative node for each spine so the chain lights up immediately
        if (fwState.spine === 'proof') fwState.selectedId = 'n_sim';
        else if (fwState.spine === 'calc') fwState.selectedId = 'n_trig';
        else if (fwState.spine === 'exam') fwState.selectedId = 'n_ext';
        else if (fwState.spine === 'labs') fwState.selectedId = 'n_rt';
        if (nodeMap[fwState.selectedId]) fwState.mobileCol = nodeMap[fwState.selectedId].col;
        renderFrameworkAll();
      });
    });

    const deepBtn = document.getElementById('btn-fw-trace-deep');
    deepBtn?.addEventListener('click', () => {
      fwState.traceDeep = !fwState.traceDeep;
      deepBtn.classList.toggle('is-active', fwState.traceDeep);
      deepBtn.textContent = fwState.traceDeep ? '🔗 整链溯源：开' : '🔗 整链溯源：关';
      renderFrameworkAll();
    });

    document.getElementById('btn-fw-reset-master')?.addEventListener('click', () => {
      fwState.mastered = new Set(['n_seg']);
      saveMastered(fwState.mastered);
      renderFrameworkAll();
    });

    const quickSel = document.getElementById('topic-quick-select');
    quickSel?.addEventListener('change', () => {
      if (typeof window.switchGeometryTopic === 'function') {
        window.switchGeometryTopic(quickSel.value);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });

    // Expose quick focus helper
    window.focusGeometryFrameworkNode = function (nodeId) {
      if (nodeMap[nodeId]) {
        fwState.selectedId = nodeId;
        fwState.mobileCol = nodeMap[nodeId].col;
        renderFrameworkAll();
      }
    };
  }

  document.addEventListener('DOMContentLoaded', () => {
    initFrameworkControls();
    renderFrameworkMatrix();
    renderFrameworkAll();
    window.addEventListener('themechange', renderFrameworkAll);
  });
})();
