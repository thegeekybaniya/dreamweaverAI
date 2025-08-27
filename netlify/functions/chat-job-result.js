// Netlify Function to get chat job results

exports.handler = async (event, context) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 200, headers, body: '' };
  }

  if (event.httpMethod !== 'GET') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ error: 'Method not allowed' }),
    };
  }

  try {
    // Extract job ID from path
    const pathParts = event.path.split('/');
    const jobId = pathParts[pathParts.length - 1];

    if (!jobId || jobId === 'chat-job-result') {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Job ID is required in URL path' }),
      };
    }

    // Access global storage
    const chatJobs = global.chatJobs || new Map();
    const chatResults = global.chatResults || new Map();
    
    const job = chatJobs.get(jobId);

    if (!job) {
      return {
        statusCode: 404,
        headers,
        body: JSON.stringify({ error: 'Chat job not found' }),
      };
    }

    // Check if job is completed
    if (job.status !== 'completed') {
      return {
        statusCode: 202, // Accepted but not ready
        headers,
        body: JSON.stringify({
          jobId,
          status: job.status,
          message: job.status === 'error' ? `Job failed: ${job.error}` : 'Chat job not yet completed',
        }),
      };
    }

    // Get the result data
    const result = chatResults.get(jobId);

    if (!result) {
      return {
        statusCode: 404,
        headers,
        body: JSON.stringify({ error: 'Chat job result not found' }),
      };
    }

    // Return the streaming result formatted for client consumption
    return {
      statusCode: 200,
      headers: {
        ...headers,
        'Content-Type': 'text/plain; charset=utf-8',
      },
      body: result.streamData, // Return the raw streaming data
    };

  } catch (error) {
    console.error('Chat job result retrieval error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Internal server error', message: error.message }),
    };
  }
};
