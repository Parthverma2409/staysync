$svc  = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZtbmN1ZXhwbGl6cWJ5aHZta2huIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NjA5MDE1NywiZXhwIjoyMDkxNjY2MTU3fQ.-KdJm_hPFOh1C3Wzq7c07IJW6FcP4zsFlkOdxx4NEic"
$base = "https://vmncuexplizqbyhvmkhn.supabase.co"
$hr   = @{ "apikey"=$svc; "Authorization"="Bearer $svc"; "Content-Type"="application/json"; "Prefer"="return=representation" }
$h    = @{ "apikey"=$svc; "Authorization"="Bearer $svc"; "Content-Type"="application/json" }
$hid  = "00000000-0000-0000-0000-000000000001"

function Post($path, $body) {
  try {
    $r = Invoke-WebRequest -Uri "$base$path" -Method POST -Headers $hr -Body ($body | ConvertTo-Json -Depth 5) -UseBasicParsing -ErrorAction Stop
    return ($r.Content | ConvertFrom-Json)[0]
  } catch {
    $s = $_.Exception.Response.GetResponseStream()
    Write-Host "  ERR: $((New-Object System.IO.StreamReader($s)).ReadToEnd())"
    return $null
  }
}

function Patch($path, $body) {
  try {
    Invoke-WebRequest -Uri "$base$path" -Method PATCH -Headers $h -Body ($body | ConvertTo-Json -Depth 3) -UseBasicParsing -ErrorAction Stop | Out-Null
    return $true
  } catch { return $false }
}

$G = @{
  "Priya"="73d55450-88e1-4279-8d98-c7be1788f199"
  "Rahul"="9f47aa01-cd56-4329-9e4e-a88f29ebf132"
  "Ananya"="2025e9ef-aa38-4826-9380-2efd02ed1c0e"
  "Vikram"="1d04fcc3-c5e5-4534-9691-347d90228c9b"
  "Kavya"="3983bf6b-e239-4bf7-8d45-ba308582fdb3"
  "Arun"="5989019e-7737-4450-932d-f9c3fbafd6bd"
  "Sneha"="1ed6274f-841c-41e4-a897-c7f6024506e5"
  "Rohan"="a7208f18-092f-49a4-ad84-fce3a8497064"
}

$r0001 = (Invoke-WebRequest -Uri "$base/rest/v1/bookings?booking_reference=eq.GH-2405-0001&select=id" -Headers $h -UseBasicParsing).Content | ConvertFrom-Json
$B = @{
  "0001"=$r0001[0].id
  "0002"="dd91ab67-f4b2-4af2-9f95-5b67ea8cf9e2"
  "0003"="d29d7cbd-cf18-4402-9ffc-f3f44fa16dec"
  "0004"="d5e1df6f-9429-4b20-abbd-731e854ee83a"
  "0005"="0a9c3764-e751-49a8-99a4-b65774754353"
  "0006"="18b34259-018c-49a0-94da-64e558451933"
  "0007"="bdbe8c60-6409-47f1-86ef-e2327e781134"
  "0008"="13ae796a-140a-444f-8bc9-e1d2fd20ad04"
  "0009"="c5c9860b-b27d-4e11-9cf8-4e72f619c238"
  "0010"="636a3761-79fe-4148-ac28-92f85498f0b1"
  "0011"="bf926ac8-bfc4-453e-adf4-1586bfa6a714"
  "0012"="dd5ced14-0168-4e55-b741-fa1fed4e2535"
  "0013"="02958c1f-b87b-43e3-9221-79c95e7eec35"
  "0014"="8e638eda-5805-4b33-879a-44b5d78f4a75"
  "0015"="94766b99-e235-42fa-9bb6-cb8e0232bff9"
}

$R = @{
  "102"="f1715739-7b3d-4412-a3bf-4fd83085fe8b"; "103"="f72763ff-66ca-4a63-94a7-d702c01c04ac"
  "104"="11c57567-884c-4309-8637-4e9fb7a759d1"; "202"="263759fe-2084-40b1-a5ee-dbbf62bf2a92"
  "203"="4a8e94f6-8546-464b-9547-db5833d6d30f"; "204"="9caee7cb-c539-40f3-a16b-b2370e6e7234"
  "302"="e69f33aa-58a8-4288-ae72-62b6db99bedc"; "303"="6fedd007-7422-453f-94fc-9cd717b5f943"
  "304"="237fa592-8870-4e1a-9b1b-f5fe6f4f98d8"; "402"="5e62e398-6aaf-462f-94ed-4b74511bbc78"
  "403"="de2ef997-edac-4f80-a1f5-34ded7ac118a"
}

Write-Host "Booking 0001 ID: $($B['0001'])"

# --- SERVICE REQUESTS ---
Write-Host "`nSERVICE REQUESTS"
$srs = @(
  [pscustomobject]@{ bk="0001"; guest="Priya";  cat="housekeeping";  desc="Please replace towels and restock minibar"; pri="normal"; sta="pending"      }
  [pscustomobject]@{ bk="0002"; guest="Rahul";  cat="maintenance";   desc="AC unit making loud noise unable to sleep"; pri="urgent"; sta="in_progress"  }
  [pscustomobject]@{ bk="0003"; guest="Ananya"; cat="food_beverage"; desc="Room service order: Continental breakfast for 2"; pri="normal"; sta="acknowledged" }
  [pscustomobject]@{ bk="0004"; guest="Vikram"; cat="concierge";     desc="Arrange airport transfer for 6am tomorrow"; pri="high";   sta="pending"      }
  [pscustomobject]@{ bk="0005"; guest="Kavya";  cat="room_supplies"; desc="Need extra pillow and blanket"; pri="low"; sta="pending" }
  [pscustomobject]@{ bk="0006"; guest="Arun";   cat="maintenance";   desc="TV remote not working needs replacement";  pri="normal"; sta="completed"    }
)
foreach ($sr in $srs) {
  $obj = Post "/rest/v1/service_requests" @{
    hotel_id=$hid; booking_id=$B[$sr.bk]; guest_id=$G[$sr.guest]
    category=$sr.cat; description=$sr.desc; priority=$sr.pri; status=$sr.sta
  }
  if ($obj) { Write-Host "  OK: $($sr.cat) | $($sr.pri) | $($sr.sta)" }
}

# --- HOUSEKEEPING TASKS ---
Write-Host "`nHOUSEKEEPING TASKS"
$hkTasks = @(
  [pscustomobject]@{ room="104"; bk="0010"; type="checkout_clean"; sta="pending";     pri=1; notes="Guest checked out - deep clean required" }
  [pscustomobject]@{ room="204"; bk="0011"; type="checkout_clean"; sta="in_progress"; pri=1; notes="Clean and restock for new arrival" }
  [pscustomobject]@{ room="304"; bk="0012"; type="checkout_clean"; sta="pending";     pri=2; notes="Standard checkout clean" }
  [pscustomobject]@{ room="102"; bk="0001"; type="daily_service";  sta="pending";     pri=3; notes="Daily turndown service" }
  [pscustomobject]@{ room="202"; bk="0003"; type="daily_service";  sta="completed";   pri=3; notes="Morning service done" }
  [pscustomobject]@{ room="303"; bk="0006"; type="daily_service";  sta="in_progress"; pri=3; notes="In progress" }
)
foreach ($t in $hkTasks) {
  $obj = Post "/rest/v1/housekeeping_tasks" @{
    hotel_id=$hid; room_id=$R[$t.room]; booking_id=$B[$t.bk]
    type=$t.type; status=$t.sta; priority=$t.pri; notes=$t.notes; dnd_override=$false
  }
  if ($obj) { Write-Host "  OK: Room $($t.room) | $($t.type) | $($t.sta)" }
}

# --- INVOICES ---
Write-Host "`nINVOICES"
$invoices = @(
  [pscustomobject]@{ bk="0010"; guest="Nikhil"; amt=600.00;  day="2026-05-22" }
  [pscustomobject]@{ bk="0011"; guest="Priya";  amt=750.00;  day="2026-05-23" }
  [pscustomobject]@{ bk="0012"; guest="Rahul";  amt=900.00;  day="2026-05-24" }
  [pscustomobject]@{ bk="0013"; guest="Ananya"; amt=2000.00; day="2026-05-25" }
  [pscustomobject]@{ bk="0014"; guest="Vikram"; amt=1000.00; day="2026-05-26" }
  [pscustomobject]@{ bk="0015"; guest="Kavya";  amt=700.00;  day="2026-05-27" }
)
foreach ($inv in $invoices) {
  $tax   = [math]::Round($inv.amt * 0.12, 2)
  $total = $inv.amt + $tax
  $lineItems = @(@{ description="Room accommodation"; quantity=1; unit_price=$inv.amt; total=$inv.amt; date=$inv.day })
  $paidAt = "$($inv.day)T12:00:00+00:00"
  $obj = Post "/rest/v1/invoices" @{
    hotel_id=$hid; booking_id=$B[$inv.bk]; guest_id=$G[$inv.guest]
    line_items=$lineItems; subtotal=$inv.amt; tax_amount=$tax; total_amount=$total
    status="paid"; paid_at=$paidAt
  }
  if ($obj) { Write-Host "  OK: $($inv.day) | total=$total | $($inv.guest)" }
}

# --- UPDATE ROOM STATUSES ---
Write-Host "`nROOM STATUS UPDATES"
$dirtyRooms = @("104","204","304","402","403")
foreach ($rn in $dirtyRooms) {
  $ok = Patch "/rest/v1/rooms?id=eq.$($R[$rn])" @{ status="vacant_dirty" }
  Write-Host "  $(if($ok){'OK'}else{'FAIL'}) Room $rn -> vacant_dirty"
}

Write-Host "`nAll seed data done!"
