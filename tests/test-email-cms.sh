#!/bin/bash

# Email CMS Feature Test Script

echo "🧪 Email CMS Feature Test"
echo "========================="
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Test counter
PASSED=0
FAILED=0

# Backend URL
BACKEND_URL="http://localhost:4000"

echo "📝 Testing Email CMS Features..."
echo ""

# Test 1: Check if backend is running
echo -n "1. Backend Server Running... "
if curl -s -o /dev/null -w "%{http_code}" "$BACKEND_URL" | grep -q "200"; then
    echo -e "${GREEN}✓ PASS${NC}"
    ((PASSED++))
else
    echo -e "${RED}✗ FAIL${NC} - Backend not running"
    ((FAILED++))
fi

# Test 2: Check email templates endpoint
echo -n "2. Email Templates API... "
STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$BACKEND_URL/api/email/templates")
if [ "$STATUS" = "200" ]; then
    echo -e "${GREEN}✓ PASS${NC}"
    ((PASSED++))
else
    echo -e "${RED}✗ FAIL${NC} - Status: $STATUS"
    ((FAILED++))
fi

# Test 3: Check AI route exists
echo -n "3. AI Improve Email Endpoint... "
STATUS=$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BACKEND_URL/api/ai/improve-email" \
    -H "Content-Type: application/json" \
    -d '{"content":"test"}')
if [ "$STATUS" = "200" ] || [ "$STATUS" = "400" ] || [ "$STATUS" = "500" ]; then
    echo -e "${GREEN}✓ PASS${NC} (endpoint exists)"
    ((PASSED++))
else
    echo -e "${RED}✗ FAIL${NC} - Status: $STATUS"
    ((FAILED++))
fi

# Test 4: Check segments endpoint
echo -n "4. Segments API... "
STATUS=$(curl -s -o /dev/null -w "%{http_code}" "$BACKEND_URL/api/segments")
if [ "$STATUS" = "200" ]; then
    echo -e "${GREEN}✓ PASS${NC}"
    ((PASSED++))
else
    echo -e "${RED}✗ FAIL${NC} - Status: $STATUS"
    ((FAILED++))
fi

echo ""
echo "========================="
echo "Test Results:"
echo -e "${GREEN}Passed: $PASSED${NC}"
echo -e "${RED}Failed: $FAILED${NC}"
echo ""

if [ $FAILED -eq 0 ]; then
    echo -e "${GREEN}🎉 All tests passed!${NC}"
    exit 0
else
    echo -e "${RED}⚠️  Some tests failed. Check backend server.${NC}"
    exit 1
fi
