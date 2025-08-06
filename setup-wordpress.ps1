# PowerShell script to set up WordPress with GraphQL support

Write-Host "Setting up WordPress with GraphQL support..." -ForegroundColor Green

Write-Host "`n1. Access WordPress admin at: http://localhost:8080/wp-admin" -ForegroundColor Yellow
Write-Host "   Default credentials:" -ForegroundColor Cyan
Write-Host "   Username: admin" -ForegroundColor Cyan
Write-Host "   Password: password" -ForegroundColor Cyan

Write-Host "`n2. Install and activate these plugins:" -ForegroundColor Yellow
Write-Host "   - WPGraphQL (for GraphQL API)" -ForegroundColor Cyan
Write-Host "   - WPGraphQL for WooCommerce (if using WooCommerce)" -ForegroundColor Cyan
Write-Host "   - WPGraphQL JWT Authentication (for authentication)" -ForegroundColor Cyan

Write-Host "`n3. After installing plugins, test GraphQL at:" -ForegroundColor Yellow
Write-Host "   http://localhost:8080/graphql" -ForegroundColor Cyan

Write-Host "`n4. You can also use the GraphiQL interface at:" -ForegroundColor Yellow
Write-Host "   http://localhost:8080/wp-admin/admin.php?page=graphiql-ide" -ForegroundColor Cyan

Write-Host "`n5. Once WordPress is set up, start your Nuxt app:" -ForegroundColor Yellow
Write-Host "   cd woonuxt_base" -ForegroundColor Cyan
Write-Host "   npm run dev" -ForegroundColor Cyan

Write-Host "`nYour Nuxt app should now be able to connect to WordPress GraphQL!" -ForegroundColor Green 