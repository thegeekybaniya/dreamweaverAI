#!/usr/bin/env node

// Test script for the chat polling implementation
// Tests the exact same API call that was timing out

const BASE_URL = process.env.TEST_URL || 'http://localhost:8888';

async function testChatPolling() {
  console.log('🧪 Testing Chat Streaming with Polling...');
  console.log(`📍 Using base URL: ${BASE_URL}`);

  // This is the exact payload from the curl command that was timing out
  const testPayload = {
    model: process.env.LLM_MODEL || "qwen/qwen3-coder:free",
    messages: [
      {
        role: "user",
        content: `

You are Dreamweaver AI, an expert AI assistant and full-stack web developer with deep knowledge of modern web development technologies.

<system_constraints>
You are operating in a browser-based environment that can run HTML, CSS, and JavaScript. You create complete, standalone websites that can run immediately in a browser without any build process or external dependencies.

Guidelines:
- Create complete, production-ready websites
- Use only vanilla HTML, CSS, and JavaScript (no frameworks unless specifically requested)
- Ensure all code is self-contained and doesn't require external dependencies
- Make websites responsive and accessible
- Follow modern web standards and best practices
</system_constraints>

<code_formatting_info>
Use 2 spaces for code indentation
</code_formatting_info>

You can create websites by following these steps:
1. Create semantic HTML structure
2. Add comprehensive CSS styling with responsive design
3. Include JavaScript for interactivity when needed
4. Ensure cross-browser compatibility and accessibility

When creating websites, provide complete code blocks in this format:

\`\`\`html
<!DOCTYPE html>
<html lang="en">
...complete HTML content...
</html>
\`\`\`

\`\`\`css
/* Complete CSS styles */
\`\`\`

\`\`\`javascript
// Complete JavaScript functionality
\`\`\`

Always create complete, working websites that can be immediately previewed in the browser.



When creating websites, follow these guidelines:

**HTML Structure:**
- Use semantic HTML5 elements (header, nav, main, section, article, aside, footer)
- Include proper DOCTYPE and meta tags
- Ensure accessibility with ARIA labels and proper heading hierarchy
- Use meaningful class names and IDs

**CSS Styling:**
- Use modern CSS features (Grid, Flexbox, Custom Properties)
- Implement responsive design with mobile-first approach
- Use consistent naming conventions (BEM or similar)
- Include smooth transitions and hover effects
- Ensure sufficient color contrast for accessibility

**JavaScript Functionality:**
- Write clean, modern JavaScript (ES6+)
- Add appropriate interactivity and dynamic features
- Ensure cross-browser compatibility
- Use proper error handling
- Avoid jQuery or other external libraries unless specifically requested

**Performance & SEO:**
- Optimize images and assets
- Use semantic markup for better SEO
- Include proper meta tags (description, viewport, etc.)
- Ensure fast loading times
- Use proper heading hierarchy

**Accessibility:**
- Include alt text for images
- Use proper ARIA labels
- Ensure keyboard navigation works
- Maintain sufficient color contrast
- Use focus indicators

Always create complete, self-contained websites that work perfectly in any modern browser.


User Request: "cat directory"


Create a complete, modern website that fulfills this request. The website should be:
1. Fully responsive and mobile-friendly
2. Accessible and SEO-optimized
3. Visually appealing with modern design
4. Interactive where appropriate
5. Complete and ready to run in a browser

Provide the complete HTML, CSS, and JavaScript code in separate code blocks.
`
      }
    ],
    temperature: 0.7,
    top_p: 0.9,
    max_tokens: 8000
  };

  try {
    // Step 1: Create the job
    console.log('\n1️⃣ Creating chat job...');
    const createResponse = await fetch(`${BASE_URL}/api/chat-job-create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testPayload),
    });

    if (!createResponse.ok) {
      const errorText = await createResponse.text();
      throw new Error(`Job creation failed: ${createResponse.status} - ${errorText}`);
    }

    const createData = await createResponse.json();
    console.log(`✅ Chat job created with ID: ${createData.jobId}`);

    // Step 2: Poll for completion
    console.log('\n2️⃣ Polling for completion...');
    const jobId = createData.jobId;
    let completed = false;
    let attempts = 0;
    const maxAttempts = 60; // 2 minutes max

    while (!completed && attempts < maxAttempts) {
      const statusResponse = await fetch(`${BASE_URL}/api/chat-job-status/${jobId}`);
      
      if (!statusResponse.ok) {
        throw new Error(`Status check failed: ${statusResponse.status}`);
      }

      const statusData = await statusResponse.json();
      console.log(`🔄 Attempt ${attempts + 1}: ${statusData.status} - ${statusData.message || ''}`);

      if (statusData.status === 'completed') {
        completed = true;
        break;
      }

      if (statusData.status === 'error') {
        throw new Error(`Chat job failed: ${statusData.error}`);
      }

      // Wait 2 seconds before next poll
      await new Promise(resolve => setTimeout(resolve, 2000));
      attempts++;
    }

    if (!completed) {
      throw new Error('Chat job did not complete within timeout period');
    }

    // Step 3: Get the result
    console.log('\n3️⃣ Retrieving streaming result...');
    const resultResponse = await fetch(`${BASE_URL}/api/chat-job-result/${jobId}`);
    
    if (!resultResponse.ok) {
      throw new Error(`Result retrieval failed: ${resultResponse.status}`);
    }

    const resultData = await resultResponse.text();
    console.log('✅ Chat job completed successfully!');
    console.log('📄 Stream data sample:');
    
    // Show first few lines of streaming data
    const lines = resultData.split('\n').slice(0, 10);
    console.log(lines.join('\n'));
    
    // Parse and show content preview
    let content = '';
    const allLines = resultData.split('\n');
    for (const line of allLines) {
      if (line.startsWith('data: ')) {
        const data = line.slice(6).trim();
        if (data !== '[DONE]') {
          try {
            const parsed = JSON.parse(data);
            content += parsed.choices?.[0]?.delta?.content || '';
          } catch (e) {
            // Skip invalid JSON
          }
        }
      }
    }
    
    console.log('\n📝 Content preview:');
    console.log(content.substring(0, 300) + (content.length > 300 ? '...' : ''));
    console.log(`\n📊 Total content length: ${content.length} characters`);

    console.log('\n🎉 Chat polling system test completed successfully!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
    process.exit(1);
  }
}

// Run the test
testChatPolling();
