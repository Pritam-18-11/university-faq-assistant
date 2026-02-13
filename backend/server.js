// ============================================
// UNIVERSITY FAQ ASSISTANT - BACKEND SERVER
// ============================================

// Load environment variables from .env file
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors()); // Allow requests from frontend
app.use(express.json()); // Parse JSON request bodies
app.use(express.static(path.join(__dirname, '../frontend'))); // Serve frontend files

// Load university data from JSON file
let universityData;
try {
  const dataPath = path.join(__dirname, 'universityData.json');
  const rawData = fs.readFileSync(dataPath, 'utf8');
  universityData = JSON.parse(rawData);
  console.log('✅ University data loaded successfully');
} catch (error) {
  console.error('❌ Error loading university data:', error.message);
  process.exit(1);
}

// ============================================
// SCALEDOWN API CONFIGURATION
// ============================================

const SCALEDOWN_API_KEY = process.env.SCALEDOWN_API_KEY;

if (!SCALEDOWN_API_KEY || SCALEDOWN_API_KEY === 'your_scaledown_api_key_here') {
  console.warn('⚠️  WARNING: SCALEDOWN_API_KEY not set! Please add it to .env file');
}

// Function to call Scaledown API
async function callScaledownAPI(userQuestion, contextData) {
  try {
    // Create a comprehensive context prompt for the AI
    const systemPrompt = `You are a helpful university FAQ assistant for ${contextData.university_name}.

Your role is to answer student questions accurately based on the university information provided.

IMPORTANT RULES:
1. Only answer based on the provided university data
2. If information is not in the data, say "I don't have that specific information, but you can contact [relevant department]"
3. Be friendly, clear, and concise
4. Use bullet points for lists
5. Always provide contact information when relevant
6. For urgent matters (safety, health, financial), direct to appropriate contacts

UNIVERSITY INFORMATION:
${JSON.stringify(contextData, null, 2)}

Student Question: ${userQuestion}

Provide a helpful, accurate answer:`;

    // Call Scaledown API
    const response = await fetch('https://api.scaledown.io/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${SCALEDOWN_API_KEY}`
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini', // Using cost-effective model
        messages: [
          {
            role: 'system',
            content: 'You are a helpful university FAQ assistant. Answer questions accurately and concisely based on provided university data.'
          },
          {
            role: 'user',
            content: systemPrompt
          }
        ],
        temperature: 0.7,
        max_tokens: 500
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Scaledown API error: ${errorData.error?.message || response.statusText}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;

  } catch (error) {
    console.error('Error calling Scaledown API:', error.message);
    throw error;
  }
}

// ============================================
// API ENDPOINTS
// ============================================

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    message: 'University FAQ Assistant backend is running',
    university: universityData.university_name
  });
});

// Get basic university info
app.get('/api/university-info', (req, res) => {
  res.json({
    name: universityData.university_name,
    location: universityData.location,
    established: universityData.established,
    motto: universityData.motto,
    total_students: universityData.total_students
  });
});

// Main chat endpoint - handles student questions
app.post('/api/chat', async (req, res) => {
  try {
    const { message } = req.body;

    // Validate input
    if (!message || message.trim().length === 0) {
      return res.status(400).json({ 
        error: 'Please provide a question' 
      });
    }

    // Check if API key is configured
    if (!SCALEDOWN_API_KEY || SCALEDOWN_API_KEY === 'your_scaledown_api_key_here') {
      return res.status(500).json({ 
        error: 'API key not configured. Please add SCALEDOWN_API_KEY to .env file' 
      });
    }

    console.log('📝 Processing question:', message);

    // Call Scaledown AI with university data context
    const aiResponse = await callScaledownAPI(message, universityData);

    console.log('✅ Response generated');

    // Send response back to frontend
    res.json({
      response: aiResponse,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('❌ Error in /api/chat:', error.message);
    
    // Send user-friendly error message
    res.status(500).json({ 
      error: 'Sorry, I encountered an error processing your question. Please try again or contact IT support.',
      details: error.message
    });
  }
});

// ============================================
// START SERVER
// ============================================

app.listen(PORT, () => {
  console.log('\n🎓 ========================================');
  console.log(`   University FAQ Assistant - Backend`);
  console.log('   ========================================');
  console.log(`   🌐 Server running on: http://localhost:${PORT}`);
  console.log(`   🏫 University: ${universityData.university_name}`);
  console.log(`   🔑 API Key configured: ${SCALEDOWN_API_KEY ? 'Yes ✅' : 'No ❌'}`);
  console.log('   ========================================\n');
});