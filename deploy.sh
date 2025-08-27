#!/bin/bash
# Dreamweaver - Quick Netlify Deployment Script

echo "🚀 Dreamweaver - Netlify Deployment Preparation"
echo ""

# Check if git repo exists
if [ ! -d ".git" ]; then
    echo "❌ Error: This is not a git repository!"
    echo "   Please initialize git first:"
    echo "   git init"
    echo "   git add ."
    echo "   git commit -m 'Initial commit'"
    echo ""
    exit 1
fi

# Check for uncommitted changes
if [ -n "$(git status --porcelain)" ]; then
    echo "📝 Uncommitted changes detected. Committing..."
    git add .
    git commit -m "Prepare for Netlify deployment - $(date)"
    echo "✅ Changes committed"
    echo ""
fi

# Build locally to test
echo "🔨 Testing build locally..."
npm run build

if [ $? -eq 0 ]; then
    echo "✅ Build successful!"
    echo ""
else
    echo "❌ Build failed! Please fix errors before deploying."
    exit 1
fi

# Check if OpenRouter API key is configured (for local testing)
if [ -f "backend/.env" ]; then
    if grep -q "OPENROUTER_API_KEY" backend/.env; then
        echo "✅ OpenRouter API key found in backend/.env"
    else
        echo "⚠️  OpenRouter API key not found in backend/.env"
        echo "   Don't forget to set OPENROUTER_API_KEY in Netlify dashboard!"
    fi
else
    echo "⚠️  No backend/.env file found"
    echo "   Don't forget to set OPENROUTER_API_KEY in Netlify dashboard!"
fi

echo ""
echo "🎯 Ready for Netlify deployment!"
echo ""
echo "Next steps:"
echo "1. Push to GitHub: git push origin main"
echo "2. Go to https://netlify.com"
echo "3. Import your repository"
echo "4. Set environment variable: OPENROUTER_API_KEY"
echo "5. Deploy!"
echo ""
echo "📖 Full instructions: DEPLOYMENT.md"
echo ""

# Open deployment guide if on macOS
if [[ "$OSTYPE" == "darwin"* ]]; then
    echo "🔍 Opening deployment guide..."
    open DEPLOYMENT.md 2>/dev/null || echo "   (DEPLOYMENT.md ready to view)"
fi
