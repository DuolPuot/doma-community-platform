param()
$BASE  = "http://localhost:1337"
$TOKEN = "f8c49324d4b732c6ec7c1596c7dba32cf94c324c85ab116601ac0a74bc6ed8cda075a944314f330c422a4bd57214967b568e07cea625e58504c5d2e788ddb4eaf682942ca97a3182b48efd3ee37aca74c60ff3d8d0d4eac659bb079efa8aa1195c1d823deeaf14ec81f408ef9cd7a588044859125678df6fea2f7af7addc1269"
$H     = @{ Authorization = "Bearer $TOKEN"; "Content-Type" = "application/json" }

Write-Host "=== Doma Platform Setup ==="

# 1. Delete ghost users (ids 1-4 with blank usernames)
Write-Host "`n[1] Cleaning ghost users..."
foreach ($id in @(1,2,3,4)) {
  try {
    $r = Invoke-WebRequest -Uri "$BASE/api/users/$id" -Method Delete -Headers $H -UseBasicParsing -TimeoutSec 8 -ErrorAction Stop
    Write-Host "  Deleted ghost user id=$id (HTTP $($r.StatusCode))"
  } catch {
    Write-Host "  id=$id: $($_.Exception.Response.StatusCode.value__) (already gone or protected)"
  }
}

# 2. List remaining users
Write-Host "`n[2] Current users:"
$users = (Invoke-RestMethod -Uri "$BASE/api/users?populate=role&pagination[pageSize]=50" -Headers $H -TimeoutSec 10).Value
if (-not $users) {
  $users = Invoke-RestMethod -Uri "$BASE/api/users?populate=role&pagination[pageSize]=50" -Headers $H -TimeoutSec 10
}
foreach ($u in $users) {
  Write-Host "  id=$($u.id) | $($u.username) | $($u.email) | $($u.role.type) | confirmed=$($u.confirmed)"
}

Write-Host "`n=== Done ==="
