$svc  = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InZtbmN1ZXhwbGl6cWJ5aHZta2huIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc3NjA5MDE1NywiZXhwIjoyMDkxNjY2MTU3fQ.-KdJm_hPFOh1C3Wzq7c07IJW6FcP4zsFlkOdxx4NEic"
$base = "https://vmncuexplizqbyhvmkhn.supabase.co"
$hr   = @{ "apikey"=$svc; "Authorization"="Bearer $svc"; "Content-Type"="application/json"; "Prefer"="return=representation" }
$hid  = "00000000-0000-0000-0000-000000000001"

$R = @{
  "101"="1153963a-f604-4d25-87b8-e779e7ea8e01"; "102"="f1715739-7b3d-4412-a3bf-4fd83085fe8b"
  "103"="f72763ff-66ca-4a63-94a7-d702c01c04ac"; "104"="11c57567-884c-4309-8637-4e9fb7a759d1"
  "106"="2824dbb5-a8f5-4347-bb85-8dcaf4fbf84f"; "201"="de2cc765-9a80-40ce-8799-1a900f1dcb6a"
  "202"="263759fe-2084-40b1-a5ee-dbbf62bf2a92"; "203"="4a8e94f6-8546-464b-9547-db5833d6d30f"
  "204"="9caee7cb-c539-40f3-a16b-b2370e6e7234"; "302"="e69f33aa-58a8-4288-ae72-62b6db99bedc"
  "303"="6fedd007-7422-453f-94fc-9cd717b5f943"; "304"="237fa592-8870-4e1a-9b1b-f5fe6f4f98d8"
  "402"="5e62e398-6aaf-462f-94ed-4b74511bbc78"; "403"="de2ef997-edac-4f80-a1f5-34ded7ac118a"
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
  "Divya"="ffe92649-b8ae-49df-988e-934571d948f7"
  "Nikhil"="33f85845-2954-4373-949e-0749173951b7"
}

# Skip 0001 (already in DB) and 0002 (just inserted)
$bookings = @(
  [pscustomobject]@{ ref="GH-2405-0003"; room="202"; guest="Ananya"; status="checked_in";  ci="2026-05-23"; co="2026-05-29"; a=1; c=0; amt=900.00  }
  [pscustomobject]@{ ref="GH-2405-0004"; room="203"; guest="Vikram"; status="checked_in";  ci="2026-05-26"; co="2026-06-02"; a=2; c=0; amt=1750.00 }
  [pscustomobject]@{ ref="GH-2405-0005"; room="302"; guest="Kavya";  status="checked_in";  ci="2026-05-22"; co="2026-05-29"; a=1; c=0; amt=1050.00 }
  [pscustomobject]@{ ref="GH-2405-0006"; room="303"; guest="Arun";   status="checked_in";  ci="2026-05-27"; co="2026-06-01"; a=2; c=2; amt=1250.00 }
  [pscustomobject]@{ ref="GH-2405-0007"; room="101"; guest="Sneha";  status="confirmed";   ci="2026-05-28"; co="2026-06-03"; a=1; c=0; amt=900.00  }
  [pscustomobject]@{ ref="GH-2405-0008"; room="106"; guest="Rohan";  status="confirmed";   ci="2026-05-28"; co="2026-06-05"; a=2; c=0; amt=9600.00 }
  [pscustomobject]@{ ref="GH-2405-0009"; room="201"; guest="Divya";  status="confirmed";   ci="2026-05-28"; co="2026-05-31"; a=2; c=1; amt=450.00  }
  [pscustomobject]@{ ref="GH-2405-0010"; room="104"; guest="Nikhil"; status="checked_out"; ci="2026-05-18"; co="2026-05-22"; a=2; c=0; amt=600.00  }
  [pscustomobject]@{ ref="GH-2405-0011"; room="204"; guest="Priya";  status="checked_out"; ci="2026-05-19"; co="2026-05-23"; a=1; c=0; amt=750.00  }
  [pscustomobject]@{ ref="GH-2405-0012"; room="304"; guest="Rahul";  status="checked_out"; ci="2026-05-20"; co="2026-05-24"; a=2; c=0; amt=900.00  }
  [pscustomobject]@{ ref="GH-2405-0013"; room="402"; guest="Ananya"; status="checked_out"; ci="2026-05-21"; co="2026-05-25"; a=1; c=0; amt=2000.00 }
  [pscustomobject]@{ ref="GH-2405-0014"; room="403"; guest="Vikram"; status="checked_out"; ci="2026-05-22"; co="2026-05-26"; a=2; c=1; amt=1000.00 }
  [pscustomobject]@{ ref="GH-2405-0015"; room="302"; guest="Kavya";  status="checked_out"; ci="2026-05-14"; co="2026-05-18"; a=1; c=0; amt=700.00  }
  [pscustomobject]@{ ref="GH-2405-0016"; room="201"; guest="Nikhil"; status="cancelled";   ci="2026-05-29"; co="2026-05-31"; a=1; c=0; amt=0.00    }
)

$global:bookingIds = @{}
foreach ($b in $bookings) {
  $body = [ordered]@{
    hotel_id          = $hid
    guest_id          = $G[$b.guest]
    room_id           = $R[$b.room]
    booking_reference = $b.ref
    status            = $b.status
    check_in_date     = $b.ci
    check_out_date    = $b.co
    adults            = $b.a
    children          = $b.c
    total_amount      = $b.amt
  } | ConvertTo-Json -Depth 2

  try {
    $resp = Invoke-WebRequest -Uri "$base/rest/v1/bookings" -Method POST -Headers $hr -Body $body -UseBasicParsing -ErrorAction Stop
    $data = $resp.Content | ConvertFrom-Json
    $global:bookingIds[$b.ref] = $data[0].id
    Write-Host "✅ $($b.ref) | $($b.guest) | Rm $($b.room) | $($b.status) | ID: $($data[0].id)"
  } catch {
    try {
      $stream = $_.Exception.Response.GetResponseStream()
      $reader = New-Object System.IO.StreamReader($stream)
      Write-Host "❌ $($b.ref): $($reader.ReadToEnd())"
    } catch {
      Write-Host "❌ $($b.ref): $($_.Exception.Message)"
    }
  }
}

Write-Host "`n=== Booking ID Map ==="
$global:bookingIds.GetEnumerator() | Sort-Object Key | ForEach-Object { Write-Host "$($_.Key) = '$($_.Value)'" }
