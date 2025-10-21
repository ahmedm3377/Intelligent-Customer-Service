# Quick Backend API Test for Ticket #21
# Run this after logging in as a customer

Write-Host "Testing Ticket Detail API..." -ForegroundColor Cyan
Write-Host ""

# First, you need to login and get a token
Write-Host "Step 1: Login as customer" -ForegroundColor Yellow
Write-Host "Copy this command and replace with your credentials:" -ForegroundColor Gray
Write-Host @"
`$loginBody = @{
    email = "customer@example.com"
    password = "yourpassword"
} | ConvertTo-Json

`$authResponse = Invoke-RestMethod ``
    -Uri "http://localhost:8000/api/v1/auth/customer/login" ``
    -Method Post ``
    -Body `$loginBody ``
    -ContentType "application/json"

`$token = `$authResponse.access_token
Write-Host "Token received: `$token"
"@

Write-Host ""
Write-Host "Step 2: Test ticket endpoint" -ForegroundColor Yellow
Write-Host "After getting the token, run:" -ForegroundColor Gray
Write-Host @"
Invoke-RestMethod ``
    -Uri "http://localhost:8000/api/v1/tickets/21" ``
    -Method Get ``
    -Headers @{Authorization="Bearer `$token"} ``
    | ConvertTo-Json -Depth 10
"@

Write-Host ""
Write-Host "If you see an error, the backend might expect a different endpoint." -ForegroundColor Yellow
Write-Host "Try these alternative endpoints:" -ForegroundColor Gray
Write-Host "  - /customer/tickets/21"
Write-Host "  - /api/v1/customer/tickets/21"
Write-Host ""
