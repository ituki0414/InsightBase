/**
 * Claude 3.7 Sonnet vs GPT-5 mini
 * レビュー分析精度比較テスト
 */

import OpenAI from 'openai';
import Anthropic from '@anthropic-ai/sdk';

// テスト用の日本語レビューサンプル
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
- 「まあまあ」「そこそこ」「値段相応」などの微妙な表現も正確に評価してください`;

async function testClaude() {
  console.log('🤖 Claude 3.7 Sonnet テスト開始...\n');

  const anthropic = new Anthropic({
    apiKey: process.env.ANTHROPIC_API_KEY,
  });

  const startTime = Date.now();

  const message = await anthropic.messages.create({
    model: 'claude-3-7-sonnet-20250219',
    max_tokens: 2000,
    temperature: 0.3,
    messages: [
      {
        role: 'user',
        content: prompt,
      },
    ],
  });

  const responseTime = Date.now() - startTime;

  const responseText = message.content
    .filter((block) => block.type === 'text')
    .map((block: any) => block.text)
    .join('');

  const jsonMatch = responseText.match(/```json\n([\s\S]*?)\n```/);
  const result = jsonMatch ? JSON.parse(jsonMatch[1]) : JSON.parse(responseText);

  console.log('✅ Claude 3.7 Sonnet 結果:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📊 6評価軸スコア:');
  console.log(`  - 味・品質: ${result.scores.taste_quality}/100`);
  console.log(`  - サービス: ${result.scores.service}/100`);
  console.log(`  - 雰囲気: ${result.scores.atmosphere}/100`);
  console.log(`  - 清潔さ: ${result.scores.cleanliness}/100`);
  console.log(`  - コスパ: ${result.scores.value_for_money}/100`);
  console.log(`  - 立地: ${result.scores.location_accessibility}/100`);
  console.log('\n💪 強み:');
  result.summary.strengths.forEach((s: string) => console.log(`  - ${s}`));
  console.log('\n⚠️  弱点:');
  result.summary.weaknesses.forEach((w: string) => console.log(`  - ${w}`));
  console.log(`\n💭 総合印象: ${result.summary.overall_impression}`);
  console.log(`\n⏱️  処理時間: ${responseTime}ms`);
  console.log(`💰 トークン使用量: Input ${message.usage.input_tokens}, Output ${message.usage.output_tokens}`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n');

  return result;
}

async function testGPT5Mini() {
  console.log('🤖 GPT-5 mini テスト開始...\n');

  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });

  const startTime = Date.now();

  const completion = await openai.chat.completions.create({
    model: 'gpt-5-mini',
    max_completion_tokens: 2000,
    messages: [
      {
        role: 'user',
        content: prompt,
      },
    ],
    response_format: { type: 'json_object' },
  });

  const responseTime = Date.now() - startTime;

  const responseText = completion.choices[0]?.message?.content || '{}';
  const jsonMatch = responseText.match(/```json\n([\s\S]*?)\n```/);
  const result = jsonMatch ? JSON.parse(jsonMatch[1]) : JSON.parse(responseText);

  console.log('✅ GPT-5 mini 結果:');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('📊 6評価軸スコア:');
  console.log(`  - 味・品質: ${result.scores.taste_quality}/100`);
  console.log(`  - サービス: ${result.scores.service}/100`);
  console.log(`  - 雰囲気: ${result.scores.atmosphere}/100`);
  console.log(`  - 清潔さ: ${result.scores.cleanliness}/100`);
  console.log(`  - コスパ: ${result.scores.value_for_money}/100`);
  console.log(`  - 立地: ${result.scores.location_accessibility}/100`);
  console.log('\n💪 強み:');
  result.summary.strengths.forEach((s: string) => console.log(`  - ${s}`));
  console.log('\n⚠️  弱点:');
  result.summary.weaknesses.forEach((w: string) => console.log(`  - ${w}`));
  console.log(`\n💭 総合印象: ${result.summary.overall_impression}`);
  console.log(`\n⏱️  処理時間: ${responseTime}ms`);
  console.log(`💰 トークン使用量: Input ${completion.usage?.prompt_tokens}, Output ${completion.usage?.completion_tokens}`);
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n');

  return result;
}

function compareResults(claudeResult: any, gptResult: any) {
  console.log('📊 比較分析結果');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

  console.log('\n🎯 スコア差異:');
  const scoreDiffs = {
    taste_quality: Math.abs(claudeResult.scores.taste_quality - gptResult.scores.taste_quality),
    service: Math.abs(claudeResult.scores.service - gptResult.scores.service),
    atmosphere: Math.abs(claudeResult.scores.atmosphere - gptResult.scores.atmosphere),
    cleanliness: Math.abs(claudeResult.scores.cleanliness - gptResult.scores.cleanliness),
    value_for_money: Math.abs(claudeResult.scores.value_for_money - gptResult.scores.value_for_money),
    location_accessibility: Math.abs(claudeResult.scores.location_accessibility - gptResult.scores.location_accessibility),
  };

  Object.entries(scoreDiffs).forEach(([key, diff]) => {
    const label = {
      taste_quality: '味・品質',
      service: 'サービス',
      atmosphere: '雰囲気',
      cleanliness: '清潔さ',
      value_for_money: 'コスパ',
      location_accessibility: '立地',
    }[key];
    console.log(`  - ${label}: ${diff}点差 ${diff > 10 ? '⚠️  大きな差' : '✅ 小さな差'}`);
  });

  const avgDiff = Object.values(scoreDiffs).reduce((sum, diff) => sum + diff, 0) / 6;
  console.log(`\n平均スコア差: ${avgDiff.toFixed(1)}点`);

  console.log('\n🔍 注目ポイント:');
  console.log('  - 「まあまあ」「そこそこ」の微妙な表現の評価');
  console.log('  - 「値段相応」の暗黙的な不満の検出');
  console.log('  - 弱点検出の具体性');

  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

  if (avgDiff < 5) {
    console.log('✅ 結論: 両モデルの精度はほぼ同等です (平均差5点未満)');
    console.log('💰 推奨: GPT-5 miniを使用 (50%コスト削減)');
  } else if (avgDiff < 10) {
    console.log('⚠️  結論: 両モデルに若干の差があります (平均差5-10点)');
    console.log('💡 推奨: 用途に応じて選択 (コスト重視ならGPT-5 mini、精度重視ならClaude)');
  } else {
    console.log('❌ 結論: 両モデルに大きな差があります (平均差10点以上)');
    console.log('🔍 推奨: Claude 3.7 Sonnetを維持');
  }
}

async function main() {
  console.log('🧪 Claude 3.7 Sonnet vs GPT-5 mini 精度比較テスト');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  console.log('📝 テストレビュー:');
  testReviews.forEach((r) => console.log(`  - ⭐${r.rating} ${r.author_name}: ${r.text.slice(0, 30)}...`));
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n\n');

  try {
    const [claudeResult, gptResult] = await Promise.all([testClaude(), testGPT5Mini()]);

    compareResults(claudeResult, gptResult);
  } catch (error) {
    console.error('❌ エラー発生:', error);
    if (error instanceof Error) {
      console.error('エラー詳細:', error.message);
    }
  }
}

main();
