// Health check endpoint for Netlify
exports.handler = async (event, context) => {
  const headers = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Content-Type': 'application/json',
  };

  // Handle preflight
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 200,
      headers,
      body: '',
    };
  }

  return {
    statusCode: 200,
    headers,
    body: JSON.stringify({ 
      status: 'ok', 
      message: 'Dreamweaver Netlify Functions are running',
      timestamp: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'production'
    }),
  };
};
