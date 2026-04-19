# 002 - 主页框架 数据模型

---

## 概述

本规范定义主页框架使用的数据结构，确保数据与视图分离。

---

## 1. 导航配置数据

**文件路径**：`src/data/navigation.json`

### 1.1 根结构

```typescript
interface NavigationConfig {
  systemName: string;
  logo: LogoConfig;
  navItems: NavItem[];
  sidebarData: Record<string, SidebarGroup[]>;
}
```

### 1.2 Logo 配置

```typescript
interface LogoConfig {
  text: string;        // 显示文字，如 "ST"
  icon?: string;       // 可选：SVG 图标名称
}
```

**示例**：
```json
{
  "logo": {
    "text": "ST",
    "icon": "chart-line"
  }
}
```

### 1.3 一级导航项

```typescript
interface NavItem {
  id: string;                    // 唯一标识："indicators"
  label: string;                  // 显示文字："指标"
  icon?: string;                  // 可选：SVG 图标名称
  defaultSidebar?: string;        // 默认侧边栏 key
}
```

**示例**：
```json
{
  "navItems": [
    {
      "id": "indicators",
      "label": "指标",
      "icon": "chart",
      "defaultSidebar": "indicators"
    },
    {
      "id": "patterns",
      "label": "形态",
      "icon": "shapes"
    }
  ]
}
```

### 1.4 二级侧边栏分组

```typescript
interface SidebarGroup {
  title: string;           // 分组标题："趋势指标"
  items: SidebarItem[];
}

interface SidebarItem {
  id: string;               // 唯一标识："macd"
  label: string;            // 显示文字："MACD"
  icon?: string;            // 可选：SVG 图标名称
  description?: string;     // 可选：描述文字
}
```

**示例**：
```json
{
  "sidebarData": {
    "indicators": [
      {
        "title": "趋势指标",
        "items": [
          { "id": "macd", "label": "MACD", "description": "指数平滑异同移动平均线" },
          { "id": "ma", "label": "移动平均线 MA" },
          { "id": "ema", "label": "指数移动平均 EMA" }
        ]
      },
      {
        "title": "摆动指标",
        "items": [
          { "id": "rsi", "label": "RSI 相对强弱" },
          { "id": "kdj", "label": "KDJ 随机指标" }
        ]
      }
    ],
    "patterns": [
      {
        "title": "K线形态",
        "items": [
          { "id": "doji", "label": "十字星" },
          { "id": "hammer", "label": "锤子线" }
        ]
      }
    ]
  }
}
```

---

## 2. 完整 JSON 示例

```json
{
  "systemName": "股票技术教学",
  "logo": {
    "text": "ST",
    "icon": "chart-line"
  },
  "navItems": [
    {
      "id": "indicators",
      "label": "指标",
      "icon": "chart",
      "defaultSidebar": "indicators"
    },
    {
      "id": "patterns",
      "label": "形态",
      "icon": "shapes",
      "defaultSidebar": "patterns"
    },
    {
      "id": "chips",
      "label": "筹码",
      "icon": "coins",
      "defaultSidebar": "chips"
    },
    {
      "id": "factors",
      "label": "因子",
      "icon": "atom",
      "defaultSidebar": "factors"
    },
    {
      "id": "chanlun",
      "label": "缠论",
      "icon": "book",
      "defaultSidebar": "chanlun"
    }
  ],
  "sidebarData": {
    "indicators": [
      {
        "title": "趋势指标",
        "items": [
          { "id": "macd", "label": "MACD", "description": "指数平滑异同移动平均线" },
          { "id": "ma", "label": "移动平均线 MA" },
          { "id": "ema", "label": "指数移动平均 EMA" },
          { "id": "sar", "label": "抛物线指标 SAR" }
        ]
      },
      {
        "title": "摆动指标",
        "items": [
          { "id": "rsi", "label": "RSI 相对强弱" },
          { "id": "kdj", "label": "KDJ 随机指标" },
          { "id": "wr", "label": "WR 威廉指标" },
          { "id": "cci", "label": "CCI 商品通道指数" }
        ]
      },
      {
        "title": "成交量指标",
        "items": [
          { "id": "vol", "label": "VOL 成交量" },
          { "id": "obv", "label": "OBV 能量潮" },
          { "id": "vpt", "label": "VPT 量价趋势" }
        ]
      },
      {
        "title": "波动率指标",
        "items": [
          { "id": "boll", "label": "BOLL 布林带" },
          { "id": "atr", "label": "ATR 平均真实波幅" }
        ]
      }
    ],
    "patterns": [
      {
        "title": "K线形态",
        "items": [
          { "id": "doji", "label": "十字星" },
          { "id": "hammer", "label": "锤子线" },
          { "id": "shooting_star", "label": "射击之星" },
          { "id": "engulfing", "label": "吞没形态" }
        ]
      },
      {
        "title": "持续形态",
        "items": [
          { "id": "triangle", "label": "三角形整理" },
          { "id": "flag", "label": "旗形整理" },
          { "id": "wedge", "label": "楔形整理" }
        ]
      }
    ],
    "chips": [
      {
        "title": "成本分布",
        "items": [
          { "id": "cost", "label": "成本分布图" },
          { "id": "concentration", "label": "筹码集中度" }
        ]
      }
    ],
    "factors": [
      {
        "title": "基本面因子",
        "items": [
          { "id": "pe", "label": "市盈率 PE" },
          { "id": "pb", "label": "市净率 PB" }
        ]
      }
    ],
    "chanlun": [
      {
        "title": "缠论基础",
        "items": [
          { "id": "fenxing", "label": "分型" },
          { "id": "笔", "label": "笔" },
          { "id": "线段", "label": "线段" }
        ]
      }
    ]
  }
}
```

---

## 3. TypeScript 类型定义

**文件**：`src/types/navigation.ts`

```typescript
export interface NavigationConfig {
  systemName: string;
  logo: LogoConfig;
  navItems: NavItem[];
  sidebarData: Record<string, SidebarGroup[]>;
}

export interface LogoConfig {
  text: string;
  icon?: string;
}

export interface NavItem {
  id: string;
  label: string;
  icon?: string;
  defaultSidebar?: string;
}

export interface SidebarGroup {
  title: string;
  items: SidebarItem[];
}

export interface SidebarItem {
  id: string;
  label: string;
  icon?: string;
  description?: string;
}
```

---

## 4. 使用约束

1. **静态数据**：此 JSON 为静态配置，不涉及 API 调用
2. **国际化预留**：label 字段可后续替换为 i18n key
3. **扩展性**：sidebarData 使用 Record 结构，便于按模块扩展
4. **默认值**：首个 navItems 的 id 作为初始 activeNavId
