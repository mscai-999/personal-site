/**
 * ============================================================
 * 个人网站内容配置文件（改内容只需要改这一个文件！）
 * ============================================================
 * 替换图片方法：
 * 把你的照片/封面图放到 assets/ 文件夹里，
 * 然后把下面对应的 "./assets/xxx.jpg" 改成你的文件名即可。
 */

window.SITE_DATA = {
  // 1. 网站基本信息 & 联系方式
  site: {
    title: "蔡彩丽的个人主页 | Personal Space",
    logoText: "CAI CAILI",
    email: "920560241@qq.com",
    wechat: "caicaili945",
    xiaohongshu: "https://xhslink.com/o/AwUBbdiLiVV",
    douyin: "https://v.douyin.com/lL0x8C6C8-0/",
    footerText: "Built with AI · 卷孩子不如卷自己，持续学习，持续折腾",
  },

  // 2. 首页 Hero 区域
  hero: {
    greeting: "我是",
    name: "蔡彩丽", // 粉色高亮块
    roleLine: "AI & 英语学习者，",
    highlightPrefix: "全职探索",
    highlightText: "无限可能", // 蓝色高亮块
    tags: [
      "两个娃的妈妈（10岁 & 4岁，已上学）",
      "每天留出属于自己的黄金几小时，学英语、折腾 AI",
      "不装大神，记录普通妈妈重启成长的真实过程",
    ],
    ctaText: "More about me",
    avatar: "./assets/avatar-custom.png", // 换成你的照片或 AI 生成的卡通肖像
    avatarSticker: "ONLINE ✨",
  },

  // 3. 「关于我」页面
  about: {
    headingPrefix: "Welcome to",
    headingHighlight: "蔡彩丽的世界！",
    paragraphs: [
      "1993.03，我在山西临汾的一个小村子里出生，可能因为我是家里的老大且是家里唯一的女孩，感觉爸妈疼我更多一些。受爸爸的影响，在遇到困难时，我总能迅速思考，寻找解决办法。",
      "我是一个特别宅的人，如果能解决我的生存问题，我感觉在家宅一个月对我来说一点也不难。现实生活中，我也不擅长和别人打交道，尤其不擅长和半熟不熟的人交流；我是一个直性子，也不太能懂别人的话外音。",
      "我已经做了近 10 年的全职宝妈，卷过孩子的学习、运动，但最终发现卷孩子不如卷自己。现在我的想法是让孩子过好属于他的人生，我自己要过属于自己的人生——在 AI 发展如此迅速的时代，谁能想到 10 年后、20 年后社会会变成什么样呢？",
    ],
    // 右侧趣味 ID CARD 个人名片
    idCard: {
      topBanner: "PERSONAL SPACE · CREATOR PASS",
      avatar: "./assets/avatar-custom.png",
      name: "蔡彩丽",
      tag1Label: "身份",
      tag1Value: "两个娃的妈妈",
      tag2Label: "状态",
      tag2Value: "英语 & AI 探索中",
      birthday: "1993.03",
      location: "山西长治",
      idNumber: "CCL-199303-OVO",
      stampText: "OFFICIAL\nVIBE",
      badgeText: "HELLO",
    },
    // 中间醒目 Slogan
    slogan: {
      highlight: "“卷孩子不如卷自己，让孩子过好他的人生，我也要过好属于我的人生！”",
      subline1: "我正在朝着自己喜欢的方向前进！",
      subline2: "在 AI 发展如此迅速的时代，谁能想到 3 年、5 年、10 年后我会成为什么样的人呢？",
    },
    // 近日生活（3张卡片）
    recentUpdates: [
      {
        icon: "🎙️",
        color: "blue", // blue | pink | green | yellow
        label: "最近在做",
        content: "研究如何直播学英语",
      },
      {
        icon: "💰",
        color: "pink",
        label: "最近在探索",
        content: "如何用 AI 挣钱",
      },
      {
        icon: "📖",
        color: "green",
        label: "最近在看",
        content: "吴恩达的机器学习",
      },
    ],
    // 地球 Online 开放游戏进度（时间线）
    timeline: {
      title: "地球Online",
      titleHighlight: "开放游戏进度",
      mainQuests: [
        {
          date: "2026.11",
          tag: "主线",
          color: "pink",
          icon: "🎥",
          text: "开始自媒体之路，刚开始拍英语打卡没流量，无意间吐槽克劳德播放量破 3 万",
        },
        {
          date: "2026.10",
          tag: "主线",
          color: "blue",
          icon: "💻",
          text: "下定决心学 AI，斥巨资分期买了人生第一台 Mac 电脑",
        },
        {
          date: "2026.04",
          tag: "主线",
          color: "green",
          icon: "🌈",
          text: "两个孩子全部上学，拥有了一大段属于自己的时间，同时刷到各种 AI 的视频",
        },
        {
          date: "2023.01",
          tag: "主线",
          color: "yellow",
          icon: "⚖️",
          text: "第二次当妈妈，从此开启端水的生活",
        },
        {
          date: "2017.08",
          tag: "主线",
          color: "pink",
          icon: "👶",
          text: "人生第一次当妈妈，很穷但也相当幸福",
        },
        {
          date: "2016.11",
          tag: "主线",
          color: "blue",
          icon: "💍",
          text: "和相恋 4 年的男友结婚，无限憧憬未来的生活",
        },
      ],
      sideQuests: [
        {
          date: "2026.11",
          tag: "支线",
          color: "blue",
          icon: "🎮",
          text: "用 AI 给儿子做了个任务管理器 App，加入了游戏功能，解决了他作业任务不清晰和各科打卡问题，设计了 App 的 Logo、Slogan 和名字，但最近决定暂停开发它了",
        },
        {
          date: "2026.10",
          tag: "支线",
          color: "pink",
          icon: "🗣️",
          text: "第一次用 AI 做出了专属自己的英语学习工具，经过不断完善，最近计划直播用这个工具学英语的过程，希望能结识一些学英语的同伴",
        },
        {
          date: "待解锁",
          tag: "想做的事",
          color: "yellow",
          icon: "✨",
          text: "减肥 / 健身 / 学跳舞 / 学化妆 / 读书——但这些都得排在我把 AI 和自媒体跑通之后",
        },
      ],
    },
  },

  // 4. 「文章」页面（The Journal）
  articles: {
    subtitle: "随手记下学习笔记、生活感悟和折腾 AI 的踩坑日记。",
    items: [
      {
        id: "art-1",
        date: "2026-04-10",
        tag: "AI 实践",
        color: "pink",
        title: "零基础不懂代码，我是怎么靠聊天做出第一个个人网站的",
        summary: "记录从找模板、截图喂给 AI 到一步步微调样式和动效的全过程，原来做网站真的没有想象中那么难。",
        cover: "./assets/cover-1.svg",
        url: "https://www.xiaohongshu.com/",
      },
      {
        id: "art-2",
        date: "2026-03-22",
        tag: "英语学习",
        color: "blue",
        title: "每天 1 小时，我如何用 AI 帮自己搭了一套不花钱的英语口语环境",
        summary: "分享我每天实测好用的提示词和复盘方法，从不敢开口到能聊日常话题。",
        cover: "./assets/cover-2.svg",
        url: "https://www.xiaohongshu.com/",
      },
      {
        id: "art-3",
        date: "2026-02-15",
        tag: "成长复盘",
        color: "yellow",
        title: "普通人做自媒体第 1 个月：我踩过的 3 个坑和最真实的收获",
        summary: "不卖焦虑、不吹暴富，复盘普通人从 0 起号时最容易卡住的几个心理和执行关口。",
        cover: "./assets/cover-3.svg",
        url: "https://www.xiaohongshu.com/",
      },
    ],
  },

  // 5. 「视频」页面（Video Library）—— 已同步你的 11 条真实抖音作品
  videos: {
    subtitle: "记录我学习英语、折腾 AI 工具和真实成长的抖音视频合集。",
    items: [
      {
        id: "dy-7717143512349552875",
        title: "求助 求助",
        platform: "抖音",
        likes: "213",
        comments: "258",
        collects: "82",
        date: "2026-12-08",
        cover: "./assets/douyin/7717143512349552875.jpg",
        url: "https://www.douyin.com/video/7717143512349552875",
      },
      {
        id: "dy-7716913107063587835",
        title: "怎么用上官方的克劳德 gpt",
        platform: "抖音",
        likes: "26",
        comments: "9",
        collects: "15",
        date: "2026-12-08",
        cover: "./assets/douyin/7716913107063587835.jpg",
        url: "https://www.douyin.com/video/7716913107063587835",
      },
      {
        id: "dy-7715804234298832497",
        title: "宝妈学Ai就是瞎折腾？",
        platform: "抖音",
        likes: "18",
        comments: "16",
        collects: "3",
        date: "2026-12-05",
        cover: "./assets/douyin/7715804234298832497.jpg",
        url: "https://www.douyin.com/video/7715804234298832497",
      },
      {
        id: "dy-7715347154672311461",
        title: "抖音热门作品（356赞 · 398评论）",
        platform: "抖音",
        likes: "356",
        comments: "398",
        collects: "69",
        date: "2026-12-04",
        cover: "./assets/douyin/7715347154672311461.jpg",
        url: "https://www.douyin.com/video/7715347154672311461",
      },
      {
        id: "dy-7714559571188243898",
        title: "Codex新用法 香！",
        platform: "抖音",
        likes: "26",
        comments: "6",
        collects: "16",
        date: "2026-12-01",
        cover: "./assets/douyin/7714559571188243898.jpg",
        url: "https://www.douyin.com/video/7714559571188243898",
      },
      {
        id: "dy-7714174208817714021",
        title: "写作业攒“菇币”，娃居然不磨蹭了",
        platform: "抖音",
        likes: "18",
        comments: "8",
        collects: "10",
        date: "2026-11-30",
        cover: "./assets/douyin/7714174208817714021.jpg",
        url: "https://www.douyin.com/video/7714174208817714021",
      },
      {
        id: "dy-7713691866906103082",
        title: "3D星空动态桌面 免费送给你",
        platform: "抖音",
        likes: "17",
        comments: "9",
        collects: "5",
        date: "2026-11-29",
        cover: "./assets/douyin/7713691866906103082.jpg",
        url: "https://www.douyin.com/video/7713691866906103082",
      },
      {
        id: "dy-7712733309851386554",
        title: "做什么大项目非用克劳德不可",
        platform: "抖音",
        likes: "159",
        comments: "155",
        collects: "54",
        date: "2026-11-27",
        cover: "./assets/douyin/7712733309851386554.jpg",
        url: "https://www.douyin.com/video/7712733309851386554",
      },
      {
        id: "dy-7711699290951438265",
        title: "13天6个号 克劳德好样的",
        platform: "抖音",
        likes: "307",
        comments: "476",
        collects: "62",
        date: "2026-11-24",
        cover: "./assets/douyin/7711699290951438265.jpg",
        url: "https://www.douyin.com/video/7711699290951438265",
      },
      {
        id: "dy-7711448087411887482",
        title: "用Ai给自己做了个习英语的小工具",
        platform: "抖音",
        likes: "5",
        comments: "4",
        collects: "2",
        date: "2026-11-23",
        cover: "./assets/douyin/7711448087411887482.jpg",
        url: "https://www.douyin.com/video/7711448087411887482",
      },
      {
        id: "dy-7710100997753888891",
        title: "全职宝妈用Ai学英语第一天",
        platform: "抖音",
        likes: "6",
        comments: "0",
        collects: "1",
        date: "2026-11-19",
        cover: "./assets/douyin/7710100997753888891.jpg",
        url: "https://www.douyin.com/video/7710100997753888891",
      },
    ],
  },

  // 6. 「产品」页面（Vibe Workshop）
  products: {
    subtitle: "为了让生活和学习更简单、有趣一点点，和 AI 聊着聊着做出的一些小玩意儿。",
    items: [
      {
        id: "eat-what",
        badge: "内置体验",
        badgeColor: "yellow",
        title: "等会儿吃啥？",
        tagline: "别纠结了，让命运决定！",
        description: "专为选择困难症准备的随机选餐小工具，支持按「出去吃 / 早餐 / 午餐 / 晚餐」分类，一键随机抽签，还能自己添加常吃的店或菜名。",
        actionText: "View Product",
        type: "modal", // modal 表示点开内置弹窗直接使用；link 表示跳转外部链接
        modalId: "eat-what-modal",
      },
      {
        id: "nora-english",
        badge: "核心自研",
        badgeColor: "pink",
        title: "Nora 的英语学习工具",
        tagline: "我用 AI 做出的专属英语学习工作台",
        description: "包含复习、单词本、测试、词汇漫读、地道读法五大板块，支持单词卡片翻面、朗读跟读、连读弱读标注和进度记忆（网页版自动走浏览器语音，秒开可体验）。",
        actionText: "打开体验",
        type: "link",
        url: "./tools/nora-english/index.html",
      },
    ],
  },

  // 7. 内置「等会儿吃啥」小工具默认菜单（可随意增删）
  eatWhatPresets: {
    "出去吃": [
      "火锅", "烧烤", "烤肉", "地锅鸡", "大盘鸡", "小火锅", "炒菜", "小吃"
    ],
    "早餐": [
      "香蕉牛奶+燕麦",
      "疙瘩汤+牛奶",
      "鸡蛋汤+玉米",
      "豆浆+玉米+鸡蛋",
      "鸡蛋+玉米+牛奶",
      "清汤面",
      "豆浆+烧饼+鸡蛋"
    ],
    "午餐": [
      "辣椒炒肉+西红柿鸡蛋+大米",
      "蘑菇炒肉+葱烧豆腐+大米",
      "西红柿鸡蛋炒面",
      "菌菇肉酱面",
      "辣椒炒杏鲍菇+冬瓜炒肉+大米",
      "金针菇炒肉+尖椒土豆丝+大米",
      "香菇炒肉+清炒油麦菜+大米",
      "烤肉拌饭",
      "排骨+馍馍"
    ],
    "晚餐": [
      "白菜豆腐炖粉条+馍馍",
      "小菜+馍馍+鸡蛋汤",
      "西红柿鸡蛋+馍馍",
      "炒凉皮担担面+鸡蛋汤",
      "凉菜+油条",
      "烤红薯+西红柿豆芽炒豆腐",
      "玉米+鸡蛋+豆浆"
    ]
  },

  // 8. 内置「每日英语灵感卡片」默认句子（可随意增删）
  englishCards: [
    { en: "Done is better than perfect.", zh: "先完成，再完美。", tip: "开始做自媒体或学 AI 时最适合送给自己的一句话。" },
    { en: "I'm figuring it out as I go.", zh: "我一边做，一边摸索。", tip: "日常聊天高频表达，形容边学边干。" },
    { en: "It's never too late to start over.", zh: "什么时候重新开始都不晚。", tip: "鼓励自己重启成长的万能金句。" },
    { en: "Let's take it one step at a time.", zh: "我们一步一步来。", tip: "面对复杂任务或辅导娃写作业时用来稳住心态。" },
    { en: "I built this from scratch with AI.", zh: "我用 AI 从零做出了这个。", tip: "向别人展示你的个人网站时直接用上！" }
  ]
};
