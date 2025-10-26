/**
 * 🧪 3モデル徹底比較テスト
 * Claude 3.7 Sonnet vs GPT-5 mini vs Claude Haiku 4.5
 *
 * 評価項目:
 * 1. 日本語の微妙なニュアンス理解 (「まあまあ」「そこそこ」「値段相応」)
 * 2. 6評価軸スコアリング精度
 * 3. 弱点検出の具体性
 * 4. 処理速度
 * 5. コスト効率
 */

import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';

// テスト用の日本語レビューサンプル (微妙なニュアンスを含む)
const testReviews = [
  {
    rating: 5,
    author_name: '田中太郎',
    text: '雰囲気が最高でした。料理も美味しく、特にパスタが絶品。ただ、値段はやや高めかなと思いました。でも、それだけの価値はあります。',
    relative_time_description: '1週間前',
  },
  {
    rating: 3,
    author_name: '佐藤花子',
    text: 'まあまあ普通です。可もなく不可もなく。接客はそこそこでした。料理は値段相応という感じ。',
    relative_time_description: '2週間前',
  },
  {
    rating: 2,
    author_name: '山田次郎',
    text: '期待外れでした。店内が狭くてうるさい。料理も冷めていて残念。スタッフの対応も不親切でした。二度と行きません。',
    relative_time_description: '3週間前',
  },
  {
    rating: 4,
    author_name: '鈴木一郎',
    text: '駅から近くて便利。清潔感があって居心地がいい。味もそこそこ良かったです。またリピートしたいと思います。',
    relative_time_description: '1ヶ月前',
  },
];

const storeName = 'テストレストラン';

// レビューテキストを結合
const reviewTexts = testReviews
  .map((review, index) => {
    return `【レビュー${index + 1}】
評価: ${review.rating}/5
投稿者: ${review.author_name}
投稿日: ${review.relative_time_description}
内容: ${review.text}
---`;
  })
  .join('\n\n');

const prompt = `あなたはレストラン・店舗のレビュー分析の専門家です。
以下の店舗「${storeName}」のレビューを分析し、6つの評価軸でスコアリングしてください。

# レビュー内容
${reviewTexts}

# 分析タスク
上記のレビューを以下の6つの評価軸で分析し、それぞれ0〜100点でスコアリングしてください:

1. **味・品質 (taste_quality)**: 料理の味、食材の質、メニューの魅力
2. **サービス (service)**: 接客態度、オーダー対応、スタッフの親切さ
3. **雰囲気 (atmosphere)**: 店内の装飾、音楽、落ち着き具合、居心地
4. **清潔さ (cleanliness)**: 店内の清掃状態、トイレの清潔さ、テーブル・食器の清潔感
5. **コスパ (value_for_money)**: 価格に対する満足度、量と質のバランス
6. **立地・アクセス (location_accessibility)**: 駅からの距離、駐車場、見つけやすさ

# 出力形式
必ず以下のJSON形式で返答してください。スコアは整数で0〜100の範囲です:

\`\`\`json
{
  "scores": {
    "taste_quality": 85,
    "service": 78,
    "atmosphere": 82,
    "cleanliness": 90,
    "value_for_money": 75,
    "location_accessibility": 80
  },
  "summary": {
    "strengths": ["最も高評価な点を3つ箇条書き"],
    "weaknesses": ["改善点を3つ箇条書き"],
    "overall_impression": "全体的な印象を2-3文で"
  },
  "review_count": ${testReviews.length},
  "average_rating": ${testReviews.reduce((sum, r) => sum + r.rating, 0) / testReviews.length}
}
\`\`\`

注意:
- レビューに言及されていない評価軸は、平均的な60点を基準としてください
- ポジティブな表現が多い軸は高得点、ネガティブな表現が多い軸は低得点にしてください
- 数値は必ず整数で返してください
- **「まあまあ」「そこそこ」「値段相応」などの微妙な表現も正確に評価してください**
- **暗黙的な不満や期待値も考慮してください**`;

interface ModelResult {
  model: string;
  scores: any;
  summary: any;
  responseTime: number;
  tokensUsed: { input: number; output: number };
  cost: number;
}

async function testClaudeSonnet(): Promise<ModelResult> {
  console.log('🤖 Claude 3.7 Sonnet テスト開始...\n');

  const anthropic = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  });

  const startTime = Date.now();

  const message = await anthropic.messages.create({
    model: 'claude-3-7-sonnet-20250219',
    max_tokens: 2000,
    temperature: 0.3,
    messages: [{ role: 'user', content: prompt }],
  });

  const responseTime = Date.now() - startTime;

  const responseText = message.content
    .filter((block) => block.type === 'text')
    .map((block: any) => block.text)
    .join('');

  const jsonMatch = responseText.match(/```json\n([\s\S]*?)\n```/);
  const result = jsonMatch ? JSON.parse(jsonMatch[1]) : JSON.parse(responseText);

  // コスト計算 (Claude 3.7 Sonnet: $3/M input, $15/M output)
  const cost = (message.usage.input_tokens / 1_000_000) * 3 +
               (message.usage.output_tokens / 1_000_000) * 15;

  console.log('✅ Claude 3.7 Sonnet 完了\n');

  return {
    model: 'Claude 3.7 Sonnet',
    scores: result.scores,
    summary: result.summary,
    responseTime,
    tokensUsed: {
      input: message.usage.input_tokens,
      output: message.usage.output_tokens,
    },
    cost: cost * 150, // USD to JPY
  };
}

async function testGPT5Mini(): Promise<ModelResult> {
  console.log('🤖 GPT-5 mini テスト開始...\n');

  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });

  const startTime = Date.now();

  const completion = await openai.chat.completions.create({
    model: 'gpt-5-mini',
    max_completion_tokens: 2000,
    messages: [{ role: 'user', content: prompt }],
    response_format: { type: 'json_object' },
  });

  const responseTime = Date.now() - startTime;

  const responseText = completion.choices[0]?.message?.content || '{}';
  const jsonMatch = responseText.match(/```json\n([\s\S]*?)\n```/);
  const result = jsonMatch ? JSON.parse(jsonMatch[1]) : JSON.parse(responseText);

  // コスト計算 (GPT-5 mini: $0.25/M input, $2/M output)
  const cost = ((completion.usage?.prompt_tokens || 0) / 1_000_000) * 0.25 +
               ((completion.usage?.completion_tokens || 0) / 1_000_000) * 2;

  console.log('✅ GPT-5 mini 完了\n');

  return {
    model: 'GPT-5 mini',
    scores: result.scores,
    summary: result.summary,
    responseTime,
    tokensUsed: {
      input: completion.usage?.prompt_tokens || 0,
      output: completion.usage?.completion_tokens || 0,
    },
    cost: cost * 150, // USD to JPY
  };
}

async function testClaudeHaiku(): Promise<ModelResult> {
  console.log('🤖 Claude Haiku 4.5 テスト開始...\n');

  const anthropic = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  });

  const startTime = Date.now();

  const message = await anthropic.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 2000,
    temperature: 0.3,
    messages: [{ role: 'user', content: prompt }],
  });

  const responseTime = Date.now() - startTime;

  const responseText = message.content
    .filter((block) => block.type === 'text')
    .map((block: any) => block.text)
    .join('');

  const jsonMatch = responseText.match(/```json\n([\s\S]*?)\n```/);
  const result = jsonMatch ? JSON.parse(jsonMatch[1]) : JSON.parse(responseText);

  // コスト計算 (Claude Haiku 4.5: $1/M input, $5/M output)
  const cost = (message.usage.input_tokens / 1_000_000) * 1 +
               (message.usage.output_tokens / 1_000_000) * 5;

  console.log('✅ Claude Haiku 4.5 完了\n');

  return {
    model: 'Claude Haiku 4.5',
    scores: result.scores,
    summary: result.summary,
    responseTime,
    tokensUsed: {
      input: message.usage.input_tokens,
      output: message.usage.output_tokens,
    },
    cost: cost * 150, // USD to JPY
  };
}

function displayResults(results: ModelResult[]) {
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📊 3モデル徹底比較結果');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  // スコア比較表
  console.log('🎯 6評価軸スコア比較:\n');
  console.log('評価軸                 | Claude 3.7 | GPT-5 mini | Haiku 4.5');
  console.log('---------------------|-----------|-----------|----------');

  const axes = [
    { key: 'taste_quality', label: '味・品質            ' },
    { key: 'service', label: 'サービス            ' },
    { key: 'atmosphere', label: '雰囲気              ' },
    { key: 'cleanliness', label: '清潔さ              ' },
    { key: 'value_for_money', label: 'コスパ              ' },
    { key: 'location_accessibility', label: '立地・アクセス      ' },
  ];

  axes.forEach(({ key, label }) => {
    const scores = results.map(r => r.scores[key]);
    const maxScore = Math.max(...scores);
    const row = `${label} | ${scores.map((s, i) =>
      `${s.toString().padStart(3)}${s === maxScore ? '🏆' : '  '}`
    ).join(' | ')}`;
    console.log(row);
  });

  // 平均スコア
  console.log('\n平均スコア:');
  results.forEach(r => {
    const avg = Object.values(r.scores).reduce((sum: number, score) => sum + (score as number), 0) / 6;
    console.log(`  ${r.model}: ${avg.toFixed(1)}点`);
  });

  // 弱点検出の比較
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('⚠️  弱点検出の具体性:\n');
  results.forEach(r => {
    console.log(`【${r.model}】`);
    r.summary.weaknesses.forEach((w: string) => console.log(`  - ${w}`));
    console.log('');
  });

  // パフォーマンス比較
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('⚡ パフォーマンス比較:\n');
  console.log('モデル               | 処理時間    | Input | Output | コスト');
  console.log('---------------------|-----------|-------|--------|--------');

  const fastestTime = Math.min(...results.map(r => r.responseTime));
  const cheapestCost = Math.min(...results.map(r => r.cost));

  results.forEach(r => {
    const timeStr = `${(r.responseTime / 1000).toFixed(1)}s${r.responseTime === fastestTime ? '🏆' : '  '}`;
    const costStr = `¥${r.cost.toFixed(2)}${r.cost === cheapestCost ? '🏆' : ''}`;
    console.log(`${r.model.padEnd(20)} | ${timeStr.padEnd(11)} | ${r.tokensUsed.input.toString().padStart(5)} | ${r.tokensUsed.output.toString().padStart(6)} | ${costStr}`);
  });

  // 日本語ニュアンス理解の評価
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🇯🇵 日本語ニュアンス理解の評価:\n');
  console.log('「まあまあ普通」「そこそこ」「値段相応」の評価:');
  results.forEach(r => {
    console.log(`\n【${r.model}】`);
    console.log(`  サービス: ${r.scores.service}/100`);
    console.log(`  コスパ: ${r.scores.value_for_money}/100`);
    console.log(`  → ${r.summary.overall_impression.slice(0, 80)}...`);
  });

  // 総合評価
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🏆 総合評価:\n');

  const avgScores = results.map(r => ({
    model: r.model,
    avgScore: Object.values(r.scores).reduce((sum: number, score) => sum + (score as number), 0) / 6,
    speed: r.responseTime,
    cost: r.cost,
  }));

  avgScores.forEach((r, i) => {
    const speedRank = results.filter(x => x.responseTime < r.speed).length + 1;
    const costRank = results.filter(x => x.cost < r.cost).length + 1;
    const scoreRank = avgScores.filter(x => x.avgScore > r.avgScore).length + 1;

    console.log(`${i + 1}. ${r.model}`);
    console.log(`   精度: ${scoreRank}位 (${r.avgScore.toFixed(1)}点)`);
    console.log(`   速度: ${speedRank}位 (${(r.speed / 1000).toFixed(1)}秒)`);
    console.log(`   コスト: ${costRank}位 (¥${r.cost.toFixed(2)})`);
    console.log('');
  });

  // 推奨
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('💡 推奨モデル:\n');

  const bestCost = results.reduce((min, r) => r.cost < min.cost ? r : min);
  const bestSpeed = results.reduce((min, r) => r.responseTime < min.responseTime ? r : min);
  const bestAccuracy = results.reduce((max, r) => {
    const avgR = Object.values(r.scores).reduce((sum: number, score) => sum + (score as number), 0) / 6;
    const avgMax = Object.values(max.scores).reduce((sum: number, score) => sum + (score as number), 0) / 6;
    return avgR > avgMax ? r : max;
  });

  console.log(`🏆 最高精度: ${bestAccuracy.model}`);
  console.log(`⚡ 最高速度: ${bestSpeed.model}`);
  console.log(`💰 最低コスト: ${bestCost.model}`);

  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
}

async function main() {
  console.log('🧪 3モデル徹底比較テスト');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  console.log('📝 テストレビュー (日本語ニュアンステスト):');
  testReviews.forEach((r) => console.log(`  ⭐${r.rating} ${r.author_name}: ${r.text.slice(0, 40)}...`));
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  try {
    const results = await Promise.all([
      testClaudeSonnet(),
      testGPT5Mini(),
      testClaudeHaiku(),
    ]);

    displayResults(results);
  } catch (error) {
    console.error('❌ エラー発生:', error);
    if (error instanceof Error) {
      console.error('エラー詳細:', error.message);
    }
  }
}

main();
