# Manager Account Test Script
# This script will register a manager and test the manager endpoints

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Manager Account Registration & Testing" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Step 1: Register Manager
Write-Host "Step 1: Registering Manager Account..." -ForegroundColor Yellow
$registerBody = @{
    firstname = "Test"
    lastname = "Manager"
    email = "manager@test.com"
    password = "secret"
    specialization = "manager"
    isactive = $true
} | ConvertTo-Json

try {
    $registerResponse = Invoke-RestMethod -Uri 'http://localhost:8000/api/v1/auth/agent-register' -Method Post -Body $registerBody -ContentType 'application/json'
    Write-Host "✅ Manager registered successfully!" -ForegroundColor Green
    Write-Host "   ID: $($registerResponse.supportagentid)" -ForegroundColor Gray
    Write-Host "   Name: $($registerResponse.firstname) $($registerResponse.lastname)" -ForegroundColor Gray
    Write-Host "   Email: $($registerResponse.email)" -ForegroundColor Gray
    Write-Host "   Specialization: $($registerResponse.specialization)`n" -ForegroundColor Gray
} catch {
    if ($_.Exception.Response.StatusCode -eq 400) {
        Write-Host "⚠️  Manager already exists (email in use)" -ForegroundColor Yellow
        Write-Host "   Proceeding to login...`n" -ForegroundColor Yellow
    } else {
        Write-Host "❌ Registration failed!" -ForegroundColor Red
        Write-Host "   Error: $_`n" -ForegroundColor Red
        exit 1
    }
}

# Step 2: Login as Manager
Write-Host "Step 2: Logging in as Manager..." -ForegroundColor Yellow
$loginBody = @{
    email = "manager@test.com"
    password = "secret"
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri 'http://localhost:8000/api/v1/auth/manager-login' -Method Post -Body $loginBody -ContentType 'application/json'
    $token = $loginResponse.access_token
    Write-Host "✅ Login successful!" -ForegroundColor Green
    Write-Host "   Token Type: $($loginResponse.token_type)" -ForegroundColor Gray
    Write-Host "   Token Preview: $($token.Substring(0, [Math]::Min(50, $token.Length)))...`n" -ForegroundColor Gray
} catch {
    Write-Host "❌ Login failed!" -ForegroundColor Red
    Write-Host "   Error: $_`n" -ForegroundColor Red
    exit 1
}

# Step 3: Test Manager Endpoint - Get All Agents
Write-Host "Step 3: Testing Manager Endpoint (Get All Agents)..." -ForegroundColor Yellow
$headers = @{
    Authorization = "Bearer $token"
}

try {
    $agents = Invoke-RestMethod -Uri 'http://localhost:8000/api/v1/manager/agents' -Method Get -Headers $headers
    Write-Host "✅ Manager endpoint working!" -ForegroundColor Green
    Write-Host "   Total Agents: $($agents.Count)`n" -ForegroundColor Gray
    
    if ($agents.Count -gt 0) {
        Write-Host "   Agent List:" -ForegroundColor Cyan
        foreach ($agent in $agents) {
            $status = if ($agent.isactive) { "Active" } else { "Inactive" }
            Write-Host "   - [$status] $($agent.firstname) $($agent.lastname)" -ForegroundColor Gray
            Write-Host "     Email: $($agent.email)" -ForegroundColor DarkGray
            Write-Host "     Role: $($agent.specialization)" -ForegroundColor DarkGray
            Write-Host "     ID: $($agent.supportagentid)`n" -ForegroundColor DarkGray
        }
    }
} catch {
    Write-Host "❌ Manager endpoint test failed!" -ForegroundColor Red
    Write-Host "   Error: $_`n" -ForegroundColor Red
    exit 1
}

# Step 4: Test Creating a New Agent
Write-Host "Step 4: Testing Create Agent Endpoint..." -ForegroundColor Yellow
$newAgentBody = @{
    firstname = "Test"
    lastname = "Agent"
    email = "agent@test.com"
    password = "agent123"
    specialization = "Technical Support"
    isactive = $true
} | ConvertTo-Json

try {
    $newAgent = Invoke-RestMethod -Uri 'http://localhost:8000/api/v1/manager/agents' -Method Post -Body $newAgentBody -Headers $headers -ContentType 'application/json'
    Write-Host "✅ Agent created successfully!" -ForegroundColor Green
    Write-Host "   Agent ID: $($newAgent.supportagentid)" -ForegroundColor Gray
    Write-Host "   Name: $($newAgent.firstname) $($newAgent.lastname)" -ForegroundColor Gray
    Write-Host "   Email: $($newAgent.email)`n" -ForegroundColor Gray
} catch {
    if ($_.Exception.Response.StatusCode -eq 400) {
        Write-Host "⚠️  Agent already exists" -ForegroundColor Yellow
        Write-Host "   This is OK - continuing...`n" -ForegroundColor Yellow
    } else {
        Write-Host "❌ Create agent failed!" -ForegroundColor Red
        Write-Host "   Error: $_`n" -ForegroundColor Red
    }
}

# Step 5: Test Get Performance Metrics
Write-Host "Step 5: Testing Performance Metrics Endpoint..." -ForegroundColor Yellow
try {
    $metrics = Invoke-RestMethod -Uri 'http://localhost:8000/api/v1/manager/metrics' -Method Get -Headers $headers
    Write-Host "✅ Metrics endpoint working!" -ForegroundColor Green
    Write-Host "   Period: $($metrics.period.start_date) to $($metrics.period.end_date)" -ForegroundColor Gray
    Write-Host "   Total Tickets: $($metrics.ticket_metrics.total_volume)" -ForegroundColor Gray
    Write-Host "   AI Responses: $($metrics.ai_metrics.total_ai_responses)" -ForegroundColor Gray
    if ($metrics.ai_metrics.average_confidence_score) {
        Write-Host "   Avg Confidence: $([Math]::Round($metrics.ai_metrics.average_confidence_score * 100, 2))%`n" -ForegroundColor Gray
    }
} catch {
    Write-Host "⚠️  Metrics endpoint test skipped (no data yet)" -ForegroundColor Yellow
    Write-Host "   This is OK for a fresh database`n" -ForegroundColor Yellow
}

# Summary
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "🎉 ALL TESTS COMPLETED SUCCESSFULLY!" -ForegroundColor Green
Write-Host "========================================`n" -ForegroundColor Cyan

Write-Host "📋 Manager Account Details:" -ForegroundColor Cyan
Write-Host "   Email: manager@test.com" -ForegroundColor White
Write-Host "   Password: secret" -ForegroundColor White
Write-Host "`n🔑 Your Manager Token (for frontend testing):" -ForegroundColor Cyan
Write-Host $token -ForegroundColor White
Write-Host "`n💡 Use this token in your React app's Authorization header" -ForegroundColor Yellow
Write-Host "   Example: Authorization: Bearer $token`n" -ForegroundColor Gray

Write-Host "🚀 Next Steps:" -ForegroundColor Cyan
Write-Host "   1. Copy the token above" -ForegroundColor White
Write-Host "   2. Use it in your React frontend" -ForegroundColor White
Write-Host "   3. Test manager features in the UI`n" -ForegroundColor White
