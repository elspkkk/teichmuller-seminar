// The IDs are permanent URL fragments. Use a Shanghai calendar date or offset-qualified start and end timestamps.
window.seminar = {
  programme: [
    {
      id: "markings", book: "An Introduction to Teichmüller Spaces", authors: "Imayoshi–Taniguchi",
      citation: { author: "Yoichi Imayoshi & Masahiko Taniguchi", year: "1992", range: "第一章 · §§1.1–1.5", note: "拟共形映射与共形度量，兼及复环面的标记。" }, range: "第一章", sign: "basis", plates: ["ellipse", "domain", "basis"], title: "标记曲面的复结构", english: "Marked conformal structures",
      reading: "Imayoshi–Taniguchi · Ch. 1", short: "从标记映射的微分与度量的共形类出发，比较同一参考曲面上的复结构。",
      question: "固定一张有标记的曲面，怎样从映射的微分和度量的共形类读出同一个 Teichmüller 点？",
      blocks: [
        {anchor:"part-3", equations:"beltrami", title:"拟共形映射与 Beltrami 微分", figure:"ellipse", locator:"§1.4", emphasis:"主讲",
         ref:"Imayoshi–Taniguchi §1.4，书页 16–20，图 1.11、命题 1.5 与定理 1.6",
         prepare:"取保向微分同胚 $f$，在源和目标的全纯坐标中写出局部表示 $F$。用正雅可比说明 $F$ 的复线性部分非零。",
         discuss:"把单位圆送到无穷小椭圆。从长短轴之比读出畸变，再跟踪换坐标时系数的相位。用复合公式比较两个标记映射，判断目标之间的比较映射何时双全纯。",
         stop:"能从局部的轴比走到全局的等价关系，解释同一个 Beltrami 微分为何确定同一种拉回复结构。"},
        {anchor:"part-4", equations:"metric", title:"等温坐标与共形度量", figure:"ellipse", locator:"§1.5", emphasis:"主讲",
         ref:"Imayoshi–Taniguchi §1.5，书页 20–23，公式 (1.10)、(1.12) 与定理 1.8",
         prepare:"写下一般正定度量的三个实系数。观察把度量乘以正函数时，长度和夹角分别怎样改变。",
         discuss:"由度量的局部表达式读出正函数 $\\lambda$ 与复系数 $\\mu$。在等温坐标方程中辨认同一个 $\\mu$，再把目标上的相容度量沿标记拉回参考曲面。",
         stop:"能说明定理 1.8 中的两种等价关系，指出哪个商保留标记，以及正函数因子在哪里被消去。"},
        {anchor:"part-2", title:"复环面的周期与标记", figure:"domain", locator:"§1.2", emphasis:"主要例子",
         ref:"Imayoshi–Taniguchi §1.2，书页 9–14，定理 1.1–1.3",
         prepare:"把一个正向周期基归一化为 $(1,\\tau )$，在上半平面中标出 $\\tau$ 与 $\\tau +1$。",
         discuss:"比较换基前后的格子和两条有序闭路。解释无标记环面的参数为何需对模群取商，以及标准标记为何唯一确定 $\\tau$。",
         stop:"能用同一对环面分别检验双全纯等价和带标记等价。"},
        {anchor:"part-5", title:"把标记推广到高亏格", locator:"§1.3", emphasis:"过渡",
         ref:"Imayoshi–Taniguchi §1.3，定理 1.4",
         prepare:"固定参考曲面 $R$ 与一组典范生成元。",
         discuss:"用 $f$ 把生成元送到目标曲面，写出两个标记之间的同伦条件。",
         stop:"明确随后比较的映射都以 $R$ 为定义域。"},
        {anchor:"part-1", title:"从椭圆积分得到周期格子", figure:"basis", locator:"§1.1", emphasis:"预备",
         ref:"Imayoshi–Taniguchi §1.1，图 1.8（书页 7）",
         prepare:"回顾双叶曲面上的椭圆积分。",
         discuss:"更换积分路径会增加一个周期，模去周期格子得到复环面。",
         stop:"认清环面例子中的格子和周期基。"}
      ]
    },
    {
      id: "pants", book: "Lectures on Hyperbolic Geometry", authors: "Benedetti–Petronio",
      citation: { author: "Riccardo Benedetti & Carlo Petronio", year: "1992", range: "§B.4 · 书页 61–81", note: "从闭测地代表与裤分解读到直角六边形、粘合和扭转。" }, range: "§B.4", sign: "seams", plates: ["seams", "twist"], title: "裤分解与长度–扭转坐标", english: "Pants decompositions & twists",
      reading: "Benedetti–Petronio · §B.4", short: "从测地剪缝确定每条裤子的形状，再沿等长边界带扭转地粘回曲面。",
      question: "固定一个裤分解后，哪些长度和扭转数据可以确定一张带标记的闭双曲曲面？",
      blocks: [
        {title: "从自由同伦类到闭测地线", locator: "书页 61–67", ref: "Benedetti–Petronio，书页 61–67，命题 B.4.3、引理 B.4.4–5、命题 B.4.7",
         prepare: "固定闭可定向曲面，亏格至少为二。对照标记双曲结构的定义，画出一条闭路到万有覆盖的提升。",
         discuss: "移动基点怎样对应共轭？把一个非平凡覆盖变换的不变轴投回闭双曲曲面，辨认相应自由同伦类的闭测地代表。",
         stop: "能说明换一个共轭代表为何不改变投影的测地线，并说出闭曲面假设在这里的作用。"},
        {title: "在亏格二曲面上选择剪缝", locator: "书页 66–68", ref: "Benedetti–Petronio，书页 66–68，命题 B.4.7、注 B.4.8",
         prepare: "在闭可定向亏格二曲面上，画出三条互不相交、两两不同位的本质简单闭曲线，使补集切开后成为两条裤子。",
         discuss: "说明本质、同位与自由同伦。对闭双曲曲面，引用本质简单闭曲线的测地代表及其不交性，把拓扑剪缝换成测地剪缝。",
         stop: "每个人都能在自己的图上标出剪开后六个边界圆的来源。"},
        {title: "用两个直角六边形造一条裤子", figure: "seams", locator: "书页 68–73", ref: "Benedetti–Petronio，书页 68–73，图 B.18、B.22",
         prepare: "先看引理 B.4.11 与图 B.18，再读命题 B.4.13 的陈述、命题 B.4.15 与图 B.22。",
         discuss: "沿三条垂直于边界的接缝把双曲裤子切成两个全等直角六边形。指出三个交替边为什么分别等于三个边界长度的一半，再沿另三边粘回。",
         stop: "给定三个正数，能说明裤子的存在性和等距意义下的唯一性。可引用直角六边形定理。"},
        {title: "粘回曲面时记录扭转", figure: "twist", locator: "书页 73–81", ref: "Benedetti–Petronio，书页 73–81，图 B.23–25、定理 B.4.17 与 B.4.21",
         prepare: "在两条等长边界上标出参考接缝的端点。剪开一条领圈并把它展开成带状，画出粘合端点沿边界移动的情形。",
         discuss: "固定裤分解、边界定向与扭转零点，沿每条剪缝记录长度和实扭转。比较相差一整圈的两个粘合，追踪穿过领圈的标记曲线。",
         stop: "对闭亏格 $g\\ge 2$ 的情形，能数出 $3g-3$ 个正长度和同样多个实扭转，并解释忘掉标记后为什么还要考虑映射类群的作用。"}
      ]
    }
  ],
  // One real meeting per record. Repeated meetings may share a programmeId.
  meetings: [{
    id: "2026-12-09", date: "2026-12-09", speakerIds: ["jiang"], programmeId: "markings",
    title: "第一场 · 标记曲面的两种描述",
    abstract: "固定参考曲面 $R$。一个光滑标记既能拉回目标上的复结构，也能拉回与之相容的度量。这两种拉回为什么给出同一个 Teichmüller 点？",
    focus: [
      {section:"§1.4", equations:"beltrami", title:"从圆的像读出映射的畸变", text:"把标记在全纯坐标中的表示记为 $F$。微分把圆送到椭圆，其轴比 $K(z)$ 测量点态畸变。系数非零时，其辐角的一半给出源坐标中的最大伸长方向（模 $\\pi$）。复合公式给出一个判别：两个标记的系数相同时，它们之间的比较映射双全纯。"},
      {section:"§1.5", equations:"metric", title:"从等温坐标找回同一个系数", text:"将度量写成下式，其中 $\\lambda>0$、$|\\mu|<1$。等温坐标 $w$ 满足的 Beltrami 方程含有同一个系数。最后证明定理 1.8：把点态正倍数视为等价，再按与恒等同伦的保向微分同胚取商，就得到带标记的空间。"}
    ],
    reading: "先精读书页 16–23。用 §1.2 的带标记环面检验两种等价关系；§1.3 给出一般亏格的标记语言，§1.1 提供所需的周期格子。"
  }, {
    id: "session-2", title: "第二场讨论", provisional: true, speakerIds: ["shen", "wu-yu"]
  }],
  materials: [{
    meetingId: "2026-12-09", title: "Teichmüller Space of Genus $g$", kind: "英文讲义 · PDF · 9 页",
    url: "files/RiemannSurfaces-Seminar-2026-12-09-en.pdf",
    sections: [
      {page: 6, range: "6–7", title: "§1.4　拟共形映射与 Beltrami 系数", emphasis: "主讲"},
      {page: 8, range: "8–9", title: "§1.5　等温坐标与度量重构", emphasis: "主讲"},
      {page: 3, range: "3–5", title: "§1.2　环面分类与标记", emphasis: "主要例子"},
      {page: 5, range: "5", title: "§1.3　一般亏格的标记", emphasis: "过渡"},
      {page: 1, range: "1–2", title: "§1.1　椭圆积分与周期", emphasis: "预备"}
    ]
  }],
  people: [
    {id: "jiang", name: "姜伟晋"},
    {id: "shen", name: "沈添奕"},
    {id: "wu-yun", name: "仵允华"},
    {id: "wu-yu", name: "巫宇琨"},
    {id: "zhang", name: "章梓杭"},
    {id: "su", name: "苏天元"},
    {id: "dou", name: "窦文涛"}
  ],
  contact: null
};
