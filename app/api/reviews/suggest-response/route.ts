// app/api/reviews/suggest-response/route.ts - AI Review Response Suggestions

import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

interface Review {
  author_name: string;
  rating: number;
  text: string;
  time: number;
}

interface SuggestResponseRequest {
  review: Review;
  store_name: string;
  tone?: 'professional' | 'friendly' | 'casual';
  language?: 'ja' | 'en';
}

export async function POST(request: NextRequest) {
  try {
    const { review, store_name, tone = 'professional', language = 'ja' }: SuggestResponseRequest = await request.json();

    if (!review || !review.text) {
      return NextResponse.json(
        { error: 'Review text is required' },
        { status: 400 }
      );
    }

    // トーンの説明
    const toneDescriptions = {
      professional: '丁寧で礼儀正しく、ビジネスライクな表現',
      friendly: '親しみやすく温かい雰囲気で、個人的な繋がりを感じさせる表現',
      casual: 'フレンドリーでくだけた、カジュアルな表現'
    };

    const toneDescription = toneDescriptions[tone] || toneDescriptions.professional;

    // プロンプト作成
    const prompt = `あなたは「${store_name}」の顧客対応担当者です。以下のGoogleレビューに対する返信文を作成してください。

レビュー情報:
- 投稿者: ${review.author_name}
- 評価: ${review.rating}⭐
- 内容: ${review.text}

返信文の要件:
1. トーン: ${toneDescription}
2. 言語: ${language === 'ja' ? '日本語' : '英語'}
3. 長さ: 2-4文程度（簡潔に）
4. 内容:
   ${review.rating >= 4
     ? '- 感謝の気持ちを表現\n   - 具体的なポジティブコメントに言及\n   - 今後も利用してもらえるよう促す'
     : '- 謝罪と共感を示す\n   - 改善への取り組みを伝える\n   - 再来店を促す前向きなメッセージ'
   }

以下のJSON形式で3つの異なるバリエーションを返してください:
\`\`\`json
{
  "responses": [
    {
      "text": "返信文1",
      "style": "スタイルの説明（例: 感謝重視、改善強調など）",
      "word_count": 文字数
    },
    {
      "text": "返信文2",
      "style": "スタイルの説明",
      "word_count": 文字数
    },
    {
      "text": "返信文3",
      "style": "スタイルの説明",
      "word_count": 文字数
    }
  ],
  "key_points": ["レビューから抽出した重要ポイント1", "ポイント2", "ポイント3"],
  "sentiment": "positive" | "neutral" | "negative"
}
\`\`\``;

    // AI生成
    const message = await anthropic.messages.create({
      model: 'claude-3-7-sonnet-20250219',
      max_tokens: 2000,
      temperature: 0.7,
      messages: [{ role: 'user', content: prompt }],
    });

    const responseText = message.content
      .filter((block) => block.type === 'text')
      .map((block) => (block as any).text)
      .join('');

    // JSONを抽出
    const jsonMatch = responseText.match(/```json\n([\s\S]*?)\n```/);
    const result = jsonMatch ? JSON.parse(jsonMatch[1]) : JSON.parse(responseText);

    return NextResponse.json({
      success: true,
      review_id: `${review.author_name}_${review.time}`,
      store_name,
      ...result,
    });
  } catch (error) {
    console.error('Response suggestion error:', error);
    return NextResponse.json(
      {
        error: 'Failed to generate response suggestions',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
}
