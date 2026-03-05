// services/openaiService.js
// Handles all OpenAI API interactions for meeting summarization

const OpenAI = require('openai');

// Initialize OpenAI client (reads OPENAI_API_KEY from env)
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
  baseURL: "https://openrouter.ai/api/v1",
});

/**
 * Generate a structured meeting summary using GPT-4
 * Returns: summary, keyPoints, actionItems, decisions
 */
const summarizeMeeting = async (transcript, retries = 2) => {
  const prompt = `You are an expert meeting analyst. Analyze the following meeting transcript and provide a structured summary.

TRANSCRIPT:
${transcript}

Respond ONLY with valid JSON in this exact format (no markdown, no code blocks):
{
  "summary": "A concise 2-3 paragraph executive summary of the meeting",
  "keyPoints": [
    "Key discussion point 1",
    "Key discussion point 2",
    "Key discussion point 3"
  ],
  "actionItems": [
    {
      "task": "Specific action item description",
      "assignee": "Person responsible or 'Team' if unspecified",
      "priority": "high|medium|low"
    }
  ],
  "decisions": [
    "Important decision that was made",
    "Another decision"
  ]
}

Rules:
- Extract only what is explicitly mentioned in the transcript
- Keep the summary factual and professional
- List at least 3 key points if possible
- Only include real action items with clear tasks
- Priority should be inferred from context (deadlines, urgency language)`;

  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const response = await openai.chat.completions.create({
        model: 'openrouter/auto', // Cost-efficient, fast model
        messages: [
          {
            role: 'system',
            content: 'You are a professional meeting analyst. Always respond with valid JSON only.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        max_tokens: 2000,
        temperature: 0.3, // Low temperature for consistent, factual output
        response_format: { type: 'json_object' }, // Force JSON response
      });

      const content = response.choices[0].message.content;
      
      // Parse and validate the JSON response
      const parsed = JSON.parse(content);
      
      // Ensure all required fields exist with fallbacks
      return {
        summary: parsed.summary || 'Summary could not be generated.',
        keyPoints: Array.isArray(parsed.keyPoints) ? parsed.keyPoints : [],
        actionItems: Array.isArray(parsed.actionItems) ? parsed.actionItems : [],
        decisions: Array.isArray(parsed.decisions) ? parsed.decisions : [],
      };

    } catch (error) {
      console.error(`OpenAI attempt ${attempt + 1} failed:`, error.message);
      
      // If this was the last retry, throw the error
      if (attempt === retries) {
        if (error.code === 'insufficient_quota') {
          throw new Error('OpenAI API quota exceeded. Please check your billing.');
        }
        if (error.status === 429) {
          throw new Error('OpenAI rate limit reached. Please try again in a moment.');
        }
        throw new Error(`AI processing failed after ${retries + 1} attempts: ${error.message}`);
      }
      
      // Wait before retrying (exponential backoff)
      await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)));
    }
  }
};

module.exports = { summarizeMeeting };