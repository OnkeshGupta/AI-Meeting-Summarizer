const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});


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
        model: 'gpt-4o-mini', 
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
        temperature: 0.3, 
        response_format: { type: 'json_object' }, 
      });

      const content = response.choices[0].message.content;
      
      const parsed = JSON.parse(content);
      
      return {
        summary: parsed.summary || 'Summary could not be generated.',
        keyPoints: Array.isArray(parsed.keyPoints) ? parsed.keyPoints : [],
        actionItems: Array.isArray(parsed.actionItems) ? parsed.actionItems : [],
        decisions: Array.isArray(parsed.decisions) ? parsed.decisions : [],
      };

    } catch (error) {
      console.error(`OpenAI attempt ${attempt + 1} failed:`, error.message);
      
      if (attempt === retries) {
        console.log('Using mock summarization fallback due to OpenAI API failure.');
        return {
          summary: "This is an auto-generated mock summary. The AI processing failed or API key was missing, but the system provided this fallback. The meeting likely covered routine updates based on the transcript length.",
          keyPoints: ["Discussed project status and timelines", "Reviewed action items from previous week", "Aligned on next steps"],
          actionItems: [
            { task: "Resolve OpenAI API integration issues", assignee: "Engineering", priority: "high" },
            { task: "Review transcript manually for accurate details", assignee: "Unassigned", priority: "medium" }
          ],
          decisions: ["Fallback mock system will be used until AI is restored"]
        };
      }
      
      await new Promise(resolve => setTimeout(resolve, 1000 * (attempt + 1)));
    }
  }
};

module.exports = { summarizeMeeting };