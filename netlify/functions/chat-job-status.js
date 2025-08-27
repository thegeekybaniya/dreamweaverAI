// Netlify Function to check chat job status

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

    if (!jobId || jobId === 'chat-job-status') {
      return {
        statusCode: 400,
        headers,
        body: JSON.stringify({ error: 'Job ID is required in URL path' }),
      };
    }

    // Access global job storage
    const chatJobs = global.chatJobs || new Map();
    const job = chatJobs.get(jobId);

    if (!job) {
      return {
        statusCode: 404,
        headers,
        body: JSON.stringify({ error: 'Chat job not found' }),
      };
    }

    // Return job status information
    const statusInfo = {
      jobId: job.id,
      status: job.status,
      createdAt: job.createdAt,
      startedAt: job.startedAt,
      completedAt: job.completedAt,
    };

    // Include error if job failed
    if (job.status === 'error' && job.error) {
      statusInfo.error = job.error;
    }

    // Include progress information
    if (job.status === 'processing') {
      statusInfo.message = 'Streaming chat job is being processed...';
    } else if (job.status === 'completed') {
      statusInfo.message = 'Chat job completed successfully. Retrieve results.';
    } else if (job.status === 'pending') {
      statusInfo.message = 'Chat job is queued for processing.';
    }

    return {
      statusCode: 200,
      headers,
      body: JSON.stringify(statusInfo),
    };

  } catch (error) {
    console.error('Chat job status check error:', error);
    return {
      statusCode: 500,
      headers,
      body: JSON.stringify({ error: 'Internal server error', message: error.message }),
    };
  }
};
