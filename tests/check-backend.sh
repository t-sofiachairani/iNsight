#!/bin/bash

echo "🔍 Checking Backend Status..."
echo ""

# Check if port 4000 is in use
if lsof -Pi :4000 -sTCP:LISTEN -t >/dev/null 2>&1 ; then
    echo "✅ Backend is running on port 4000"
    PID=$(lsof -Pi :4000 -sTCP:LISTEN -t)
    echo "   PID: $PID"
    echo ""
    
    # Test basic endpoint
    echo "📡 Testing basic endpoint..."
    curl -s http://localhost:4000/ | head -5
    echo ""
    echo ""
    
    # Test AI endpoint
    echo "🤖 Testing AI improve-email endpoint..."
    RESPONSE=$(curl -s -X POST http://localhost:4000/api/ai/improve-email \
      -H "Content-Type: application/json" \
      -d '{"subject":"Test Email","content":"Hi, this is a test.","segment":"Premium Loyalist"}' \
      -w "\nHTTP_STATUS:%{http_code}")
    
    echo "$RESPONSE"
    echo ""
    
    if echo "$RESPONSE" | grep -q "HTTP_STATUS:200"; then
        echo "✅ AI endpoint is working!"
    elif echo "$RESPONSE" | grep -q "HTTP_STATUS:500"; then
        echo "❌ AI endpoint returned 500 error"
        echo "Check backend logs for details"
    else
        echo "⚠️  Unexpected response"
    fi
else
    echo "❌ Backend is NOT running on port 4000"
    echo ""
    echo "To start backend:"
    echo "  cd /home/sky/project_2025/iNsight/insight-backend"
    echo "  npm start"
fi
