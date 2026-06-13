const fs = require('fs');
const path = require('path');
const axios = require('axios');
const { OpenAI } = require('openai');
const Groq = require('groq-sdk');

// Helper to download files locally for Whisper api sending
const downloadFile = async (url, destPath) => {
  const writer = fs.createWriteStream(destPath);
  const response = await axios({
    url,
    method: 'GET',
    responseType: 'stream',
  });
  response.data.pipe(writer);
  return new Promise((resolve, reject) => {
    writer.on('finish', resolve);
    writer.on('error', reject);
  });
};

const getAIClient = () => {
  if (process.env.GROQ_API_KEY) {
    return {
      type: 'groq',
      client: new Groq({ apiKey: process.env.GROQ_API_KEY }),
    };
  } else if (process.env.OPENAI_API_KEY) {
    return {
      type: 'openai',
      client: new OpenAI({ apiKey: process.env.OPENAI_API_KEY }),
    };
  }
  return null;
};

/**
 * Generate transcript for a given file URL (Cloudinary or local)
 */
const generateTranscript = async (fileUrl, isLocalPath = false) => {
  const ai = getAIClient();
  
  if (!ai) {
    // Mock Mode
    console.log('Using simulated transcript generator...');
    await new Promise((resolve) => setTimeout(resolve, 3000)); // Simulate AI lag
    
    return `[00:02] Client: Thank you for meeting with me today. I wanted to discuss my recent projects and get some feedback.
[00:15] Consultant: It is my pleasure. I reviewed the details you sent over. Overall, the direction looks very promising, but we need to refine the timelines.
[00:32] Client: Yes, the timeline has been a concern. We are struggling to align the backend deliveries with the frontend milestones.
[00:48] Consultant: I recommend we implement bi-weekly syncs and utilize automated testing pipelines. That will prevent integration bugs from piling up at the end of the sprint.
[01:10] Client: That makes a lot of sense. I will discuss this with the lead developer and set up the first sync.
[01:25] Consultant: Excellent. Also, don't forget to document the API contracts clearly before writing the code.
[01:42] Client: Understood. I will draft the Swagger files by this Friday. Thanks for the guidance!
[01:55] Consultant: Anytime. Let's touch base next week. Have a great day!`;
  }

  let filePath = fileUrl;
  let isTemp = false;

  try {
    // If not a local path, download it to temp folder
    if (!isLocalPath) {
      const tempDir = path.join(__dirname, '../uploads/temp');
      if (!fs.existsSync(tempDir)) {
        fs.mkdirSync(tempDir, { recursive: true });
      }
      const ext = path.extname(new URL(fileUrl).pathname) || '.mp3';
      filePath = path.join(tempDir, `temp-${Date.now()}${ext}`);
      console.log(`Downloading remote recording for transcription: ${fileUrl} -> ${filePath}`);
      await downloadFile(fileUrl, filePath);
      isTemp = true;
    }

    let transcriptText = '';

    if (ai.type === 'groq') {
      console.log('Sending audio to Groq Whisper...');
      const response = await ai.client.audio.transcriptions.create({
        file: fs.createReadStream(filePath),
        model: 'whisper-large-v3',
      });
      transcriptText = response.text;
    } else if (ai.type === 'openai') {
      console.log('Sending audio to OpenAI Whisper...');
      const response = await ai.client.audio.transcriptions.create({
        file: fs.createReadStream(filePath),
        model: 'whisper-1',
      });
      transcriptText = response.text;
    }

    // Clean up temp file
    if (isTemp && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    return transcriptText;
  } catch (error) {
    console.error('Transcription service error:', error);
    // Cleanup if error occurs
    if (isTemp && filePath && fs.existsSync(filePath)) {
      try {
        fs.unlinkSync(filePath);
      } catch (err) {}
    }
    throw new Error(`AI Transcription failed: ${error.message}`);
  }
};

/**
 * Generate summary with structured items (Key points, action items, recommendations, final notes)
 */
const generateSummary = async (transcriptText) => {
  const ai = getAIClient();

  if (!ai) {
    // Mock Mode
    console.log('Using simulated summary generator...');
    await new Promise((resolve) => setTimeout(resolve, 2000)); // Simulate AI lag
    
    return {
      keyPoints: [
        'Discussion of project feedback and timeline concerns.',
        'Misalignment identified between backend deliveries and frontend milestones.',
        'Importance of API contract documentation highlighted.'
      ],
      recommendations: [
        'Establish bi-weekly syncs between frontend and backend teams.',
        'Adopt Swagger/OpenAPI specifications for API contract design prior to coding.'
      ],
      actionItems: [
        'Client to discuss bi-weekly sync proposal with the lead developer.',
        'Client to draft Swagger definition files for review by Friday.'
      ],
      finalNotes: 'The consultation was productive, addressing critical alignment bottlenecks. Implementing the syncs and API contracts should streamline upcoming milestone deliveries.'
    };
  }

  const prompt = `Analyze the following consultation transcript:
"${transcriptText}"

Provide a structured summary in JSON format. The response must be a valid JSON object matching the following structure:
{
  "keyPoints": ["point 1", "point 2", ...],
  "recommendations": ["recommendation 1", "recommendation 2", ...],
  "actionItems": ["action item 1", "action item 2", ...],
  "finalNotes": "A paragraph summarizing the final notes and next steps."
}

Ensure the output is ONLY valid JSON. Do not include markdown formatting tags (like \`\`\`json), no trailing commas, and no introductory or concluding text.`;

  try {
    let rawContent = '';

    if (ai.type === 'groq') {
      console.log('Requesting summary from Groq Llama...');
      const response = await ai.client.chat.completions.create({
        messages: [{ role: 'user', content: prompt }],
        model: 'llama3-8b-8192',
        temperature: 0.3,
      });
      rawContent = response.choices[0].message.content;
    } else if (ai.type === 'openai') {
      console.log('Requesting summary from OpenAI GPT...');
      const response = await ai.client.chat.completions.create({
        messages: [{ role: 'user', content: prompt }],
        model: 'gpt-4o-mini',
        temperature: 0.3,
      });
      rawContent = response.choices[0].message.content;
    }

    console.log('Raw AI summary output:', rawContent);

    // Clean up JSON format if LLM outputs markdown fences
    let jsonString = rawContent.trim();
    if (jsonString.startsWith('```')) {
      jsonString = jsonString.replace(/^```json/, '').replace(/^```/, '').replace(/```$/, '').trim();
    }

    // Try parsing
    try {
      const parsed = JSON.parse(jsonString);
      return {
        keyPoints: Array.isArray(parsed.keyPoints) ? parsed.keyPoints : [],
        recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations : [],
        actionItems: Array.isArray(parsed.actionItems) ? parsed.actionItems : [],
        finalNotes: typeof parsed.finalNotes === 'string' ? parsed.finalNotes : 'Summary generated successfully.',
      };
    } catch (parseError) {
      console.warn('JSON parsing failed. Extracting text fallback.', parseError);
      
      // Fallback parser if JSON parse fails
      return {
        keyPoints: ['Failed to parse JSON. Raw summary output below.'],
        recommendations: [],
        actionItems: [],
        finalNotes: rawContent,
      };
    }
  } catch (error) {
    console.error('Summary service error:', error);
    throw new Error(`AI Summary generation failed: ${error.message}`);
  }
};

module.exports = {
  generateTranscript,
  generateSummary,
};
