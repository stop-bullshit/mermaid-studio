# 从已构建页面、主题和编辑器样式生成离线发布包。
#requires -Version 7.0
$ErrorActionPreference = 'Stop'
$root = Split-Path $PSScriptRoot -Parent
$dist = Join-Path $root 'dist'
New-Item -ItemType Directory -Path $dist -Force | Out-Null
$html = Join-Path $root 'docs/index.html'
Copy-Item -LiteralPath $html -Destination (Join-Path $dist 'Mermaid-Studio.html') -Force
Copy-Item -LiteralPath (Join-Path $root 'integrations/typora/mermaid.css') -Destination (Join-Path $dist 'typora-mermaid.css') -Force

# 将指定文件写入压缩包，路径统一为 ZIP 的正斜杠格式。
function Write-StudioArchive([string]$name, [System.Collections.IDictionary]$files) {
    $output = [System.IO.File]::Create((Join-Path $dist $name))
    try {
        $archive = [System.IO.Compression.ZipArchive]::new($output, 'Create')
        try {
            foreach ($entry in $files.GetEnumerator()) {
                $null = [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $entry.Value, $entry.Key)
            }
        } finally {
            $archive.Dispose()
        }
    } finally {
        $output.Dispose()
    }
}

# VS Code 扩展仅包含清单、样式与许可。
$vscode = Join-Path $root 'integrations/vscode'
$package = Get-Content -LiteralPath (Join-Path $vscode 'package.json') -Raw -Encoding utf8 | ConvertFrom-Json
$vsix = "$($package.name)-$($package.version).vsix"
Write-StudioArchive $vsix ([ordered]@{
    '[Content_Types].xml' = Join-Path $vscode '[Content_Types].xml'
    'extension.vsixmanifest' = Join-Path $vscode 'extension.vsixmanifest'
    'extension/package.json' = Join-Path $vscode 'package.json'
    'extension/mermaid.css' = Join-Path $vscode 'mermaid.css'
    'extension/LICENSE.txt' = Join-Path $root 'LICENSE'
})

# 保留指南和示例所引用的相对目录。
$kit = [ordered]@{
    'Mermaid-Studio.html' = $html
    $vsix = Join-Path $dist $vsix
}
foreach ($path in @('LICENSE','README.md','THIRD_PARTY_NOTICES.txt','docs/preview.png','docs/vscode.md','docs/typora.md','integrations/mermaid.css','integrations/typora/mermaid.css','integrations/vscode/mermaid.css')) {
    $kit[$path] = Join-Path $root $path
}
foreach ($folder in @('themes','examples')) {
    foreach ($file in Get-ChildItem -LiteralPath (Join-Path $root $folder) -File | Sort-Object Name) {
        $kit["$folder/$($file.Name)"] = $file.FullName
    }
}
Write-StudioArchive 'Mermaid-Studio-Kit.zip' $kit
Get-ChildItem -LiteralPath $dist -File | Select-Object Name,Length
