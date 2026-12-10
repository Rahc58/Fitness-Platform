param(
  [string]$CommitMessage = "Rebrand app as GNZFit-N and update favicon"
)

$ErrorActionPreference = "Stop"
Set-Location -LiteralPath $PSScriptRoot

function Invoke-CheckedCommand {
  param(
    [string]$CommandName,
    [string[]]$Arguments
  )

  & $CommandName @Arguments
  if ($LASTEXITCODE -ne 0) {
    throw "$CommandName failed with exit code $LASTEXITCODE."
  }
}

$branch = (& git branch --show-current).Trim()
if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace($branch)) {
  throw "Could not determine the current Git branch."
}

& git diff --cached --quiet
if ($LASTEXITCODE -eq 1) {
  throw "There are already staged changes. Commit or unstage them before running this script."
}
if ($LASTEXITCODE -ne 0) {
  throw "Could not inspect staged changes."
}

Invoke-CheckedCommand "npm" @("--prefix", "backend-server", "test")
Invoke-CheckedCommand "npm" @("--prefix", "frontend-web", "run", "build")

$filesToPublish = @(
  "backend-server/src/services/ai-assistant.service.ts",
  "backend-server/src/services/email-verification.service.ts",
  "backend-server/src/services/email.service.ts",
  "frontend-web/src/app/ai-assistant/page.tsx",
  "frontend-web/src/app/auth/page.tsx",
  "frontend-web/src/app/auth/password-reset/page.tsx",
  "frontend-web/src/app/auth/verify-email/page.tsx",
  "frontend-web/src/app/favicon.ico",
  "frontend-web/src/app/home/page.tsx",
  "frontend-web/src/app/layout.tsx",
  "frontend-web/src/app/onboarding/page.tsx",
  "frontend-web/src/app/page.tsx",
  "frontend-web/src/app/workout/page.tsx",
  "frontend-web/src/components/3d/ExerciseCoach3D.tsx",
  "frontend-web/src/components/layout/AppNavbar.tsx",
  "frontend-web/src/components/layout/FloatingAssistantButton.tsx",
  "push-and-publish.ps1"
)

Invoke-CheckedCommand "git" (@("add", "--") + $filesToPublish)

$stagedDiff = (& git diff --cached --no-ext-diff --unified=0 | Out-String)
if ($LASTEXITCODE -ne 0) {
  throw "Could not inspect staged changes."
}

$secretPattern = "xkeysib-[A-Za-z0-9_-]{20,}|AIza[0-9A-Za-z_-]{20,}|-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----"
if ($stagedDiff -match $secretPattern) {
  throw "A credential-like value was found in the staged diff. Nothing was committed or pushed."
}

Invoke-CheckedCommand "git" @("diff", "--cached", "--check")
Invoke-CheckedCommand "git" @("status", "--short")
Invoke-CheckedCommand "git" @(
  "commit",
  "-m",
  $CommitMessage,
  "-m",
  "Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"
)
Invoke-CheckedCommand "git" @("push", "origin", $branch)

Write-Host "Changes committed and pushed to origin/$branch."
