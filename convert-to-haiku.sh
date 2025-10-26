#!/bin/bash

# reviews.route.ts - already started, complete it
sed -i '' 's/gpt-5-mini/claude-haiku-4-5-20251001/g' app/api/analyze/reviews/route.ts
sed -i '' 's/max_completion_tokens/max_tokens/g' app/api/analyze/reviews/route.ts
sed -i '' 's/const completion = await openai.chat.completions.create/const message = await anthropic.messages.create/g' app/api/analyze/reviews/route.ts
sed -i '' 's/response_format: { type: '\''json_object'\'' },//g' app/api/analyze/reviews/route.ts
sed -i '' 's/const responseText = completion.choices\[0\]?.message?.content || '\''{}'\'';/const responseText = message.content.filter((block) => block.type === '\''text'\'').map((block: any) => block.text).join('\'\'');/g' app/api/analyze/reviews/route.ts
sed -i '' 's/model: '\''gpt-5-mini'\''/model: '\''claude-haiku-4-5-20251001'\''/g' app/api/analyze/reviews/route.ts
sed -i '' 's/tokens_used: completion.usage/tokens_used: message.usage/g' app/api/analyze/reviews/route.ts

# sentiment.route.ts
sed -i '' 's/import OpenAI from '\''openai'\''/import Anthropic from '\''@anthropic-ai\/sdk'\''/g' app/api/analyze/sentiment/route.ts
sed -i '' 's/const openai = new OpenAI/const anthropic = new Anthropic/g' app/api/analyze/sentiment/route.ts
sed -i '' 's/apiKey: process.env.OPENAI_API_KEY/apiKey: process.env.ANTHROPIC_API_KEY/g' app/api/analyze/sentiment/route.ts
sed -i '' 's/GPT-5 mini/Claude Haiku 4.5/g' app/api/analyze/sentiment/route.ts
sed -i '' 's/~¥0.25/~¥0.17/g' app/api/analyze/sentiment/route.ts
sed -i '' 's/gpt-5-mini/claude-haiku-4-5-20251001/g' app/api/analyze/sentiment/route.ts
sed -i '' 's/max_completion_tokens/max_tokens/g' app/api/analyze/sentiment/route.ts
sed -i '' 's/const completion = await openai.chat.completions.create/const message = await anthropic.messages.create/g' app/api/analyze/sentiment/route.ts
sed -i '' 's/response_format: { type: '\''json_object'\'' },//g' app/api/analyze/sentiment/route.ts
sed -i '' 's/const responseText = completion.choices\[0\]?.message?.content || '\''{}'\'';/const responseText = message.content.filter((block) => block.type === '\''text'\'').map((block: any) => block.text).join('\'\'');/g' app/api/analyze/sentiment/route.ts

# timeseries.route.ts
sed -i '' 's/import OpenAI from '\''openai'\''/import Anthropic from '\''@anthropic-ai\/sdk'\''/g' app/api/analyze/timeseries/route.ts
sed -i '' 's/const openai = new OpenAI/const anthropic = new Anthropic/g' app/api/analyze/timeseries/route.ts
sed -i '' 's/apiKey: process.env.OPENAI_API_KEY/apiKey: process.env.ANTHROPIC_API_KEY/g' app/api/analyze/timeseries/route.ts
sed -i '' 's/GPT-5 mini/Claude Haiku 4.5/g' app/api/analyze/timeseries/route.ts
sed -i '' 's/~¥1.80/~¥1.20/g' app/api/analyze/timeseries/route.ts
sed -i '' 's/gpt-5-mini/claude-haiku-4-5-20251001/g' app/api/analyze/timeseries/route.ts
sed -i '' 's/max_completion_tokens/max_tokens/g' app/api/analyze/timeseries/route.ts
sed -i '' 's/const completion = await openai.chat.completions.create/const message = await anthropic.messages.create/g' app/api/analyze/timeseries/route.ts
sed -i '' 's/response_format: { type: '\''json_object'\'' },//g' app/api/analyze/timeseries/route.ts
sed -i '' 's/const responseText = completion.choices\[0\]?.message?.content || '\''{}'\'';/const responseText = message.content.filter((block) => block.type === '\''text'\'').map((block: any) => block.text).join('\'\'');/g' app/api/analyze/timeseries/route.ts

# improvements.route.ts
sed -i '' 's/import OpenAI from '\''openai'\''/import Anthropic from '\''@anthropic-ai\/sdk'\''/g' app/api/analyze/improvements/route.ts
sed -i '' 's/const openai = new OpenAI/const anthropic = new Anthropic/g' app/api/analyze/improvements/route.ts
sed -i '' 's/apiKey: process.env.OPENAI_API_KEY/apiKey: process.env.ANTHROPIC_API_KEY/g' app/api/analyze/improvements/route.ts
sed -i '' 's/GPT-5 mini/Claude Haiku 4.5/g' app/api/analyze/improvements/route.ts
sed -i '' 's/~¥2.34/~¥1.56/g' app/api/analyze/improvements/route.ts
sed -i '' 's/gpt-5-mini/claude-haiku-4-5-20251001/g' app/api/analyze/improvements/route.ts
sed -i '' 's/max_completion_tokens/max_tokens/g' app/api/analyze/improvements/route.ts
sed -i '' 's/const completion = await openai.chat.completions.create/const message = await anthropic.messages.create/g' app/api/analyze/improvements/route.ts
sed -i '' 's/response_format: { type: '\''json_object'\'' },//g' app/api/analyze/improvements/route.ts
sed -i '' 's/const responseText = completion.choices\[0\]?.message?.content || '\''{}'\'';/const responseText = message.content.filter((block) => block.type === '\''text'\'').map((block: any) => block.text).join('\'\'');/g' app/api/analyze/improvements/route.ts

echo "✅ All files converted to Claude Haiku 4.5"
