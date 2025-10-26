#!/usr/bin/env node

/**
 * Design Token Builder
 *
 * tokens.json から各プラットフォーム用のファイルを生成
 *
 * 使い方:
 *   node build-tokens.js
 *
 * 出力:
 *   - platforms/css-variables.css
 *   - platforms/tailwind-tokens.js
 *   - platforms/theme.ts
 */

const fs = require('fs');
const path = require('path');

// トークンを読み込み
const tokens = JSON.parse(fs.readFileSync(path.join(__dirname, 'tokens.json'), 'utf-8'));
const lightTheme = JSON.parse(fs.readFileSync(path.join(__dirname, 'themes/light-theme.json'), 'utf-8'));
const darkTheme = JSON.parse(fs.readFileSync(path.join(__dirname, 'themes/dark-theme.json'), 'utf-8'));

// 出力ディレクトリ作成
const platformsDir = path.join(__dirname, 'platforms');
if (!fs.existsSync(platformsDir)) {
  fs.mkdirSync(platformsDir, { recursive: true });
}

/**
 * トークンを平坦化（ネストされたオブジェクトを展開）
 */
function flattenTokens(obj, prefix = '') {
  let result = {};

  for (const [key, value] of Object.entries(obj)) {
    const newKey = prefix ? `${prefix}-${key}` : key;

    if (value && typeof value === 'object' && !value.value) {
      // ネストされたオブジェクト - 再帰
      Object.assign(result, flattenTokens(value, newKey));
    } else if (value && value.value !== undefined) {
      // トークン値
      result[newKey] = value.value;
    }
  }

  return result;
}

/**
 * 1. CSS Variables を生成
 */
function buildCSSVariables() {
  const flatTokens = flattenTokens(tokens);
  const flatLight = flattenTokens(lightTheme);
  const flatDark = flattenTokens(darkTheme);

  let css = `/**
 * Design Tokens - CSS Variables
 * Auto-generated from tokens.json
 * DO NOT EDIT MANUALLY
 */

:root {
  /* === Base Tokens === */
`;

  // ベーストークン
  for (const [key, value] of Object.entries(flatTokens)) {
    css += `  --${key}: ${value};\n`;
  }

  css += `\n  /* === Light Theme === */\n`;

  // ライトテーマ
  for (const [key, value] of Object.entries(flatLight)) {
    css += `  --${key}: ${value};\n`;
  }

  css += `}\n\n`;

  // ダークモード
  css += `@media (prefers-color-scheme: dark) {\n`;
  css += `  :root {\n`;
  css += `    /* === Dark Theme === */\n`;

  for (const [key, value] of Object.entries(flatDark)) {
    css += `    --${key}: ${value};\n`;
  }

  css += `  }\n}\n\n`;

  // ダークモードクラス
  css += `[data-theme="dark"] {\n`;
  for (const [key, value] of Object.entries(flatDark)) {
    css += `  --${key}: ${value};\n`;
  }
  css += `}\n`;

  fs.writeFileSync(path.join(platformsDir, 'css-variables.css'), css);
  console.log('✅ Generated: platforms/css-variables.css');
}

/**
 * 2. Tailwind Config を生成
 */
function buildTailwindConfig() {
  const config = `/**
 * Tailwind Design Tokens
 * Auto-generated from tokens.json
 * DO NOT EDIT MANUALLY
 */

module.exports = {
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '${tokens.color.brand.primary.value}',
          secondary: '${tokens.color.brand.secondary.value}',
        },
        semantic: {
          success: '${tokens.color.semantic.success.value}',
          error: '${tokens.color.semantic.error.value}',
          warning: '${tokens.color.semantic.warning.value}',
          info: '${tokens.color.semantic.info.value}',
        },
        neutral: ${JSON.stringify(
          Object.entries(tokens.color.neutral).reduce((acc, [key, val]) => {
            acc[key] = val.value;
            return acc;
          }, {}),
          null,
          10
        )},
      },
      spacing: ${JSON.stringify(
        Object.entries(tokens.spacing).reduce((acc, [key, val]) => {
          acc[key] = val.value;
          return acc;
        }, {}),
        null,
        8
      )},
      fontSize: ${JSON.stringify(
        Object.entries(tokens.typography.fontSize).reduce((acc, [key, val]) => {
          acc[key] = val.value;
          return acc;
        }, {}),
        null,
        8
      )},
      fontWeight: ${JSON.stringify(
        Object.entries(tokens.typography.fontWeight).reduce((acc, [key, val]) => {
          acc[key] = val.value;
          return acc;
        }, {}),
        null,
        8
      )},
      borderRadius: ${JSON.stringify(
        Object.entries(tokens.borderRadius).reduce((acc, [key, val]) => {
          acc[key] = val.value;
          return acc;
        }, {}),
        null,
        8
      )},
      boxShadow: ${JSON.stringify(
        Object.entries(tokens.shadow).reduce((acc, [key, val]) => {
          acc[key] = val.value;
          return acc;
        }, {}),
        null,
        8
      )},
      transitionDuration: ${JSON.stringify(
        Object.entries(tokens.animation.duration).reduce((acc, [key, val]) => {
          acc[key] = val.value;
          return acc;
        }, {}),
        null,
        8
      )},
      transitionTimingFunction: ${JSON.stringify(
        Object.entries(tokens.animation.easing).reduce((acc, [key, val]) => {
          acc[key] = val.value;
          return acc;
        }, {}),
        null,
        8
      )},
    },
  },
};
`;

  fs.writeFileSync(path.join(platformsDir, 'tailwind-tokens.js'), config);
  console.log('✅ Generated: platforms/tailwind-tokens.js');
}

/**
 * 3. TypeScript 定義を生成
 */
function buildTypeScriptTheme() {
  const theme = `/**
 * Design Tokens - TypeScript Theme
 * Auto-generated from tokens.json
 * DO NOT EDIT MANUALLY
 */

export const tokens = {
  color: {
    brand: {
      primary: '${tokens.color.brand.primary.value}',
      secondary: '${tokens.color.brand.secondary.value}',
    },
    semantic: {
      success: '${tokens.color.semantic.success.value}',
      error: '${tokens.color.semantic.error.value}',
      warning: '${tokens.color.semantic.warning.value}',
      info: '${tokens.color.semantic.info.value}',
    },
    neutral: ${JSON.stringify(
      Object.entries(tokens.color.neutral).reduce((acc, [key, val]) => {
        acc[key] = val.value;
        return acc;
      }, {}),
      null,
      6
    )},
  },
  spacing: ${JSON.stringify(
    Object.entries(tokens.spacing).reduce((acc, [key, val]) => {
      acc[key] = val.value;
      return acc;
    }, {}),
    null,
    4
  )},
  typography: {
    fontFamily: {
      sans: '${tokens.typography.fontFamily.sans.value}',
      mono: '${tokens.typography.fontFamily.mono.value}',
    },
    fontSize: ${JSON.stringify(
      Object.entries(tokens.typography.fontSize).reduce((acc, [key, val]) => {
        acc[key] = val.value;
        return acc;
      }, {}),
      null,
      6
    )},
    fontWeight: ${JSON.stringify(
      Object.entries(tokens.typography.fontWeight).reduce((acc, [key, val]) => {
        acc[key] = val.value;
        return acc;
      }, {}),
      null,
      6
    )},
    lineHeight: ${JSON.stringify(
      Object.entries(tokens.typography.lineHeight).reduce((acc, [key, val]) => {
        acc[key] = val.value;
        return acc;
      }, {}),
      null,
      6
    )},
  },
  borderRadius: ${JSON.stringify(
    Object.entries(tokens.borderRadius).reduce((acc, [key, val]) => {
      acc[key] = val.value;
      return acc;
    }, {}),
    null,
    4
  )},
  shadow: ${JSON.stringify(
    Object.entries(tokens.shadow).reduce((acc, [key, val]) => {
      acc[key] = val.value;
      return acc;
    }, {}),
    null,
    4
  )},
  animation: {
    duration: ${JSON.stringify(
      Object.entries(tokens.animation.duration).reduce((acc, [key, val]) => {
        acc[key] = val.value;
        return acc;
      }, {}),
      null,
      6
    )},
    easing: ${JSON.stringify(
      Object.entries(tokens.animation.easing).reduce((acc, [key, val]) => {
        acc[key] = val.value;
        return acc;
      }, {}),
      null,
      6
    )},
  },
} as const;

export const lightTheme = ${JSON.stringify(lightTheme, null, 2)};

export const darkTheme = ${JSON.stringify(darkTheme, null, 2)};

export type Theme = typeof tokens;
`;

  fs.writeFileSync(path.join(platformsDir, 'theme.ts'), theme);
  console.log('✅ Generated: platforms/theme.ts');
}

/**
 * メイン実行
 */
function main() {
  console.log('🎨 Building design tokens...\n');

  buildCSSVariables();
  buildTailwindConfig();
  buildTypeScriptTheme();

  console.log('\n✨ Design tokens built successfully!');
  console.log('\nUsage:');
  console.log('  CSS:       import "./design-tokens/platforms/css-variables.css"');
  console.log('  Tailwind:  require("./design-tokens/platforms/tailwind-tokens")');
  console.log('  TypeScript: import { tokens } from "./design-tokens/platforms/theme"');
}

main();
