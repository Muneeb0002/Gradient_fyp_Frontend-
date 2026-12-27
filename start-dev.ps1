# Start Node Backend, Python Backend, and Expo Dev Client in separate PowerShell windows

if (Test-Path "D:\Python_backend\Gradiant\backend\venv\Scripts\python.exe") {
    $pythonBackendDir = "D:\Python_backend\Gradiant\backend"
    $pythonExe = ".\venv\Scripts\python.exe"
} elseif ((Test-Path "D:\Python_backend\Gradiant\venv\Scripts\python.exe") -and (Test-Path "D:\Python_backend\Gradiant\backend\app")) {
    $pythonBackendDir = "D:\Python_backend\Gradiant\backend"
    $pythonExe = "..\venv\Scripts\python.exe"
} elseif (Test-Path "D:\Python_backend\Gradiant\venv\Scripts\python.exe") {
    $pythonBackendDir = "D:\Python_backend\Gradiant"
    $pythonExe = ".\venv\Scripts\python.exe"
} else {
    Write-Error "Python backend venv not found under D:\Python_backend\Gradiant"
    exit 1
}

Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location 'D:\Python_backend\Gradient_FYP_Backend'; npm run dev"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$pythonBackendDir'; & '$pythonExe' -m app.main"
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location 'D:\Python_backend\Gradient_fyp_Frontend-'; npx expo start --dev-client"
