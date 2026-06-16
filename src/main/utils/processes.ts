import { exec } from 'child_process'
import { promisify } from 'util'

const execAsync = promisify(exec)

export interface SystemProcess {
  name: string
  pid: number
}

/**
 * Gets a clean list of running process names and IDs on Windows.
 */
export async function getRunningProcesses(): Promise<SystemProcess[]> {
  try {
    // Queries PowerShell for process name and ID, returning as JSON
    const cmd = `powershell -NoProfile -Command "Get-Process | Select-Object Name, Id | ConvertTo-Json"`
    const { stdout } = await execAsync(cmd, { timeout: 4000 })
    if (!stdout.trim()) return []
    
    const parsed = JSON.parse(stdout)
    const list = Array.isArray(parsed) ? parsed : [parsed]
    
    return list
      .filter((p: any) => p && p.Name)
      .map((p: any) => ({
        name: `${p.Name}.exe`.toLowerCase(), // Standardize to match monitored list
        pid: p.Id
      }))
  } catch (error) {
    console.error('Error fetching processes:', error)
    return []
  }
}

/**
 * Forcefully terminates a running process on Windows by name.
 */
export async function terminateProcess(processName: string): Promise<boolean> {
  try {
    const cleanName = processName.replace(/\.exe$/i, '')
    const cmd = `powershell -NoProfile -Command "Stop-Process -Name '${cleanName}' -Force"`
    await execAsync(cmd, { timeout: 3000 })
    return true
  } catch (error) {
    console.error(`Failed to terminate process ${processName}:`, error)
    return false
  }
}

export interface InstalledApp {
  name: string
  processName: string
  path: string
}

/**
 * Scans Windows Start Menu shortcut target paths to find installed applications and their executables.
 */
export async function getInstalledApps(): Promise<InstalledApp[]> {
  try {
    const scriptContent = `$g=@{};$sp=(gp HKCU:\\Software\\Valve\\Steam -EA 0).SteamPath;if(!$sp){$sp="C:\\Program Files (x86)\\Steam"};if(test-path $sp){$libs=@($sp);$v="$sp\\steamapps\\libraryfolders.vdf";if(test-path $v){[regex]::Matches((gc $v -Raw),'"path"\\s+"([^"]+)"')|%{$libs+=$_.Groups[1].Value.Replace("\\\\","\\")}};foreach($l in $libs){$ad="$l\\steamapps";if(test-path $ad){gci $ad appmanifest_*.acf -EA 0|%{$c=gc $_.FullName -Raw;$n=[regex]::Match($c,'"name"\\s+"([^"]+)"').Groups[1].Value;$d=[regex]::Match($c,'"installdir"\\s+"([^"]+)"').Groups[1].Value;$id=[regex]::Match($c,'"appid"\\s+"([^"]+)"').Groups[1].Value;$gd="$ad\\common\\$d";if(test-path $gd){$ex=gci $gd *.exe -Recurse -Depth 2 -EA 0|?{$_.Name -notmatch "unins|helper|crash|report|setup|install|patch|update|validate|config|tool"};if($ex){$b=$ex|?{(Split-Path $_.FullName) -eq $gd}|select -first 1;if(!$b){$b=$ex|Sort Length -Desc|select -first 1};if($b){$g[$id]=[PSCustomObject]@{Name=$n;ProcessName=$b.Name;Path=$b.FullName}}}}}}}}
$s=New-Object -ComObject WScript.Shell;$a=@();$p=@("$env:ProgramData\\Microsoft\\Windows\\Start Menu\\Programs","$env:AppData\\Microsoft\\Windows\\Start Menu\\Programs","$env:Public\\Desktop","$env:USERPROFILE\\Desktop");foreach($d in $p){if(test-path $d){gci $d *.lnk -Recurse -EA 0|%{try{$t=$s.CreateShortcut($_.FullName).TargetPath;if($t -and $t.EndsWith(".exe") -and (test-path $t)){$a+=[PSCustomObject]@{Name=$_.BaseName;ProcessName=[System.IO.Path]::GetFileName($t);Path=$t}}}catch{}};gci $d *.url -Recurse -EA 0|%{try{$c=gc $_.FullName -Raw;$m=[regex]::Match($c,'URL=steam://rungameid/(\\d+)');if($m.Success){$id=$m.Groups[1].Value;if($g.ContainsKey($id)){$game=$g[$id];$a+=[PSCustomObject]@{Name=$_.BaseName;ProcessName=$game.ProcessName;Path=$game.Path}}else{$a+=[PSCustomObject]@{Name=$_.BaseName;ProcessName="steam_app_$id";Path="steam://rungameid/$id"}}}}catch{}}}}
foreach($game in $g.Values){$a+=$game}
$r=@("HKLM:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*","HKLM:\\Software\\Wow6432Node\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*","HKCU:\\Software\\Microsoft\\Windows\\CurrentVersion\\Uninstall\\*");foreach($k in $r){if(test-path (Split-Path $k)){gp $k -EA 0|%{if($_.DisplayName -and ($_.DisplayIcon -or $_.UninstallString)){$e="";if($_.DisplayIcon){$e=($_.DisplayIcon -split ',')[0].Trim(' "')}elseif($_.UninstallString){$c=$_.UninstallString.Trim(' "');if($c.EndsWith(".exe")){$e=$c}else{$m=[regex]::Match($c,'^"([^"]+\\.exe)"');if($m.Success){$e=$m.Groups[1].Value}}};if($e -and $e.EndsWith(".exe") -and (test-path $e)){$a+=[PSCustomObject]@{Name=$_.DisplayName;ProcessName=[System.IO.Path]::GetFileName($e);Path=$e}}}}}}
$a|Group-Object Path|%{$_.Group[0]}|ConvertTo-Json`

    // PowerShell EncodedCommand requires UTF-16LE encoding
    const buffer = Buffer.from(scriptContent, 'utf16le')
    const base64 = buffer.toString('base64')

    const cmd = `powershell -NoProfile -EncodedCommand ${base64}`
    const { stdout } = await execAsync(cmd, { timeout: 8000 })

    if (!stdout.trim()) return []
    const parsed = JSON.parse(stdout)
    const list = Array.isArray(parsed) ? parsed : [parsed]

    return list.map((item: any) => ({
      name: item.Name,
      processName: (item.ProcessName || '').toLowerCase(),
      path: item.Path
    }))
  } catch (error) {
    console.error('Error fetching installed apps:', error)
    return []
  }
}
