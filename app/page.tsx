'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, Sparkles, Compass, Rocket, Award, Volume2, VolumeX, 
  Flame, RefreshCw, Send, MessageCircle, CheckCircle2, XCircle, 
  ArrowRight, ShieldCheck, Heart, Info, HelpCircle, Trophy, BookOpenCheck,
  ChevronDown, Search, Filter
} from 'lucide-react';

// ==========================================
// 1. SOUND SYNTHESIS ENGINE (Web Audio API)
// ==========================================
const playSound = (type: 'correct' | 'wrong' | 'click' | 'perfect' | 'heart-lost' | 'award') => {
  if (typeof window === 'undefined') return;
  try {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;
    const ctx = new AudioContext();

    if (type === 'click') {
      // Classic wood-block/tap click
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(160, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(80, ctx.currentTime + 0.05);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.05);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.06);
    } else if (type === 'correct') {
      // Level-up orb ding (high pitch double sine)
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, ctx.currentTime); // A5
      osc.frequency.setValueAtTime(1174.66, ctx.currentTime + 0.08); // D6
      gain.gain.setValueAtTime(0.15, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.3);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.35);
    } else if (type === 'wrong') {
      // Low rumble buzzer
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(110, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(55, ctx.currentTime + 0.15);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.18);
      
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(250, ctx.currentTime);
      
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.2);
    } else if (type === 'heart-lost') {
      // Shrilled glass break / hurt sound
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(220, ctx.currentTime);
      osc.frequency.setValueAtTime(120, ctx.currentTime + 0.1);
      gain.gain.setValueAtTime(0.25, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.22);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.24);
    } else if (type === 'perfect' || type === 'award') {
      // Arpeggio achievement fanfare
      const now = ctx.currentTime;
      const playTone = (freq: number, start: number, duration: number) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.12, start);
        gain.gain.exponentialRampToValueAtTime(0.005, start + duration);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + duration + 0.05);
      };
      playTone(523.25, now, 0.15); // C5
      playTone(659.25, now + 0.1, 0.15); // E5
      playTone(783.99, now + 0.2, 0.15); // G5
      playTone(1046.50, now + 0.3, 0.4); // C6
      playTone(1318.51, now + 0.45, 0.5); // E6
    }
  } catch (err) {
    console.warn('Dynamic audio synthesis unsupported or blocked', err);
  }
};

// ==========================================
// 2. KNOWLEDGE DATA STRUCTURES
// ==========================================
interface UnitGuide {
  id: number;
  unitNum: string;
  title: string;
  biomeName: string;
  themeColor: string; // Tailwind class
  accentColor: string; // Hex for custom inline usage
  textColor: string;
  glowColor: string;
  iconName: string;
  summary: string;
  lessons: string[];
  vocabulary: { word: string; meaning: string }[];
  aabbWords: string[];
  // Minecraft metaphor
  craftFormula: {
    inputs: string[];
    output: string;
    description: string;
  };
  highlights: string[];
}

const UNIT_GUIDES: UnitGuide[] = [
  {
    id: 1,
    unitNum: "第一单元",
    title: "春景怡人 · 勃勃生机",
    biomeName: "春意平原 (Spring Plains)",
    themeColor: "bg-[#e2f1db] border-[#5c8e32] text-[#2c4e12]",
    accentColor: "#5c8e32",
    textColor: "text-[#3a5d1f]",
    glowColor: "shadow-[0_0_15px_rgba(92,142,50,0.2)]",
    iconName: "Trees",
    summary: "找寻春天的脚步，感悟生命的律动与大自然的美好恩赐。",
    lessons: ["《古诗二首》（村居、咏柳）", "《找春天》", "《开满鲜花的小路》", "《邓小平爷爷植树》"],
    vocabulary: [
      { word: "遮遮掩掩", meaning: "春天像个害羞的小姑娘，在跟我们玩捉迷藏" },
      { word: "吐出嫩芽", meaning: "形容早春树木抽出新鲜、嫩绿的新芽" },
      { word: "脱掉棉袄", meaning: "脱去厚重冬衣，换上春装奔向田野" },
      { word: "纸鸢", meaning: "古诗中对“风筝”的别称，乘着东风飞向高空" }
    ],
    aabbWords: ["遮遮掩掩", "躲躲闪闪", "叮叮咚咚", "高高兴兴"],
    craftFormula: {
      inputs: ["温暖东风", "长长柳条", "儿童欢笑"],
      output: "放纸鸢 (风筝)",
      description: "春风吹拂下，孩子们在草地上欢快奔跑，组成了春日里最生动的景色。"
    },
    highlights: ["春天的眉毛指的是小草", "柳叶如同碧玉妆点成的丝带", "植树是播种绿色的希望"]
  },
  {
    id: 2,
    unitNum: "第二单元",
    title: "关爱他人 · 乐于分享",
    biomeName: "温暖村庄 (Village of Care)",
    themeColor: "bg-[#fdf4e7] border-[#b87d4b] text-[#5c3e21]",
    accentColor: "#b87d4b",
    textColor: "text-[#7a4f2b]",
    glowColor: "shadow-[0_0_15px_rgba(184,125,75,0.2)]",
    iconName: "Heart",
    summary: "传承雷锋精神，理解一粒米、一餐糕背后千百人的辛劳劳动与温暖分享。",
    lessons: ["《雷锋叔叔，你在哪里》", "《千人糕》", "《一匹出色的马》"],
    vocabulary: [
      { word: "千人糕", meaning: "一块看似普通的糕点，其实凝聚了无数劳动者的心血" },
      { word: "泥泞的路", meaning: "雷锋叔叔踩着泥泞，背着年迈大娘和迷路孩子走过的路" },
      { word: "出色的马", meaning: "一根看似普通的柳条，跨上它便能带给妹妹无穷的快乐" }
    ],
    aabbWords: ["蹦蹦跳跳", "勤勤恳恳", "欢欢喜喜", "平平整整"],
    craftFormula: {
      inputs: ["大米稻作", "甘蔗熬糖", "无数人的辛劳"],
      output: "香甜千人糕",
      description: "一餐一饭皆来之不易，汇聚了农民、糖工、商贩无数劳动者的汗水。"
    },
    highlights: ["顺着泥泞去寻找雷锋叔叔足迹", "甘蔗汁与甜菜汁混合熬制成糕", "柳条化作马儿激发内心坚强"]
  },
  {
    id: 3,
    unitNum: "第三单元",
    title: "传统节日 · 文化探源",
    biomeName: "华夏群山 (Heritage Mountains)",
    themeColor: "bg-[#fbebeb] border-[#c23b22] text-[#5e1205]",
    accentColor: "#c23b22",
    textColor: "text-[#8a2211]",
    glowColor: "shadow-[0_0_15px_rgba(194,59,34,0.2)]",
    iconName: "BookOpenCheck",
    summary: "探寻古老汉字中金钱、食物的字源奥秘，熟记中国八大传统节日的文化内涵。",
    lessons: ["《神州谣》", "《传统节日》", "《贝的故事》", "《中国美食》"],
    vocabulary: [
      { word: "贝字旁", meaning: "“贝”在古代做货币，因此“货、赚、赔、贫、账”等多与钱财相关" },
      { word: "火与四点底", meaning: "“火”旁与“灬”底（煎、炸、蒸、煮、烤）均与加热烹饪相关" },
      { word: "香喷喷", meaning: "形容中秋佳节阖家团圆，吃着月饼分外温馨的味道" }
    ],
    aabbWords: ["红红火火", "家家户户", "团团圆圆", "多多少少"],
    craftFormula: {
      inputs: ["远古贝壳", "商业交易", "汉字演变"],
      output: "贝字旁 (代表财富)",
      description: "贝壳美丽珍贵且携带方便，古人用来当做钱币，因此衍生出了极多与财富相关的汉字。"
    },
    highlights: ["传统节日顺序首尾相接：春节至重阳", "神州大地山川美，黄河奔耸长江涌", "烤、爆、炒是火字旁，煎、蒸、煮是四点底"]
  },
  {
    id: 4,
    unitNum: "第四单元",
    title: "童话世界 · 奇妙想象",
    biomeName: "奇幻丛林 (Fairy Jungle)",
    themeColor: "bg-[#f1ebff] border-[#8e52f5] text-[#3e1b7c]",
    accentColor: "#8e52f5",
    textColor: "text-[#5b2fb8]",
    glowColor: "shadow-[0_0_15px_rgba(142,82,245,0.2)]",
    iconName: "Sparkles",
    summary: "乘着彩色的画笔，飞入枫树上喜鹊的温馨巢穴，在沙滩堆砌击败魔王的城堡。",
    lessons: ["《彩色铅笔》", "《枫树上的喜鹊》", "《沙滩上的童话》", "《我是一只小虫子》"],
    vocabulary: [
      { word: "彩色梦境", meaning: "大森林里，雪松拉手、水果穿彩衣，都是画笔编织的梦" },
      { word: "拼音字母", meaning: "喜鹊阿姨教喜鹊弟弟学的字母“o、p、q”，像鸟儿啁啾" },
      { word: "露珠洗脸", meaning: "小虫子早上在草叶上伸懒腰，用亮晶晶的露珠洗脸" }
    ],
    aabbWords: ["叽叽喳喳", "蹦蹦跳跳", "痛痛快快", "急急忙忙"],
    craftFormula: {
      inputs: ["彩色画笔", "白色纸张", "无限的童心"],
      output: "葱郁森林与彩色梦境",
      description: "小毛笔和彩色铅笔在大自然中尽情勾勒，创造出一个属于小孩子的最美丽的童话世界。"
    },
    highlights: ["沙滩上的城堡成了攻打魔王的堡垒", "喜鹊阿姨教给弟弟的是大自然的拼音", "免费搭乘狗的特快列车是虫子的趣事"]
  },
  {
    id: 5,
    unitNum: "第五单元",
    title: "道理智慧 · 观察思考",
    biomeName: "智慧荒漠 (Wisdom Desert)",
    themeColor: "bg-[#faf8e5] border-[#c4a414] text-[#4d3f02]",
    accentColor: "#c4a414",
    textColor: "text-[#806905]",
    glowColor: "shadow-[0_0_15px_rgba(196,164,20,0.2)]",
    iconName: "Compass",
    summary: "羊丢了再补圈、禾苗急着拔高的警示，以及实事求是观察杨桃的真理启迪。",
    lessons: ["《亡羊补牢》", "《揠苗助长》", "《画杨桃》", "《小马过河》"],
    vocabulary: [
      { word: "亡羊补牢", meaning: "“亡”是丢失，“牢”是羊圈。丢失了羊赶快修补羊圈，并不算晚" },
      { word: "揠苗助长", meaning: "“揠”是拔起。急于求成强行拔高禾苗，反而让它彻底干枯" },
      { word: "和颜悦色", meaning: "形容老师态度温和，教导我们实事求是地看杨桃" }
    ],
    aabbWords: ["结结实实", "摇摇摆摆", "和和气气", "吞吞吐吐"],
    craftFormula: {
      inputs: ["丢失的一只羊", "破损的栅栏", "知错就改的决心"],
      output: "亡羊补牢 (不再丢羊)",
      description: "发现错误和漏洞后及时补救，就能阻断更大的损失，明白这个道理终身受益。"
    },
    highlights: ["画杨桃看角度，它可能真的像个五角星", "小马过河：水既不像松鼠说的那么深，也不像老牛说的那么浅", "急于求成，禾苗全枯"]
  },
  {
    id: 6,
    unitNum: "第六单元",
    title: "大自然秘密 · 科学奥秘",
    biomeName: "雷雨深渊 (Secrets Deep)",
    themeColor: "bg-[#e3effa] border-[#2575c0] text-[#0d3c69]",
    accentColor: "#2575c0",
    textColor: "text-[#18538c]",
    glowColor: "shadow-[0_0_15px_rgba(37,117,192,0.2)]",
    iconName: "Rocket",
    summary: "倾听雷雨前沉闷的自然交响，在野外借助树影、积雪、北极星寻找回家的路。",
    lessons: ["《古诗二首》（晓出净慈寺送林子方、绝句）", "《雷雨》", "《要是你在野外迷了路》", "《太空生活趣事多》"],
    vocabulary: [
      { word: "黑沉沉", meaning: "乌云密布压在头顶，蝉声顿消，风雨欲来的雷雨前兆" },
      { word: "指南针", meaning: "大自然中天然的辨向工具，如太阳、北极星、茂密树叶" },
      { word: "太空中失重", meaning: "重力消失，导致喝水需要吸管、睡觉必须绑上安全带" }
    ],
    aabbWords: ["密密麻麻", "整整齐齐", "干干净净", "模模糊糊"],
    craftFormula: {
      inputs: ["白日太阳", "黑夜北极星", "大树稠稀枝叶"],
      output: "野外不迷路导航",
      description: "大自然用它的奥秘写成了指南针：白天看太阳投影，夜晚找北极星，树影茂密为南，稀疏为北。"
    },
    highlights: ["北极星高挂北方永不移动", "沟渠积雪化得快的是北面，化得慢的是南面", "太空走路穿鞋底带吸盘的鞋子"]
  },
  {
    id: 7,
    unitNum: "第七单元",
    title: "坚守初衷 · 勇于改变",
    biomeName: "彩蝶沼泽 (Metamorphosis Swamp)",
    themeColor: "bg-[#e8f6e8] border-[#38a169] text-[#1c4d32]",
    accentColor: "#38a169",
    textColor: "text-[#276f47]",
    glowColor: "shadow-[0_0_15px_rgba(56,161,105,0.2)]",
    iconName: "Award",
    summary: "了解蜘蛛开店啼笑皆非的波折，感悟小毛虫在茧屋中不懈吐丝，终羽化成蝶的执着。",
    lessons: ["《大象的耳朵》", "《蜘蛛开店》", "《青蛙卖泥塘》", "《小毛虫》"],
    vocabulary: [
      { word: "编织茧屋", meaning: "小毛虫尽心竭力地织网、筑屋，不悲观、也不急躁" },
      { word: "大象耳朵", meaning: "耷拉着的大耳朵能帮它扇风驱赶飞虫，并非畸形" },
      { word: "羽化成蝶", meaning: "熬过漫长的茧中静候，终变成拥有斑斓花纹、轻盈飞舞的蝴蝶" }
    ],
    aabbWords: ["尽心竭力", "辛辛苦苦", "进进出出", "安安静静"],
    craftFormula: {
      inputs: ["不悲观的决心", "吐丝编织茧屋", "耐心的静静等待"],
      output: "轻盈斑斓的蝴蝶",
      description: "万事万物都有自己的规律，做好当下的本分，坚守信念，总会迎来破茧成蝶的绚烂蜕变。"
    },
    highlights: ["大象的耳朵耷拉着有它天然的用处", "蜘蛛一改再改：卖口罩 -> 围巾 -> 袜子", "青蛙把泥塘改建得太美，最后不舍得卖了"]
  },
  {
    id: 8,
    unitNum: "第八单元",
    title: "祖先探索 · 远古神话",
    biomeName: "远古末地 (Ancient Endlands)",
    themeColor: "bg-[#f2e5fa] border-[#9f3aeb] text-[#3d0b63]",
    accentColor: "#9f3aeb",
    textColor: "text-[#621ca3]",
    glowColor: "shadow-[0_0_15px_rgba(159,58,235,0.2)]",
    iconName: "Trophy",
    summary: "在原始祖先的绿色摇篮中采摘欢乐，诵读后羿弯弓射日、恢复大地绿水青山的传奇。",
    lessons: ["《祖先的摇篮》", "《当世界年纪还小的时候》", "《羿射九日》"],
    vocabulary: [
      { word: "祖先的摇篮", meaning: "指的是广阔葱郁的原始森林，祖先在那里快乐捕猎与生活" },
      { word: "羿射九日", meaning: "后羿翻过九十九座大山，拉弓射掉九个恶劣烈日，造福百姓" },
      { word: "秩序井然", meaning: "当十个太阳轮流升落，万物各守规律，大地一片安乐祥和" }
    ],
    aabbWords: ["清清爽爽", "断断续续", "摇摇晃晃", "生生不息"],
    craftFormula: {
      inputs: ["后羿神弓", "翻过九十九座山", "九个肆虐红日"],
      output: "绿水青山生生不息",
      description: "后羿神勇无双，为了百姓福祉，射落肆虐大地的九个烈日，使得山川复苏，河水重新奔流。"
    },
    highlights: ["在原始森林里掏鹊蛋、逮绿蝈蝈、捉红蜻蜓", "羿最后留下了唯一的太阳为大地提供光热", "世界年纪还小的时候，每样东西都必须学习怎么生活"]
  }
];

// ==========================================
// 3. QUIZ DATA STRUCTURES
// ==========================================
interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

interface QuizMode {
  id: string;
  name: string;
  subtitle: string;
  color: string; // Tailwind class
  accentHex: string;
  iconName: string;
  badgeName: string;
  badgeEmoji: string;
  description: string;
  unitsCovered: string;
  questions: QuizQuestion[];
}

const QUIZ_MODES: QuizMode[] = [
  {
    id: "easy",
    name: "简单模式 - 主世界 (Overworld)",
    subtitle: "草地新芽 · 温暖村庄",
    color: "bg-[#4a7227] hover:bg-[#5c8e32] border-[#2c4e12] text-white",
    accentHex: "#4a7227",
    iconName: "Trees",
    badgeName: "绿宝石学者",
    badgeEmoji: "💚",
    description: "考核第一、二单元基础。包含叠词成语、拟人春天、古诗词以及《千人糕》的辛勤劳动知识。",
    unitsCovered: "第一、二单元",
    questions: [
      {
        id: 1,
        question: "《找春天》中，‘小草从地下探出头来’在课文中被比作春天的什么？",
        options: ["春天的眉毛", "春天的琴声", "春天的眼睛", "春天的音符"],
        correctIndex: 0,
        explanation: "课文原文：‘小草从地下探出头来，那是春天的眉毛吧？’，非常形象地写出了初春小草刚露头的感觉。"
      },
      {
        id: 2,
        question: "下面哪组词语是课文里出现的“AABB”重叠词，用来描写春天的害羞与神秘？",
        options: ["高高兴兴 快快乐乐", "遮遮掩掩 躲躲闪闪", "大大小小 多少多少", "蹦蹦跳跳 跑跑闹闹"],
        correctIndex: 1,
        explanation: "课文写道：‘春天像个害羞的小姑娘，遮遮掩掩，躲躲闪闪。’"
      },
      {
        id: 3,
        question: "《古诗二首·村居》写到了放学后放风筝：“儿童散学归来早，忙趁东风放______。”",
        options: ["风筝", "纸鸢", "纸鹤", "鸣蝉"],
        correctIndex: 1,
        explanation: "诗句为：‘儿童散学归来早，忙趁东风放纸鸢。’ 这里的‘纸鸢’指的就是现在的风筝。"
      },
      {
        id: 4,
        question: "《千人糕》中的“千人糕”真正的含义是：",
        options: [
          "必须要一千个人才能吃得完的巨大美味糕点",
          "凝聚了无数劳动者、经过很多工序才做成的普通糕点",
          "需要花费一千个金币去买的极其昂贵的皇家点心",
          "一种可以活到一千岁的神奇仙丹妙药"
        ],
        correctIndex: 1,
        explanation: "‘千人糕’是爸爸借此教育孩子：一块糕看似简单，实则需要农民种稻、糖工熬糖、包装运输等多行业劳动者的辛劳汗水。"
      },
      {
        id: 5,
        question: "《一匹出色的马》中，妹妹最后高高兴兴地跨回家的“出色的马”其实是：",
        options: ["爸爸从马场买回来的汗血宝马", "爸爸递给她的一根长长的柳条", "哥哥用泥土捏成的小泥马玩具", "妈妈用废纸箱和毛线做的手工马"],
        correctIndex: 1,
        explanation: "爸爸随手折了一根长长的柳条，说它是‘一匹出色的马’，妹妹被激发了坚强，自己高兴地跨上柳条跑回家了。"
      }
    ]
  },
  {
    id: "normal",
    name: "一般模式 - 下界 (Nether)",
    subtitle: "传统文化 · 奇妙想象",
    color: "bg-[#7a1a2b] hover:bg-[#942034] border-[#4c101a] text-white",
    accentHex: "#7a1a2b",
    iconName: "Flame",
    badgeName: "红石智者",
    badgeEmoji: "❤️",
    description: "考核第三、四单元知识。涵盖传统节日顺序、汉字偏旁（贝部、火部）奥秘、童话细节等。",
    unitsCovered: "第三、四单元",
    questions: [
      {
        id: 1,
        question: "汉字字源探秘：请问“贝”字旁的字（如：赚、赔、购、货、贫等），在古代大多和什么有关？",
        options: ["美丽的海洋贝壳和生物", "贝类美味佳肴和食物", "钱财、交易、买卖与财富", "骨骼和人体组织器官"],
        correctIndex: 2,
        explanation: "古人曾将美丽的贝壳当作货币进行买卖交易，因此带有‘贝’字旁的汉字，大多与钱财和财富息息相关。"
      },
      {
        id: 2,
        question: "下列传统节日，按照中国一整年里的时间顺序排列正确的一组是：",
        options: [
          "春节 ➔ 元宵节 ➔ 端午节 ➔ 中秋节 ➔ 重阳节",
          "端午节 ➔ 清明节 ➔ 中秋节 ➔ 七夕节 ➔ 春节",
          "春节 ➔ 清明节 ➔ 中秋节 ➔ 端午节 ➔ 元宵节",
          "元宵节 ➔ 春节 ➔ 端午节 ➔ 七夕节 ➔ 中秋节"
        ],
        correctIndex: 0,
        explanation: "中国传统节日顺序为：正月初一春节、正月十五元宵、四月清明、五月初五端午、七月初七七夕、八月十五中秋、九月初九重阳。"
      },
      {
        id: 3,
        question: "《中国美食》中的字词很有意思，‘煎、蒸、煮’等字的偏旁是‘灬’（四点底）。请问它代表：",
        options: ["代表很多温热的水流", "代表由火加热或用火烹饪", "代表四条欢快的游鱼", "代表土地里的四粒草籽"],
        correctIndex: 1,
        explanation: "‘灬’在古字里是‘火’演变而来的，因此带四点底的字（煎、蒸、煮、熟、热）通常都和火、烹调有密切关联。"
      },
      {
        id: 4,
        question: "《彩色铅笔》中，“我的彩色梦境”里，作者把大森林里各种水果的样子，描绘为什么奇妙景象？",
        options: ["它们在草地上手拉着手，大声歌唱", "它们忙着穿上彩色的衣裳，挂在枝头笑", "它们在清晨的水坑里坐滑滑梯", "它们在夜空中变成了一颗颗流星"],
        correctIndex: 1,
        explanation: "课文写道：‘在葱郁的森林里，雪松们拉着手……水果们忙着穿彩衣，挂在枝头笑。’"
      },
      {
        id: 5,
        question: "在《我是一只小虫子》中，当一只小虫子觉得“真不错”，最主要因为它可以：",
        options: [
          "在原始大树上打败强大的地狱火龙",
          "在草叶上痛快伸懒腰，用晶莹剔透的露珠洗脸",
          "把森林里巨大的野猪当成坐骑四处奔跑",
          "变成美丽的蝴蝶去抢占其他花朵"
        ],
        correctIndex: 1,
        explanation: "原文：‘早上醒来，我在草叶上伸懒腰，用一颗晶莹的露珠把脸洗得干净极了。’ 展现了大自然中昆虫生动有趣的生活。"
      }
    ]
  },
  {
    id: "hard",
    name: "难度模式 - 末地 (The End)",
    subtitle: "寓言智慧 · 大自然秘密",
    color: "bg-[#2c1c50] hover:bg-[#3d276e] border-[#180e2d] text-white",
    accentHex: "#2c1c50",
    iconName: "Compass",
    badgeName: "黑曜石大师",
    badgeEmoji: "💜",
    description: "考核第五、六单元。包含野外迷路辨识方向法、太空失重生活常识以及经典寓言道理。",
    unitsCovered: "第五、六单元",
    questions: [
      {
        id: 1,
        question: "在《要是你在野外迷了路》中，有许多天然指南针。关于如何通过大树和积雪辨别方向，以下哪项是【错误】的？",
        options: [
          "太阳中午指的方向是南，影子指着北",
          "黑夜里北极星永远高高挂在正北方",
          "大树枝叶稠密的一面是北，稀疏的一面是南",
          "沟渠里的积雪，融化得快的是北面，化得慢的是南面"
        ],
        correctIndex: 2,
        explanation: "大树具有向阳性，因此枝叶稠密的一面是【南】，稀疏的一面才是【北】。选项C的表述反了，是错误的。"
      },
      {
        id: 2,
        question: "寓言《画杨桃》中，作者把杨桃画成一个五角星而被同学们嘲笑，老师却严厉教育我们：",
        options: [
          "不要笑话别人，应该回家自己学着画五角星",
          "应该实事求是，学会站在别人的角度去看待事物",
          "只要上课画画认真，画成什么样子都无所谓",
          "画画就应该像照相机一样，不能有一丝一毫的艺术想象力"
        ],
        correctIndex: 1,
        explanation: "老师通过实物展示，让嘲笑的同学也坐到作者的位置，发现确实是个五角星，启发大家：‘看事情要实事求是，看问题要学会换位思考。’"
      },
      {
        id: 3,
        question: "《亡羊补牢》中的“亡”和“牢”分别指的是什么意思？",
        options: [
          "“亡”指死亡，“牢”指监狱",
          "“亡”指丢失，“牢”指羊圈",
          "“亡”指逃跑，“牢”指铁笼",
          "“亡”指忘记，“牢”指牢固"
        ],
        correctIndex: 1,
        explanation: "‘亡’在古汉语中是丢失的意思，‘牢’在这里是指关牲口的圈。比喻出了问题及时修补还不算晚。"
      },
      {
        id: 4,
        question: "在《太空生活趣事多》中，宇航员在飞船中由于失重状态，必须如何才能睡个安稳觉？",
        options: [
          "在失重状态下，飘浮在驾驶舱的空中闭眼入睡",
          "必须把自己绑在睡袋里，并将其固定在舱壁上",
          "必须穿着几百斤重的铅块太空服躺在铁板上",
          "必须使用特制的吸水气垫床塞满头部来防抖"
        ],
        correctIndex: 1,
        explanation: "在太空船中一切都是飘着的，如果不绑好，睡着后人会任意漂浮翻滚，甚至一头撞上仪器发生危险。"
      },
      {
        id: 5,
        question: "《雷雨》一课在描写狂风暴雨来临前，写到了许多大自然的细节，以下哪一个是【雨前】的景象？",
        options: [
          "一条斑斓的彩虹挂在蔚蓝的天空上",
          "满天的乌云黑沉沉下压，树上一动不动，蝉一声也不叫",
          "青蛙在涨满水的池塘中欢快地叫个不停",
          "蜘蛛大摇大摆坐回蛛网中心"
        ],
        correctIndex: 1,
        explanation: "课文原文：‘满天的乌云，黑沉沉地压下来。树上的叶子一动不动，蝉一声也不叫。’ 这是极其精准的雷雨欲来风声肃静的环境描写。"
      }
    ]
  },
  {
    id: "ultimate",
    name: "究极模式 - 凋灵深渊 (Wither Abyss)",
    subtitle: "坚持改变 · 远古神话",
    color: "bg-[#090b11] hover:bg-[#111622] border-black text-amber-400 border-2 border-amber-500/40 shadow-[0_0_15px_rgba(245,158,11,0.15)]",
    accentHex: "#d97706",
    iconName: "Trophy",
    badgeName: "末影至尊之龙",
    badgeEmoji: "🐲",
    description: "考核第七、八单元。包含了高难度的动词搭配、动物开店故事顺序、古神话细节、小毛虫成长寓意等。",
    unitsCovered: "第七、八单元",
    questions: [
      {
        id: 1,
        question: "《蜘蛛开店》这篇有趣的寓言中，蜘蛛由于觉得寂寞无聊决定开店。它三次改变主意，售卖的【物品➔对应的顾客】顺序是：",
        options: [
          "卖口罩（河马） ➔ 卖围巾（长颈鹿） ➔ 卖袜子（蜈蚣）",
          "卖袜子（长颈鹿） ➔ 卖口罩（河马） ➔ 卖围巾（蜈蚣）",
          "卖口罩（蜈蚣） ➔ 卖袜子（河马） ➔ 卖围巾（长颈鹿）",
          "卖围巾（蜈蚣） ➔ 卖围巾（长颈鹿） ➔ 卖口罩（河马）"
        ],
        correctIndex: 0,
        explanation: "蜘蛛卖口罩遇上了嘴极大的河马（织了一整天）；卖围巾遇上了脖子极长的长颈鹿（织了足足一星期）；最后卖袜子，来了有42只脚的蜈蚣，吓得蜘蛛当场溜回网上去了。"
      },
      {
        id: 2,
        question: "《祖先的摇篮》里写下了许多我们祖先在大自然原始森林里劳动的动词，下列【动词 + 名词】搭配正确无误的是：",
        options: [
          "洗鹊蛋、挖绿蝈蝈、砍红蜻蜓",
          "掏鹊蛋、逮绿蝈蝈、捉红蜻蜓",
          "拾鹊蛋、钓绿蝈蝈、钓红蜻蜓",
          "抱鹊蛋、喂绿蝈蝈、拍红蜻蜓"
        ],
        correctIndex: 1,
        explanation: "课文原文：‘我想，我们的祖先，可曾在这些大树下……掏鹊蛋、逮绿蝈蝈、捉红蜻蜓？’ 动词使用极其生动传神。"
      },
      {
        id: 3,
        question: "著名远古神话《羿射九日》中，羿为什么要千辛万苦地去把多余的太阳射下来？",
        options: [
          "太阳神们在天空中打架，导致白天过长，晚上消失",
          "十个太阳贪玩一齐升上天空，烤焦了土地，庄稼枯死，人类面临灭顶之灾",
          "太阳把天上的月亮和繁星都吞噬了，引起了羿的震怒",
          "羿和太阳神进行箭法比赛，赢了就能成为至高无上的天帝"
        ],
        correctIndex: 1,
        explanation: "原本十个太阳轮流执勤，但有一日它们决定一块出来，致使江河干涸、山林冒火。羿神勇射落九个，救人类于水火之中。"
      },
      {
        id: 4,
        question: "在《青蛙卖泥塘》中，青蛙为了将泥塘卖出去听了许多动物意见：种草、灌水、栽树、种花、修路、盖房。泥塘修好后，结果：",
        options: [
          "泥塘被精明的狐狸以极低的价格买走了",
          "泥塘引来了洪水，把青蛙的小屋冲垮了",
          "青蛙发现泥塘修得太美太舒适，不舍得卖了，决定自己留着住",
          "由于周围种满刺痛的毒草，没有一个小动物愿意过来"
        ],
        correctIndex: 2,
        explanation: "青蛙通过辛勤劳动将烂泥塘改造成了依山傍水、鸟语花香的天堂，最后一数泥塘的优点，才惊觉这么好的地方不卖了，决定永远住下去。"
      },
      {
        id: 5,
        question: "《小毛虫》一课在小毛虫变成美丽斑斓的蝴蝶之前，它在狭窄的茧屋里静静思索，它明白了一个深刻的生命启示：",
        options: [
          "只有飞得最高的昆虫才能获得清晨第一滴最甘甜的朝露",
          "每个人都有自己该做的事情，在遭遇阻碍和不公时，要耐心做好分内事，等待和坚守",
          "应该多向小蜜蜂、蜘蛛学习各家本领，而不是孤芳自赏",
          "世界本就是残酷和快速的，必须要走在别人前面，越早结茧越安全"
        ],
        correctIndex: 1,
        explanation: "‘万事万物都有自己的规律。小毛虫并不悲观失望，也不羡慕任何人。它尽心竭力做好自己的工作——编织茧屋……’。这句教育我们要脚踏实地，耐心等待人生的蜕变。"
      }
    ]
  }
];

// Preset questions for AI Villager Teacher
const AI_PRESET_QUESTIONS = [
  "为什么“贝”字旁的字（赚、赔、贫、账）大多和钱财、财富有关系？",
  "《要是你在野外迷了路》里说，沟渠里的积雪融化得快的是北还是南？为什么？",
  "在太空失重的生活中，宇航员吃饭、喝水和睡觉有哪些有趣的事？",
  "在《画杨桃》和《小马过河》中，我们能学到什么实事求是的道理？"
];

export default function Home() {
  // Navigation / Tabs
  const [activeTab, setActiveTab] = useState<'poster' | 'challenge' | 'ai'>('poster');
  
  // Illustrated Poster State
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUnit, setSelectedUnit] = useState<UnitGuide | null>(null);

  // Quiz States
  const [activeQuizMode, setActiveQuizMode] = useState<QuizMode | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizHearts, setQuizHearts] = useState(3);
  const [selectedAnswerIndex, setSelectedAnswerIndex] = useState<number | null>(null);
  const [hasSubmittedAnswer, setHasSubmittedAnswer] = useState(false);
  const [quizStatus, setQuizStatus] = useState<'playing' | 'completed' | 'failed'>('playing');
  
  // Lazy State Initializer to avoid synchronous setState inside useEffect
  const [unlockedBadges, setUnlockedBadges] = useState<{ [key: string]: boolean }>(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('mc_chinese_badges');
      if (stored) {
        try {
          return JSON.parse(stored);
        } catch (e) {
          console.warn(e);
        }
      }
    }
    return {};
  });

  // AI Chat States
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiMessages, setAiMessages] = useState<{ sender: 'user' | 'ai'; text: string }[]>([
    { 
      sender: 'ai', 
      text: "👋 **你好，冒险者！** 我是居住在红石实验室的 **「语文导学村民」**！\n\n我对人教版小学二年级下册语文书里的所有知识（如春季词语、汉字字源、大自然指南针、太空失重生活等）无一不精。你可以随时在下方输入你想询问的内容，或者直接点击下方的「预设提问方块」，让我们开启知识的魔法熔炼吧！" 
    }
  ]);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Fireworks Particle system State & Canvas Ref
  const [showFireworks, setShowFireworks] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Audio status
  const [isSoundMuted, setIsSoundMuted] = useState(false);

  // Use a Ref for sound muting status to avoid breaking dependency chains in effects
  const isSoundMutedRef = useRef(isSoundMuted);
  useEffect(() => {
    isSoundMutedRef.current = isSoundMuted;
  }, [isSoundMuted]);

  // Auto Scroll Chat
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [aiMessages, isAiLoading]);

  // Save unlocked badges helper
  const unlockBadge = (badgeId: string) => {
    const updated = { ...unlockedBadges, [badgeId]: true };
    setUnlockedBadges(updated);
    if (typeof window !== 'undefined') {
      localStorage.setItem('mc_chinese_badges', JSON.stringify(updated));
    }
  };

  // Reset Badges Helper
  const clearAllBadges = () => {
    if (confirm("确定要重新开始，清空所有获得的我的世界语文成就徽章吗？")) {
      setUnlockedBadges({});
      if (typeof window !== 'undefined') {
        localStorage.removeItem('mc_chinese_badges');
      }
      if (!isSoundMutedRef.current) playSound('click');
    }
  };

  // Stable Sound Wrapper using useCallback and Ref
  const handlePlaySound = React.useCallback((type: 'correct' | 'wrong' | 'click' | 'perfect' | 'heart-lost' | 'award') => {
    if (!isSoundMutedRef.current) {
      playSound(type);
    }
  }, []);


  // ==========================================
  // 4. FIREWORKS ENGINE (Minecraft Square Pixel Particles)
  // ==========================================
  useEffect(() => {
    if (!showFireworks) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    interface PixelParticle {
      x: number;
      y: number;
      vx: number;
      vy: number;
      color: string;
      size: number;
      alpha: number;
      decay: number;
    }

    interface FireworkLauncher {
      x: number;
      targetY: number;
      y: number;
      vy: number;
      color: string;
      exploded: boolean;
    }

    let particles: PixelParticle[] = [];
    let launchers: FireworkLauncher[] = [];
    const colors = [
      '#4dedf5', // Diamond Blue
      '#5c8e32', // Grass Green
      '#c23b22', // Redstone Red
      '#f59e0b', // Gold / Yellow
      '#9f3aeb', // Ender Purple
      '#ffffff', // Iron White
      '#ff7700'  // Lava Orange
    ];

    // Spawn launchers
    const launchCount = 6 + Math.floor(Math.random() * 4);
    for (let i = 0; i < launchCount; i++) {
      launchers.push({
        x: (canvas.width * 0.1) + Math.random() * (canvas.width * 0.8),
        y: canvas.height + Math.random() * 200,
        targetY: (canvas.height * 0.1) + Math.random() * (canvas.height * 0.4),
        vy: -12 - Math.random() * 8,
        color: colors[Math.floor(Math.random() * colors.length)],
        exploded: false
      });
    }

    const explode = (x: number, y: number, color: string) => {
      // Create cubic explosion of blocky particles
      const particleCount = 60 + Math.floor(Math.random() * 40);
      for (let i = 0; i < particleCount; i++) {
        // Pixelate speed angles
        const angle = Math.random() * Math.PI * 2;
        const speed = 1.5 + Math.random() * 6.5;
        particles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color,
          size: 4 + Math.floor(Math.random() * 7), // 4 to 10 pixels square
          alpha: 1.0,
          decay: 0.012 + Math.random() * 0.015
        });
      }
    };

    let animationFrameId: number;
    let framesActive = 0;

    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      framesActive++;

      // Draw launchers
      launchers.forEach((launcher) => {
        if (!launcher.exploded) {
          launcher.y += launcher.vy;
          launcher.vy += 0.15; // light gravity on shell

          // Draw square shell
          ctx.fillStyle = launcher.color;
          ctx.fillRect(launcher.x - 3, launcher.y - 3, 6, 6);

          if (launcher.vy >= 0 || launcher.y <= launcher.targetY) {
            launcher.exploded = true;
            explode(launcher.x, launcher.y, launcher.color);
            handlePlaySound('correct'); // Burst sound effect
          }
        }
      });

      // Update and draw particles
      particles.forEach((p, index) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.08; // gravity
        p.vx *= 0.98; // air drag
        p.vy *= 0.98;
        p.alpha -= p.decay;

        if (p.alpha <= 0) {
          particles.splice(index, 1);
          return;
        }

        ctx.save();
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        // Drawing a crisp block/square representing Minecraft particle style
        ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
        ctx.restore();
      });

      // Continue if there are active objects and within time limits
      const activeLaunchers = launchers.some(l => !l.exploded);
      if ((activeLaunchers || particles.length > 0) && framesActive < 280) {
        animationFrameId = requestAnimationFrame(loop);
      } else {
        setShowFireworks(false);
      }
    };

    loop();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [showFireworks, handlePlaySound]);

  // ==========================================
  // 5. QUIZ LOGIC HANDLERS
  // ==========================================
  const startQuiz = (mode: QuizMode) => {
    handlePlaySound('click');
    setActiveQuizMode(mode);
    setCurrentQuestionIndex(0);
    setQuizScore(0);
    setQuizHearts(3);
    setSelectedAnswerIndex(null);
    setHasSubmittedAnswer(false);
    setQuizStatus('playing');
  };

  const handleSelectAnswer = (optionIndex: number) => {
    if (hasSubmittedAnswer) return;
    handlePlaySound('click');
    setSelectedAnswerIndex(optionIndex);
  };

  const handleConfirmAnswer = () => {
    if (selectedAnswerIndex === null || hasSubmittedAnswer) return;
    
    setHasSubmittedAnswer(true);
    const question = activeQuizMode!.questions[currentQuestionIndex];
    
    if (selectedAnswerIndex === question.correctIndex) {
      handlePlaySound('correct');
      setQuizScore(prev => prev + 1);
    } else {
      handlePlaySound('heart-lost');
      setQuizHearts(prev => {
        const next = prev - 1;
        if (next <= 0) {
          setQuizStatus('failed');
        }
        return next;
      });
    }
  };

  const handleNextQuestion = () => {
    handlePlaySound('click');
    const isLast = currentQuestionIndex === activeQuizMode!.questions.length - 1;
    
    if (isLast) {
      // Finalize Quiz
      if (quizHearts > 0) {
        setQuizStatus('completed');
        // Check for perfection (5 out of 5)
        const totalQuestions = activeQuizMode!.questions.length;
        const currentTotalCorrect = quizScore + (selectedAnswerIndex === activeQuizMode!.questions[currentQuestionIndex].correctIndex ? 1 : 0);
        
        if (currentTotalCorrect === totalQuestions) {
          // Play perfect arpeggio
          setTimeout(() => {
            handlePlaySound('perfect');
            setShowFireworks(true);
          }, 400);
          // Unlock Badge
          unlockBadge(activeQuizMode!.id);
        } else {
          // Normal success ding
          setTimeout(() => {
            handlePlaySound('award');
          }, 400);
        }
      } else {
        setQuizStatus('failed');
      }
    } else {
      setCurrentQuestionIndex(prev => prev + 1);
      setSelectedAnswerIndex(null);
      setHasSubmittedAnswer(false);
    }
  };

  const exitQuiz = () => {
    handlePlaySound('click');
    setActiveQuizMode(null);
  };

  // ==========================================
  // 6. AI AGNES ASSISTANT CALLS
  // ==========================================
  const handleSendAiMessage = async (text: string) => {
    if (!text.trim() || isAiLoading) return;
    
    handlePlaySound('click');
    const newMsg = { sender: 'user' as const, text };
    setAiMessages(prev => [...prev, newMsg]);
    setAiPrompt('');
    setIsAiLoading(true);

    try {
      const response = await fetch('/app/api/agnes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: text })
      });

      const data = await response.json();
      setAiMessages(prev => [...prev, { sender: 'ai', text: data.text }]);
    } catch (error) {
      console.error(error);
      setAiMessages(prev => [...prev, { 
        sender: 'ai', 
        text: "🚨 **村民提示**：糟糕，服务器红石线路似乎断开了，无法连结外部魔法台。请稍后再试！" 
      }]);
    } finally {
      setIsAiLoading(false);
    }
  };

  // Filtered unit guides for the search bar
  const filteredUnits = UNIT_GUIDES.filter(unit => {
    const text = (unit.title + " " + unit.biomeName + " " + unit.summary + " " + unit.lessons.join(" ") + " " + unit.vocabulary.map(v => v.word + v.meaning).join(" ") + " " + unit.highlights.join(" ")).toLowerCase();
    return text.includes(searchTerm.toLowerCase());
  });

  return (
    <main className="min-h-screen bg-[#f1eeeb] text-stone-800 font-sans selection:bg-[#5c8e32]/30 selection:text-[#2c4e12] relative overflow-x-hidden pb-16">
      
      {/* Dynamic Pixel Firework Overlay */}
      {showFireworks && (
        <canvas 
          ref={canvasRef} 
          className="fixed inset-0 w-full h-full pointer-events-none z-50"
        />
      )}

      {/* ==========================================
          HEADER BANNER (Retro Minecraft Infographic Block Style)
         ========================================== */}
      <header className="w-full bg-[#3c2918] border-b-8 border-[#21150c] text-white py-8 px-4 relative z-10 shadow-lg">
        {/* Dirt-grass background top accent */}
        <div className="absolute top-0 left-0 right-0 h-3 bg-gradient-to-r from-[#4a7227] via-[#5c8e32] to-[#4a7227] border-b-2 border-[#2c4e12]" />
        
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 pt-2">
          
          {/* Brand/Title */}
          <div className="flex items-center gap-4">
            {/* Custom CSS Grass Block */}
            <div className="w-16 h-16 bg-[#573d26] border-4 border-[#2c1a0e] rounded shadow-md relative overflow-hidden shrink-0 flex flex-col justify-between" id="grass-block-logo">
              <div className="h-6 bg-[#5c8e32] border-b-4 border-[#3a5d1f] w-full" />
              <div className="flex-1 flex items-center justify-center font-mono font-bold text-lg text-stone-300 drop-shadow-md select-none">
                语
              </div>
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="bg-[#5c8e32] text-xs font-mono font-semibold px-2 py-0.5 rounded uppercase tracking-wider text-[#e2f1db] border border-[#3a5d1f]">
                  PE人教版二下
                </span>
                <span className="text-[#4dedf5] font-mono text-xs flex items-center gap-1 animate-pulse">
                  <Sparkles className="w-3.5 h-3.5" /> 现代图鉴风
                </span>
              </div>
              <h1 className="text-2xl md:text-3xl font-bold font-mono tracking-wide text-amber-100 mt-1 drop-shadow-[2px_2px_0px_rgba(0,0,0,0.8)] flex items-center gap-2">
                我的世界 ╳ 语文图鉴与挑战
              </h1>
              <p className="text-xs md:text-sm text-stone-300 font-sans mt-1">
                以《我的世界》方块美学，重塑小学语文经典群系！合成知识，踏上智慧大冒险
              </p>
            </div>
          </div>

          {/* Achievement and Controller Panel */}
          <div className="flex flex-wrap items-center gap-3 bg-[#2a1b0e]/80 border-4 border-[#120a05] p-3 rounded shadow-inner max-w-full md:max-w-md">
            
            {/* Audio Toggle */}
            <button 
              id="btn-mute-toggle"
              onClick={() => {
                setIsSoundMuted(!isSoundMuted);
                playSound('click');
              }}
              className={`p-2 rounded font-mono text-xs transition-colors border-2 ${
                isSoundMuted 
                  ? 'bg-red-950/70 text-red-300 border-red-800 hover:bg-red-900/80' 
                  : 'bg-stone-800 text-stone-200 border-stone-600 hover:bg-stone-700'
              }`}
              title={isSoundMuted ? "取消静音" : "开启静音"}
            >
              {isSoundMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>

            {/* Badges unlocked */}
            <div className="flex-1 min-w-[140px]">
              <div className="text-[10px] font-mono text-stone-400 uppercase tracking-widest flex items-center justify-between">
                <span>解锁成就徽章:</span>
                <span className="text-amber-400">
                  {Object.keys(unlockedBadges).length} / 4
                </span>
              </div>
              <div className="flex gap-1.5 mt-1">
                {QUIZ_MODES.map((mode) => {
                  const unlocked = unlockedBadges[mode.id];
                  return (
                    <div 
                      key={mode.id}
                      className={`w-7 h-7 rounded flex items-center justify-center text-xs relative group border border-stone-800 ${
                        unlocked 
                          ? 'bg-amber-400/20 border-amber-400 cursor-pointer shadow-[0_0_8px_rgba(245,158,11,0.4)]' 
                          : 'bg-stone-900/80 text-stone-600 border-stone-800'
                      }`}
                      title={unlocked ? `已解锁：${mode.badgeName}` : `未解锁：${mode.badgeName}`}
                    >
                      <span className={unlocked ? "opacity-100 scale-110" : "opacity-30 filter grayscale"}>
                        {mode.badgeEmoji}
                      </span>
                      {/* Tooltip */}
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-32 hidden group-hover:block bg-stone-900 text-amber-100 text-[10px] p-2 rounded shadow-xl border border-amber-500/30 z-20 pointer-events-none">
                        <p className="font-bold font-mono text-center">【{mode.badgeName}】</p>
                        <p className="text-stone-300 text-center mt-0.5">{unlocked ? '✅ 已在挑战中完美解锁' : '❌ 尚未完美全对通关'}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Clear data button */}
            {Object.keys(unlockedBadges).length > 0 && (
              <button 
                id="btn-clear-badges"
                onClick={clearAllBadges}
                className="p-1 text-[10px] bg-stone-900 hover:bg-red-900 text-stone-400 hover:text-white rounded border border-stone-700 font-mono"
                title="清空解锁进度"
              >
                重置
              </button>
            )}
          </div>
        </div>
      </header>

      {/* ==========================================
          NAV BAR / APP MODULE SELECTOR
         ========================================== */}
      <div className="w-full bg-[#4a3621] border-b-4 border-[#2b1f13] sticky top-0 z-20 shadow-md">
        <div className="max-w-6xl mx-auto px-4 flex justify-between items-stretch">
          
          <nav className="flex gap-2 py-2 flex-1 md:flex-initial">
            <button
              id="tab-btn-poster"
              onClick={() => { setActiveTab('poster'); handlePlaySound('click'); }}
              className={`px-4 py-2 text-sm font-semibold font-mono rounded transition-all flex items-center gap-2 border-2 ${
                activeTab === 'poster'
                  ? 'bg-[#5c8e32] border-[#2c4e12] text-white shadow-[inset_0_-3px_0_#3a5d1f]'
                  : 'bg-[#8c7456] border-[#57432b] text-stone-100 hover:bg-[#9d8567]'
              }`}
            >
              <BookOpen className="w-4 h-4" /> 科普信息图谱
            </button>
            
            <button
              id="tab-btn-challenge"
              onClick={() => { setActiveTab('challenge'); handlePlaySound('click'); }}
              className={`px-4 py-2 text-sm font-semibold font-mono rounded transition-all flex items-center gap-2 border-2 ${
                activeTab === 'challenge'
                  ? 'bg-[#7a1a99] border-[#4c1060] text-white shadow-[inset_0_-3px_0_#340b42]'
                  : 'bg-[#8c7456] border-[#57432b] text-stone-100 hover:bg-[#9d8567]'
              }`}
            >
              <Trophy className="w-4 h-4" /> 末影维度挑战
              {activeQuizMode && (
                <span className="w-2.5 h-2.5 bg-red-500 rounded-full animate-ping" />
              )}
            </button>

            <button
              id="tab-btn-ai"
              onClick={() => { setActiveTab('ai'); handlePlaySound('click'); }}
              className={`px-4 py-2 text-sm font-semibold font-mono rounded transition-all flex items-center gap-2 border-2 ${
                activeTab === 'ai'
                  ? 'bg-[#008e97] border-[#005e64] text-white shadow-[inset_0_-3px_0_#00474c]'
                  : 'bg-[#8c7456] border-[#57432b] text-stone-100 hover:bg-[#9d8567]'
              }`}
            >
              <MessageCircle className="w-4 h-4" /> 附魔台 AI 村民
            </button>
          </nav>

          {/* Quick status decoration (Minecraft stats-like indicators) */}
          <div className="hidden md:flex items-center gap-4 text-xs font-mono text-amber-200">
            <span className="flex items-center gap-1">
              <span className="inline-block w-2.5 h-2.5 bg-[#5c8e32] border border-black" /> 主世界 绿野
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-block w-2.5 h-2.5 bg-[#7a1a2b] border border-black" /> 下界 地狱
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-block w-2.5 h-2.5 bg-[#2c1c50] border border-black" /> 末路之地
            </span>
          </div>
        </div>
      </div>

      {/* ==========================================
          MAIN CONTAINER
         ========================================== */}
      <div className="max-w-6xl mx-auto px-4 mt-8">
        
        {/* ==========================================
            TAB 1: INTERACTIVE MODERN INFOGRAPHIC POSTER
           ========================================== */}
        {activeTab === 'poster' && (
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-8"
          >
            {/* Infographic Header with beautiful typography and search bar */}
            <div className="bg-white border-4 border-[#3c2f25] p-6 rounded-lg shadow-sm flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-[#5c8e32]/5 rounded-full -mr-10 -mt-10 pointer-events-none" />
              <div className="space-y-1 text-center md:text-left z-10">
                <div className="text-xs font-mono font-bold text-[#5c8e32] uppercase tracking-widest flex items-center justify-center md:justify-start gap-1">
                  <BookOpen className="w-3.5 h-3.5" /> GRADE 2 PEP CHINESE ATLAS
                </div>
                <h2 className="text-xl md:text-2xl font-bold text-stone-800 tracking-tight">
                  人教版小学二年级下册 · 语文知识物种图鉴
                </h2>
                <p className="text-xs text-stone-500 max-w-xl leading-relaxed">
                  本图鉴采用【现代图鉴风】排版，每个自然群系对应一个语文单元。探索每个单元的核心知识、典型词汇和独特的“方块合成公式”，帮助小学生用结构化的方式记忆知识点。
                </p>
              </div>

              {/* Search Block */}
              <div className="w-full md:w-80 shrink-0 z-10 space-y-1.5">
                <label className="text-xs font-mono font-semibold text-stone-600 block">
                  搜索词汇/诗词/课文:
                </label>
                <div className="relative">
                  <input
                    id="input-search-vocabulary"
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="输入：春雨、千人糕、贝字旁、雷雨..."
                    className="w-full bg-[#fcfbfa] border-2 border-stone-300 rounded px-3.5 py-2 pl-9 text-sm focus:outline-none focus:border-[#5c8e32] focus:ring-1 focus:ring-[#5c8e32]"
                  />
                  <Search className="w-4 h-4 text-stone-400 absolute left-3 top-3" />
                  {searchTerm && (
                    <button 
                      onClick={() => setSearchTerm('')}
                      className="absolute right-3 top-2.5 text-xs text-stone-400 hover:text-stone-700 font-mono"
                    >
                      清除
                    </button>
                  )}
                </div>
                <div className="text-[10px] text-stone-400 flex items-center justify-between">
                  <span>共收录 8 个语文群系</span>
                  {searchTerm && <span>找到 {filteredUnits.length} 个匹配群系</span>}
                </div>
              </div>
            </div>

            {/* Grid of Biome Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <AnimatePresence mode="popLayout">
                {filteredUnits.length > 0 ? (
                  filteredUnits.map((unit) => {
                    return (
                      <motion.div
                        layout
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.9 }}
                        transition={{ duration: 0.2 }}
                        key={unit.id}
                        id={`biome-card-${unit.id}`}
                        onClick={() => {
                          setSelectedUnit(unit);
                          handlePlaySound('click');
                        }}
                        className={`border-4 rounded-lg p-5 cursor-pointer flex flex-col justify-between transition-all group ${unit.themeColor} ${unit.glowColor} hover:-translate-y-1.5 hover:shadow-md relative overflow-hidden`}
                      >
                        {/* Decorative Top Grass Grass Stripe for Spring / Nether Fire Stripe for Normal etc */}
                        <div 
                          className="absolute top-0 left-0 right-0 h-1.5 opacity-60" 
                          style={{ backgroundColor: unit.accentColor }} 
                        />

                        {/* Title & Unit Tag */}
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-mono font-bold uppercase tracking-widest bg-white/75 px-1.5 py-0.5 rounded border border-black/10">
                              {unit.unitNum}
                            </span>
                            <span className="text-[10px] font-mono text-stone-500 font-bold">
                              #0{unit.id} 群系
                            </span>
                          </div>
                          
                          <h3 className="font-mono font-bold text-lg leading-tight group-hover:text-black">
                            {unit.title}
                          </h3>
                          
                          <div className="text-xs font-mono flex items-center gap-1.5 mt-1 font-semibold opacity-85">
                            <Compass className="w-3.5 h-3.5 shrink-0" style={{ color: unit.accentColor }} />
                            <span>{unit.biomeName}</span>
                          </div>

                          <p className="text-xs mt-3 line-clamp-3 text-stone-700 leading-relaxed font-sans">
                            {unit.summary}
                          </p>
                        </div>

                        {/* Lessons preview & Button */}
                        <div className="mt-5 pt-3 border-t border-black/10 flex items-center justify-between">
                          <span className="text-[10px] text-stone-500 font-semibold">
                            包含课文 {unit.lessons.length} 篇
                          </span>
                          <span 
                            className="text-[10px] font-mono font-bold flex items-center gap-1 group-hover:translate-x-1 transition-transform"
                            style={{ color: unit.accentColor }}
                          >
                            查看图鉴 <ArrowRight className="w-3 h-3" />
                          </span>
                        </div>
                      </motion.div>
                    );
                  })
                ) : (
                  <div className="col-span-full bg-white border-4 border-dashed border-stone-300 p-12 text-center rounded-lg space-y-3">
                    <HelpCircle className="w-12 h-12 text-stone-400 mx-auto" />
                    <p className="text-stone-600 font-medium">没有找到符合搜索内容的群系图鉴</p>
                    <p className="text-xs text-stone-400">试着换一个关键词，如：“贝字旁” 或 “雷雨” 吧</p>
                    <button 
                      onClick={() => setSearchTerm('')}
                      className="px-4 py-2 bg-stone-800 text-white rounded font-mono text-xs hover:bg-stone-700"
                    >
                      重置搜索
                    </button>
                  </div>
                )}
              </AnimatePresence>
            </div>

            {/* Quick Challenge CTA banner */}
            <div className="bg-[#2c1c50] border-4 border-[#120a22] p-6 rounded-lg text-white relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-6 shadow-[0_0_20px_rgba(44,28,80,0.15)]">
              {/* Purple portals block deco background */}
              <div className="absolute top-0 right-0 w-32 h-full bg-[#7a1a99]/10 skew-x-12 pointer-events-none" />
              <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-[#9f3aeb]/10 rounded-full blur-xl pointer-events-none" />
              
              <div className="space-y-1 z-10 text-center md:text-left">
                <span className="bg-[#9f3aeb] text-purple-100 text-[10px] font-mono font-bold px-2 py-0.5 rounded border border-[#7a1a99]">
                  PORTAL 传送门
                </span>
                <h3 className="text-lg md:text-xl font-bold font-mono text-amber-200 mt-1">
                  末影挑战区：敢挑战你的语文段位吗？
                </h3>
                <p className="text-xs text-stone-300 max-w-xl">
                  主世界、下界、末路之地、凋灵深渊。四种维度关卡难度递增，完美全对通关可获得【专属我的世界成就徽章】，并触发【全屏像素级烟花粒子特效】！
                </p>
              </div>

              <button 
                id="cta-btn-go-challenge"
                onClick={() => { setActiveTab('challenge'); handlePlaySound('click'); }}
                className="w-full md:w-auto px-5 py-3 bg-[#9f3aeb] hover:bg-[#a94ae0] border-2 border-t-[#df9eff] border-l-[#df9eff] border-b-[#4c1060] border-r-[#4c1060] hover:text-white text-stone-100 font-mono font-semibold rounded text-sm shrink-0 flex items-center justify-center gap-2 shadow-[4px_4px_0px_rgba(0,0,0,0.4)] active:translate-x-0.5 active:translate-y-0.5"
              >
                进入维度挑战 <Rocket className="w-4 h-4 animate-bounce" />
              </button>
            </div>
          </motion.div>
        )}

        {/* ==========================================
            TAB 2: MINECRAFT DIMENSIONAL CHALLENGE (QUIZ)
           ========================================== */}
        {activeTab === 'challenge' && (
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-8"
          >
            {/* If no active quiz is selected, show 4 modes selection */}
            {!activeQuizMode ? (
              <div className="space-y-6">
                
                {/* Section Info */}
                <div className="bg-white border-4 border-[#1c1825] p-6 rounded-lg shadow-sm">
                  <div className="text-xs font-mono font-bold text-[#7a1a99] uppercase tracking-widest flex items-center gap-1">
                    <Trophy className="w-3.5 h-3.5" /> ENDER MATRIX CHALLENGES
                  </div>
                  <h2 className="text-xl md:text-2xl font-bold text-stone-800 mt-1">
                    末影维度挑战：请选择冒险关卡
                  </h2>
                  <p className="text-xs text-stone-500 mt-1 max-w-3xl leading-relaxed">
                    考验真正语文实力的时候到了。每个模式精选 5 道核心人教版人教语文经典真题，完美通过所有问题可以点亮主页的【我的世界学者勋章】！
                    <br />
                    🚨 <strong>答题机制：</strong>你只有 <strong>3 颗红石爱心生命值 ❤️❤️❤️</strong>。每答错一题就会扣除一颗生命。爱心归零则挑战失败。如果能以 <strong>5 题全部答对并且不丧命</strong> 的卓越表现完成挑战，将会在屏幕上绽放绚烂的<strong>全屏像素级烟花</strong>！
                  </p>
                </div>

                {/* The 4 Mode Blocks - Minecraft-styled grids */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {QUIZ_MODES.map((mode, idx) => {
                    const isUnlocked = unlockedBadges[mode.id];
                    return (
                      <div 
                        key={mode.id}
                        id={`quiz-entry-card-${mode.id}`}
                        className="bg-white border-4 border-[#3c3c3c] rounded-lg p-5 shadow-md flex flex-col justify-between hover:shadow-xl transition-all relative group"
                      >
                        {/* Difficulty indicator tag */}
                        <div className="absolute top-2 right-2 font-mono text-[10px] uppercase font-bold text-stone-400 bg-stone-100 px-1.5 py-0.5 rounded border">
                          等级 0{idx + 1}
                        </div>

                        {/* Icon / Emoji and Header */}
                        <div>
                          <div className="w-12 h-12 rounded flex items-center justify-center text-2xl border-2 border-stone-800 bg-stone-100 shadow-inner group-hover:scale-110 transition-transform">
                            {mode.badgeEmoji}
                          </div>
                          
                          <h3 className="font-mono font-bold text-base text-stone-900 mt-3 leading-tight">
                            {mode.name}
                          </h3>
                          <p className="text-xs text-stone-400 font-mono font-semibold">
                            {mode.subtitle}
                          </p>

                          <div className="bg-stone-100 border border-stone-200 text-[10px] font-mono px-2 py-0.5 rounded mt-3 inline-block font-semibold">
                            范围：{mode.unitsCovered}
                          </div>

                          <p className="text-xs text-stone-600 mt-3 leading-relaxed font-sans min-h-[72px]">
                            {mode.description}
                          </p>
                        </div>

                        {/* Selection Button */}
                        <div className="mt-6 pt-3 border-t border-stone-200">
                          {isUnlocked ? (
                            <div className="flex items-center justify-between mb-2">
                              <span className="text-[10px] text-[#5c8e32] font-semibold flex items-center gap-1">
                                <ShieldCheck className="w-3.5 h-3.5" /> 已完美通关
                              </span>
                              <span className="text-[10px] font-mono text-amber-500 font-bold">
                                【{mode.badgeName}】
                              </span>
                            </div>
                          ) : (
                            <div className="text-[10px] text-stone-400 mb-2">
                              🏆 尚未完美解锁
                            </div>
                          )}

                          <button
                            id={`btn-start-quiz-${mode.id}`}
                            onClick={() => startQuiz(mode)}
                            className="w-full py-2 px-3 bg-stone-800 hover:bg-[#5c8e32] text-white hover:text-[#ffffa0] font-mono text-xs font-bold rounded border-2 border-t-[#dcdcdc] border-l-[#dcdcdc] border-b-black border-r-black outline-offset-[-2px] tracking-wider text-center flex items-center justify-center gap-1.5 hover:shadow-[0_4px_0_0_#2c4e12] transition-colors"
                          >
                            进入维度大挑战 <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Reset Progress Note */}
                <div className="text-center">
                  <p className="text-xs text-stone-400">
                    挑战状态会自动保存在浏览器缓存中。完美通关即可解锁全部4枚徽章。
                  </p>
                </div>

              </div>
            ) : (
              
              /* ACTIVE QUIZ SCREEN */
              <div className="max-w-3xl mx-auto bg-stone-900 text-stone-100 border-8 border-[#3c3c3c] rounded-xl p-6 md:p-8 relative overflow-hidden shadow-2xl">
                {/* Nether/Ender background effect depending on mode */}
                <div 
                  className="absolute inset-0 opacity-5 pointer-events-none"
                  style={{ backgroundColor: activeQuizMode.accentHex }}
                />

                {/* Quiz Header Info */}
                <div className="flex items-center justify-between border-b border-stone-700 pb-4 mb-6 relative z-10">
                  <div>
                    <span className="bg-[#a855f7] text-white text-[10px] font-mono font-bold px-2 py-0.5 rounded border border-purple-800">
                      {activeQuizMode.name}
                    </span>
                    <h3 className="text-sm font-mono text-stone-400 mt-1">
                      {activeQuizMode.subtitle} (人教版二下)
                    </h3>
                  </div>

                  <button
                    id="btn-quit-quiz"
                    onClick={exitQuiz}
                    className="px-3 py-1.5 bg-stone-800 hover:bg-stone-700 border border-stone-600 rounded text-xs font-mono font-bold text-stone-300"
                  >
                    退出关卡
                  </button>
                </div>

                {quizStatus === 'playing' ? (
                  <div className="space-y-6 relative z-10">
                    {/* Progress indicators: Question number and Hearts */}
                    <div className="flex items-center justify-between bg-stone-950 p-3 rounded border border-stone-800">
                      <div className="font-mono text-xs text-stone-400">
                        进度方块: <span className="text-[#4dedf5] font-bold">{currentQuestionIndex + 1} / 5</span>
                      </div>
                      
                      {/* Minecraft style Heart container */}
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-mono text-stone-400 mr-1.5">生命值:</span>
                        <div className="flex gap-1">
                          {[1, 2, 3].map((h) => {
                            const active = h <= quizHearts;
                            return (
                              <motion.div 
                                key={h}
                                animate={!active ? { scale: [1, 1.3, 0], opacity: [1, 1, 0] } : {}}
                                transition={{ duration: 0.2 }}
                                className="w-5 h-5 flex items-center justify-center shrink-0"
                              >
                                {active ? (
                                  <span className="text-red-500 text-lg drop-shadow-[0_0_5px_rgba(239,68,68,0.5)] select-none">❤️</span>
                                ) : (
                                  <span className="text-stone-700 text-lg filter grayscale select-none opacity-40">🖤</span>
                                )}
                              </motion.div>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Question text */}
                    <div className="bg-stone-950 p-5 rounded-lg border-2 border-stone-700 shadow-inner">
                      <div className="text-xs font-mono text-amber-400/80 uppercase tracking-widest font-bold mb-2">
                        [ 探索问题 ]
                      </div>
                      <h4 className="text-base md:text-lg font-bold leading-relaxed text-amber-100">
                        {activeQuizMode.questions[currentQuestionIndex].question}
                      </h4>
                    </div>

                    {/* Options list */}
                    <div className="space-y-3">
                      {activeQuizMode.questions[currentQuestionIndex].options.map((option, oIdx) => {
                        const letter = String.fromCharCode(65 + oIdx); // A, B, C, D
                        const isSelected = selectedAnswerIndex === oIdx;
                        const isCorrect = activeQuizMode.questions[currentQuestionIndex].correctIndex === oIdx;
                        
                        let optionStyle = "bg-stone-850 hover:bg-stone-800 border-stone-700 text-stone-200";
                        if (isSelected && !hasSubmittedAnswer) {
                          optionStyle = "bg-purple-950/40 border-purple-500 text-purple-200 shadow-[0_0_10px_rgba(168,85,247,0.2)]";
                        } else if (hasSubmittedAnswer) {
                          if (isCorrect) {
                            optionStyle = "bg-green-950/40 border-green-500 text-green-200 shadow-[0_0_10px_rgba(34,197,94,0.25)]";
                          } else if (isSelected) {
                            optionStyle = "bg-red-950/40 border-red-500 text-red-200 shadow-[0_0_10px_rgba(239,68,68,0.25)]";
                          } else {
                            optionStyle = "bg-stone-900/40 border-stone-800 text-stone-500 opacity-50";
                          }
                        }

                        return (
                          <button
                            key={oIdx}
                            id={`option-btn-${oIdx}`}
                            onClick={() => handleSelectAnswer(oIdx)}
                            disabled={hasSubmittedAnswer}
                            className={`w-full p-3.5 rounded text-left text-xs md:text-sm font-semibold border-2 transition-all flex items-start gap-3 cursor-pointer ${optionStyle}`}
                          >
                            <span className="w-5 h-5 rounded bg-stone-950 border border-stone-700 text-stone-400 flex items-center justify-center font-mono text-[10px] font-bold shrink-0 mt-0.5">
                              {letter}
                            </span>
                            <span className="flex-1 leading-relaxed">{option}</span>
                            
                            {hasSubmittedAnswer && isCorrect && (
                              <CheckCircle2 className="w-5 h-5 text-green-400 shrink-0 mt-0.5" />
                            )}
                            {hasSubmittedAnswer && isSelected && !isCorrect && (
                              <XCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Submit or Next Controller Panel */}
                    <div className="pt-4 border-t border-stone-800 flex flex-col sm:flex-row items-center justify-between gap-4">
                      
                      {/* Feedbacks / Explanations */}
                      <div className="flex-1 text-xs text-stone-400 italic">
                        {!hasSubmittedAnswer ? (
                          <span className="flex items-center gap-1">
                            <Info className="w-4 h-4 text-stone-500 shrink-0" />
                            请选择一个正确的答案，然后点击「合成确认」按钮提交。
                          </span>
                        ) : (
                          <div className="bg-stone-950 p-4 rounded border border-stone-800 text-stone-300 not-italic">
                            <div className="text-[10px] font-mono text-amber-500 font-bold uppercase tracking-wider mb-1">
                              📖 知识附魔书解析：
                            </div>
                            <p className="leading-relaxed">
                              {activeQuizMode.questions[currentQuestionIndex].explanation}
                            </p>
                          </div>
                        )}
                      </div>

                      {/* Action buttons */}
                      <div className="w-full sm:w-auto shrink-0">
                        {!hasSubmittedAnswer ? (
                          <button
                            id="btn-submit-answer"
                            onClick={handleConfirmAnswer}
                            disabled={selectedAnswerIndex === null}
                            className={`w-full sm:w-40 py-3 px-4 rounded font-mono font-bold text-xs tracking-wider flex items-center justify-center gap-1 border-2 transition-all cursor-pointer ${
                              selectedAnswerIndex === null
                                ? 'bg-stone-800 text-stone-600 border-stone-700 cursor-not-allowed opacity-50'
                                : 'bg-[#7a1a99] hover:bg-[#8d20b0] border-t-[#d49ef5] border-l-[#d49ef5] border-b-[#420d54] border-r-[#420d54] text-white hover:text-[#ffffa0] shadow-[2px_2px_0_0_black]'
                            }`}
                          >
                            合成确认
                          </button>
                        ) : (
                          <button
                            id="btn-next-question"
                            onClick={handleNextQuestion}
                            className="w-full sm:w-40 py-3 px-4 bg-[#5c8e32] hover:bg-[#6ca53b] border-2 border-t-[#c6f1a4] border-l-[#c6f1a4] border-b-[#32521a] border-r-[#32521a] text-white hover:text-[#ffffa0] font-mono font-bold text-xs tracking-wider flex items-center justify-center gap-1 shadow-[2px_2px_0_0_black] cursor-pointer"
                          >
                            {currentQuestionIndex === 4 ? '结束挑战' : '下一问题'} <ArrowRight className="w-4 h-4" />
                          </button>
                        )}
                      </div>

                    </div>

                  </div>
                ) : quizStatus === 'completed' ? (
                  
                  /* SUCCESS COMPLETED STATE */
                  <div className="space-y-6 text-center py-8 relative z-10">
                    <div className="w-20 h-20 bg-amber-400/10 border-2 border-amber-500 rounded-full flex items-center justify-center text-4xl mx-auto shadow-[0_0_15px_rgba(245,158,11,0.2)]">
                      {activeQuizMode.badgeEmoji}
                    </div>

                    <div className="space-y-2">
                      <span className="text-[#5c8e32] font-mono font-bold text-xs uppercase tracking-widest block">
                        CHALLENGE COMPLETED SUCCESSFULLY!
                      </span>
                      <h4 className="text-2xl font-bold font-mono text-amber-200">
                        通关成功！解锁【{activeQuizMode.badgeName}】
                      </h4>
                      <p className="text-xs text-stone-300 max-w-md mx-auto leading-relaxed">
                        冒险者，你克服了【{activeQuizMode.name}】的层层谜题，成功取得了全部 {quizScore} 道问题的丰碑！你的语文储备已经达到了对应群系的顶峰。
                      </p>
                    </div>

                    {/* Perfect score message */}
                    {quizScore === 5 && (
                      <div className="bg-amber-400/10 border border-amber-400/40 p-4 rounded-lg max-w-md mx-auto space-y-1">
                        <div className="text-xs font-mono text-amber-300 font-bold flex items-center justify-center gap-1">
                          <Sparkles className="w-4 h-4 text-amber-400" /> 完美 5/5 全对大通关！
                        </div>
                        <p className="text-[11px] text-stone-300">
                          你成功达成了「无伤全对」完美成就，触发了像素烟花粒子特效，徽章已永久存入你的成就背包！
                        </p>
                      </div>
                    )}

                    <div className="pt-6 border-t border-stone-800 max-w-xs mx-auto flex flex-col gap-3">
                      <button
                        id="btn-completed-exit"
                        onClick={exitQuiz}
                        className="w-full py-2.5 px-4 bg-stone-800 hover:bg-stone-700 border border-stone-600 rounded font-mono text-xs font-bold text-stone-200 cursor-pointer"
                      >
                        返回关卡选择
                      </button>
                      <button
                        id="btn-completed-retry"
                        onClick={() => startQuiz(activeQuizMode)}
                        className="w-full py-2.5 px-4 bg-[#5c8e32] hover:bg-[#6ca53b] border border-[#3a5d1f] rounded font-mono text-xs font-bold text-white cursor-pointer"
                      >
                        重新挑战此关
                      </button>
                    </div>
                  </div>
                ) : (
                  
                  /* FAILED SCREEN */
                  <div className="space-y-6 text-center py-8 relative z-10">
                    <div className="w-16 h-16 bg-red-950 border-2 border-red-500 rounded-full flex items-center justify-center text-3xl mx-auto shadow-[0_0_15px_rgba(239,68,68,0.2)]">
                      💀
                    </div>

                    <div className="space-y-1">
                      <span className="text-red-500 font-mono font-bold text-xs uppercase tracking-widest block">
                        GAME OVER
                      </span>
                      <h4 className="text-xl font-bold font-mono text-stone-100">
                        挑战失败！你的生命值耗尽了
                      </h4>
                      <p className="text-xs text-stone-400 max-w-md mx-auto">
                        糟了！怪物吞噬了你的红石爱心。在当前的挑战中，你只答对了 {quizScore} 道问题。请不要灰心，重新阅读群系图鉴即可加深记忆！
                      </p>
                    </div>

                    <div className="pt-6 border-t border-stone-800 max-w-xs mx-auto flex flex-col gap-3">
                      <button
                        id="btn-failed-retry"
                        onClick={() => startQuiz(activeQuizMode)}
                        className="w-full py-2.5 px-4 bg-red-900 hover:bg-red-800 border-2 border-t-red-600 border-l-red-600 border-b-black border-r-black text-white font-mono text-xs font-bold rounded cursor-pointer"
                      >
                        再试一次 (重新复活)
                      </button>
                      <button
                        id="btn-failed-exit"
                        onClick={exitQuiz}
                        className="w-full py-2.5 px-4 bg-stone-800 hover:bg-stone-700 border border-stone-600 rounded font-mono text-xs font-bold text-stone-300 cursor-pointer"
                      >
                        返回关卡选择
                      </button>
                    </div>
                  </div>

                )}

              </div>
            )}
          </motion.div>
        )}

        {/* ==========================================
            TAB 3: AI ASSISTANT BOX
           ========================================== */}
        {activeTab === 'ai' && (
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="max-w-4xl mx-auto space-y-6"
          >
            {/* Intro Box */}
            <div className="bg-white border-4 border-[#005e64] p-5 rounded-lg shadow-sm">
              <div className="text-xs font-mono font-bold text-[#008e97] uppercase tracking-widest flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" /> REDSTONE ENCHANTED LIBRARY
              </div>
              <h2 className="text-lg md:text-xl font-bold text-stone-800 mt-1">
                语文附魔台：Agnes-2.0 智能导学村民
              </h2>
              <p className="text-xs text-stone-500 mt-1">
                这是一名专门居住在「红石实验室」的智能导学村民。您可以随时向它提问有关人教版小学二年级下册语文教材里的疑难问题。它会用幽默且富有我的世界色彩的方式，为您融合和锻造答案！
              </p>
            </div>

            {/* Chat Sandbox */}
            <div className="bg-stone-900 text-stone-200 border-8 border-[#3c3c3c] rounded-xl flex flex-col h-[520px] overflow-hidden shadow-2xl relative">
              
              {/* Top Banner */}
              <div className="bg-stone-950 border-b border-stone-800 py-3.5 px-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-3.5 h-3.5 bg-green-500 rounded-full animate-pulse border border-black" />
                  <span className="font-mono text-xs font-bold text-stone-300">
                    红石学者村民交易频道 (agnes-2.0-flash)
                  </span>
                </div>
                <div className="text-[10px] font-mono text-[#008e97] bg-[#008e97]/15 px-2 py-0.5 rounded border border-[#008e97]/30">
                  BASE: apihub.agnes-ai.com
                </div>
              </div>

              {/* Message Box */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {aiMessages.map((msg, index) => {
                  const isUser = msg.sender === 'user';
                  return (
                    <div 
                      key={index} 
                      className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                    >
                      <div className={`max-w-[85%] rounded-lg p-3.5 text-xs md:text-sm border-2 shadow-md leading-relaxed ${
                        isUser 
                          ? 'bg-[#008e97]/25 border-[#008e97] text-stone-100 font-medium' 
                          : 'bg-stone-950 border-stone-800 text-stone-300'
                      }`}>
                        
                        {/* Title Badge inside chat bubble */}
                        <div className="text-[10px] font-mono font-bold uppercase tracking-wider mb-1.5 opacity-60">
                          {isUser ? '👨 冒险者提问' : '📚 AI 附魔书导师'}
                        </div>

                        {/* Rendering basic breaklined / bold formatted text */}
                        <div className="whitespace-pre-line text-xs md:text-sm leading-relaxed">
                          {msg.text}
                        </div>

                      </div>
                    </div>
                  );
                })}
                
                {isAiLoading && (
                  <div className="flex justify-start">
                    <div className="bg-stone-950 border-2 border-stone-800 rounded-lg p-4 text-xs text-stone-400 space-y-2 flex items-center gap-3">
                      <RefreshCw className="w-4 h-4 text-[#008e97] animate-spin shrink-0" />
                      <span className="font-mono">村民正在查阅并合成您的附魔书，请稍候...</span>
                    </div>
                  </div>
                )}
                
                <div ref={chatEndRef} />
              </div>

              {/* Preset Suggestion Blocks */}
              <div className="bg-stone-950/80 border-t border-stone-800/60 p-3">
                <div className="text-[10px] font-mono text-stone-500 uppercase font-bold tracking-widest mb-1.5 flex items-center gap-1">
                  <HelpCircle className="w-3.5 h-3.5" /> 快捷提问方块:
                </div>
                <div className="flex flex-wrap gap-2">
                  {AI_PRESET_QUESTIONS.map((q, idx) => {
                    return (
                      <button
                        key={idx}
                        id={`preset-btn-${idx}`}
                        onClick={() => handleSendAiMessage(q)}
                        disabled={isAiLoading}
                        className="text-[11px] bg-stone-900 hover:bg-stone-850 border border-stone-700 hover:border-[#008e97] text-stone-400 hover:text-stone-200 text-left px-3 py-1.5 rounded transition-all truncate max-w-full cursor-pointer"
                      >
                        💎 {q}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Chat Input */}
              <form 
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSendAiMessage(aiPrompt);
                }}
                className="bg-stone-950 border-t border-stone-800 p-3 flex gap-2"
              >
                <input
                  id="input-ai-prompt"
                  type="text"
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  placeholder="向AI村民村民提问，例如：“什么是AABB式叠词，能帮我写5个例子吗？”"
                  className="flex-1 bg-stone-900 border-2 border-stone-700 focus:border-[#008e97] rounded text-stone-200 px-3 py-2 text-xs md:text-sm focus:outline-none"
                  disabled={isAiLoading}
                />
                <button
                  id="btn-send-ai-prompt"
                  type="submit"
                  disabled={!aiPrompt.trim() || isAiLoading}
                  className={`px-4 py-2 font-mono font-bold text-xs rounded border-2 cursor-pointer flex items-center gap-1 transition-all ${
                    !aiPrompt.trim() || isAiLoading
                      ? 'bg-stone-800 text-stone-600 border-stone-700 cursor-not-allowed opacity-50'
                      : 'bg-[#008e97] hover:bg-[#12adb8] border-t-[#85eff5] border-l-[#85eff5] border-b-[#005e64] border-r-[#005e64] text-white shadow-[2px_2px_0_0_black]'
                  }`}
                >
                  发送 <Send className="w-3 h-3" />
                </button>
              </form>

            </div>
          </motion.div>
        )}

      </div>

      {/* ==========================================
          MODAL DETAIL VIEW: INDIVIDUAL BIOME (UNIT) DETAILS
         ========================================== */}
      <AnimatePresence>
        {selectedUnit && (
          <div 
            className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto"
            onClick={() => setSelectedUnit(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              transition={{ type: "spring", bounce: 0.15 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-[#fcfaf5] text-stone-800 border-8 border-[#3c2f25] rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl relative"
            >
              
              {/* Header inside Modal */}
              <div 
                className="p-5 text-white flex justify-between items-start border-b-4 border-stone-800"
                style={{ backgroundColor: selectedUnit.accentColor }}
              >
                <div>
                  <span className="bg-black/35 font-mono text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded border border-white/20">
                    {selectedUnit.unitNum} · {selectedUnit.biomeName}
                  </span>
                  <h3 className="text-xl md:text-2xl font-bold font-mono tracking-tight mt-1.5 drop-shadow-sm">
                    {selectedUnit.title}
                  </h3>
                </div>
                <button
                  id="btn-close-unit-modal"
                  onClick={() => { setSelectedUnit(null); handlePlaySound('click'); }}
                  className="w-8 h-8 rounded bg-black/20 hover:bg-black/40 border border-white/20 flex items-center justify-center font-mono font-bold text-stone-100 hover:text-white"
                >
                  ✕
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 space-y-6">
                
                {/* 1. Lessons covered */}
                <div className="space-y-2">
                  <div className="text-xs font-mono font-bold text-stone-500 uppercase tracking-widest flex items-center gap-1">
                    <BookOpen className="w-4 h-4" /> 关卡对应收录课文
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {selectedUnit.lessons.map((lesson, idx) => {
                      return (
                        <div 
                          key={idx}
                          className="bg-white border-2 border-stone-200 p-2.5 rounded text-xs font-semibold flex items-center gap-2 shadow-inner"
                        >
                          <span className="w-5 h-5 rounded-full bg-stone-100 border border-stone-300 text-[10px] flex items-center justify-center text-stone-600 font-mono font-bold">
                            0{idx + 1}
                          </span>
                          <span className="text-stone-700">{lesson}</span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 2. Highlights / Key take-aways */}
                <div className="space-y-2">
                  <div className="text-xs font-mono font-bold text-stone-500 uppercase tracking-widest flex items-center gap-1">
                    <Sparkles className="w-4 h-4" /> 核心提炼考点
                  </div>
                  <ul className="space-y-2">
                    {selectedUnit.highlights.map((hl, idx) => {
                      return (
                        <li 
                          key={idx}
                          className="bg-amber-50/50 border border-amber-200/60 p-2.5 rounded text-xs text-stone-700 leading-relaxed flex items-start gap-2"
                        >
                          <span className="text-amber-500 font-mono text-sm mt-0.5 select-none">✦</span>
                          <span className="font-medium">{hl}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                {/* 3. Minecraft Metaphor - Synthesis Crafting Table (SUPER ENGAGING!) */}
                <div className="bg-[#e4dfd3] border-4 border-[#8c826e] p-4 rounded-lg space-y-3 shadow-inner">
                  <div className="text-xs font-mono font-bold text-stone-600 uppercase tracking-widest flex items-center justify-between">
                    <span>🧪 语文附魔合成表 (Crafting Table)</span>
                    <span className="bg-[#8c826e] text-white text-[9px] px-1.5 py-0.5 rounded font-mono font-normal">
                      方块合成模式
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row items-center justify-center gap-4 py-2">
                    
                    {/* Inputs slots */}
                    <div className="flex gap-2 items-center">
                      {selectedUnit.craftFormula.inputs.map((input, idx) => (
                        <React.Fragment key={idx}>
                          <div className="w-20 h-20 bg-stone-100 border-2 border-t-stone-400 border-l-stone-400 border-b-white border-r-white rounded shadow-inner flex flex-col justify-between p-1 text-center relative group">
                            <span className="absolute top-0.5 right-1 text-[10px] text-stone-400 font-mono">1</span>
                            <div className="flex-1 flex items-center justify-center text-[10px] font-bold text-stone-700 leading-tight p-0.5">
                              {input}
                            </div>
                            <div className="h-1 bg-stone-300 w-full rounded-sm" />
                          </div>
                          {idx < selectedUnit.craftFormula.inputs.length - 1 && (
                            <span className="text-stone-500 font-mono font-bold text-lg">+</span>
                          )}
                        </React.Fragment>
                      ))}
                    </div>

                    <span className="text-stone-500 font-mono font-bold text-xl rotate-90 sm:rotate-0">➔</span>

                    {/* Output Slot */}
                    <div className="w-24 h-24 bg-stone-100 border-4 border-t-[#5c8e32] border-l-[#5c8e32] border-b-[#2c4e12] border-r-[#2c4e12] rounded shadow-inner flex flex-col justify-between p-1.5 text-center relative" style={{ borderColor: selectedUnit.accentColor }}>
                      <span className="absolute top-0.5 right-1.5 text-[10px] font-mono font-bold text-[#5c8e32]" style={{ color: selectedUnit.accentColor }}>64</span>
                      <div className="flex-1 flex items-center justify-center text-xs font-mono font-bold text-stone-900 leading-snug">
                        {selectedUnit.craftFormula.output}
                      </div>
                      <div className="h-1.5 w-full rounded-sm" style={{ backgroundColor: selectedUnit.accentColor }} />
                    </div>

                  </div>

                  <p className="text-stone-600 text-xs text-center leading-relaxed italic max-w-md mx-auto pt-1 font-sans">
                    “{selectedUnit.craftFormula.description}”
                  </p>
                </div>

                {/* 4. Vocabulary / Illustrated dictionary */}
                <div className="space-y-2">
                  <div className="text-xs font-mono font-bold text-stone-500 uppercase tracking-widest flex items-center gap-1">
                    <BookOpenCheck className="w-4 h-4" /> 典型词汇与汉字演变
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {selectedUnit.vocabulary.map((vocab, idx) => {
                      return (
                        <div 
                          key={idx}
                          className="bg-white border border-stone-200 rounded p-3 space-y-1.5 shadow-sm hover:border-[#5c8e32] transition-all"
                        >
                          <div className="font-mono text-sm font-bold text-stone-900 flex items-center justify-between">
                            <span>📘 {vocab.word}</span>
                            <span className="text-[10px] font-mono font-semibold text-stone-400">词条 {idx + 1}</span>
                          </div>
                          <p className="text-stone-600 text-xs leading-relaxed">
                            {vocab.meaning}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* 5. AABB Reduplicative Words Accumulation */}
                <div className="space-y-2 bg-[#f1f3f0] p-4 rounded-lg border border-stone-200">
                  <div className="text-xs font-mono font-bold text-stone-500 uppercase tracking-widest flex items-center justify-between">
                    <span>🌟 AABB 叠词宝箱:</span>
                    <span className="text-[10px] font-mono text-stone-400">语文词汇积累</span>
                  </div>
                  <div className="flex flex-wrap gap-2.5 pt-1">
                    {selectedUnit.aabbWords.map((word, idx) => (
                      <span 
                        key={idx}
                        className="bg-white border border-stone-300 rounded px-3 py-1 text-xs font-mono font-bold text-[#5c8e32] shadow-xs flex items-center gap-1"
                        style={{ color: selectedUnit.accentColor, borderColor: selectedUnit.accentColor + "40" }}
                      >
                        🎁 {word}
                      </span>
                    ))}
                  </div>
                </div>

              </div>

              {/* Modal Footer */}
              <div className="p-4 bg-stone-100 border-t border-stone-200 flex justify-end gap-3 rounded-b-lg">
                <button
                  id="btn-modal-ai-ask"
                  onClick={() => {
                    const promptText = `请用我的世界特色语言，帮我深入讲解一下人教版二年级下册语文：${selectedUnit.title} 中的核心知识。比如包含哪些好词、重点古诗或者是成语道理。`;
                    setSelectedUnit(null);
                    setActiveTab('ai');
                    handleSendAiMessage(promptText);
                  }}
                  className="px-4 py-2 bg-[#008e97] hover:bg-[#12adb8] border-2 border-[#005e64] text-white font-mono text-xs font-bold rounded cursor-pointer shadow-sm flex items-center gap-1.5"
                >
                  <MessageCircle className="w-4 h-4" /> 询问 AI 学员关于本单元
                </button>
                <button
                  id="btn-modal-close"
                  onClick={() => { setSelectedUnit(null); handlePlaySound('click'); }}
                  className="px-4 py-2 bg-stone-800 hover:bg-stone-700 text-white font-mono text-xs font-bold rounded cursor-pointer"
                >
                  关闭图鉴
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </main>
  );
}
