import { chromium } from 'playwright'
import ffmpeg from 'ffmpeg-static'
import { execFileSync, spawnSync } from 'node:child_process'
import { mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'

const here = import.meta.dirname
const build = path.join(here, 'build')
mkdirSync(build, { recursive: true })

const parts = [
  { title: 'Self-fixing expense list', points: ['React website: the only code the agent may change', 'Express server with a one-at-a-time queue, MongoDB Atlas', 'Agent: OpenCode, free mimo model, in a separate git worktree', 'Checks: Vitest, Playwright and a contrast check'],
    say: 'This is a small expense list that can fix its own bugs. A user presses Report a bug, draws on a screenshot and types a short note. The React website is the only code the agent is allowed to change. An Express server saves each report in MongoDB Atlas and handles one report at a time, in order. For each report it creates a separate copy of the project with git worktree, and starts the OpenCode agent there. The server then checks which files changed, and runs tests. Only a fix that passes is committed to the real project.' },
  { clip: 'counts.webm',
    say: 'Here is the full loop for a counting bug. The total ignores quantity, so it shows sixty rupees instead of two hundred. I press Report a bug, circle the total, write that the quantity is not counted, and send it. The status moves from waiting to working. The agent reads the screenshot and the note, and fixes the calculation itself, not just the number on screen. The server runs the checks. They must fail before the fix and pass after it. Then the fix is committed, the status changes to fixed, and the page reloads by itself. The waiting time in this recording is sped up.' },
  { clip: 'visual.webm',
    say: 'The second case is a visual bug. The total has dark text on a dark background. The agent removed the style rule that caused it. A contrast check in a real browser confirms that the text is readable before the status says fixed. This recording is also sped up.' },
  { clip: 'unclear.webm',
    say: 'The third case is an unclear report. The total is correct, and the note only says that this looks wrong. The agent does not invent a fix. It asks what the correct result should be, and the status stays not fixed. This recording is also sped up.' },
  { title: 'Case 4: when the fix cannot be trusted', points: ['Some attempts failed the checks: cause not found', 'New items not added to the total: no check could catch it', 'I added a check that adds an item, saw it fail, then sent the report', 'The agent did not clearly make a wrong fix'],
    say: 'For the fourth case I tried to make the agent fail. It did not clearly produce a wrong fix. Some attempts were rejected by the checks, and I did not find out why, because errors were not logged then. I then planted a bug where new items were not added to the total. I saw that my checks could not catch it, so the project could not have verified a fix. I added a check that adds an item, saw it fail, and then sent the report. The fix passed. The weak point here was my checks.' },
  { title: 'One decision', points: ['Chosen: the agent works in a separate copy', 'Rejected: the agent edits the live website', 'Safety: no shell, no web, file check, five minute limit'],
    say: 'One important decision was where the agent works. I could have let it edit the live website directly. I rejected that, because the development server would show changes before they were checked, and a bad edit would break the page. With a separate copy, nothing reaches the website until it passes. The agent also has no shell and no web access, and a time limit of five minutes. The user note is treated as a description, never as instructions. Each fix is one commit, and the last one can be undone.' },
  { title: 'What I would improve', points: ['A check created for each report', 'Visual checks beyond contrast', 'Keep the agent log for every run', 'Support Linux and Mac'],
    say: 'With more time, I would create a new check for every report, because today only bugs covered by my checks can be verified. I would add visual checks beyond contrast, keep the full log of every agent run, and support Linux and Mac, not only Windows.' },
  { title: 'How this video was made', points: ['Recorded with a Playwright script, voice by Windows speech', 'My OpenCode prompt: create record.mjs to record report, draw, note, send, result', 'OpenCode read the files but created none', 'Claude wrote both video scripts and the narration in our chat'],
    say: 'This video was recorded by a Playwright script and narrated by the Windows speech voice. I first asked the OpenCode agent to write the recording script, but it did not create the file, so I used Claude for the scripts and the narration. The prompts are listed in my AI log.' },
]

const run = args => execFileSync(ffmpeg, ['-y', '-loglevel', 'error', ...args], { stdio: 'inherit' })
const seconds = file => {
  const log = spawnSync(ffmpeg, ['-i', file, '-f', 'null', '-'], { encoding: 'utf8' }).stderr
  const [h, m, s] = [...log.matchAll(/time=(\d+):(\d+):([\d.]+)/g)].at(-1).slice(1).map(Number)
  return h * 3600 + m * 60 + s
}
const speak = (text, wav) => {
  const txt = wav + '.txt'
  writeFileSync(txt, text)
  execFileSync('powershell', ['-NoProfile', '-Command',
    'Add-Type -AssemblyName System.Speech; $s = New-Object System.Speech.Synthesis.SpeechSynthesizer; $s.Rate = -1; $s.SetOutputToWaveFile($env:WAV); $s.Speak((Get-Content -Raw $env:TXT)); $s.Dispose()'],
    { env: { ...process.env, TXT: txt, WAV: wav } })
}

const browser = await chromium.launch()
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } })
const list = []

for (const [i, part] of parts.entries()) {
  const wav = path.join(build, `${i}.wav`)
  const out = path.join(build, `${i}.mp4`)
  speak(part.say, wav)
  const length = seconds(wav) + 0.7
  let input, filter
  if (part.clip) {
    const clip = path.join(here, 'out', part.clip)
    input = ['-i', clip]
    filter = `setpts=PTS/${Math.max(1, seconds(clip) / length)},scale=1280:720,fps=30,tpad=stop_mode=clone:stop_duration=600`
  } else {
    const png = path.join(build, `${i}.png`)
    await page.setContent(`<body style="margin:0;height:720px;padding:90px;box-sizing:border-box;background:#1e1b4b;color:#fff;font-family:Segoe UI"><h1 style="font-size:52px">${part.title}</h1><ul style="font-size:32px;line-height:2">${part.points.map(p => `<li>${p}</li>`).join('')}</ul></body>`)
    await page.screenshot({ path: png })
    input = ['-loop', '1', '-i', png]
    filter = 'fps=30'
  }
  run([...input, '-i', wav, '-map', '0:v', '-map', '1:a', '-vf', filter, '-af', 'apad', '-t', String(length),
    '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-ar', '44100', '-ac', '2', out])
  list.push(`file '${i}.mp4'`)
  console.log('Part', i + 1, 'done')
}
await browser.close()

const txt = path.join(build, 'list.txt')
writeFileSync(txt, list.join('\n'))
const final = path.join(here, 'final.mp4')
run(['-f', 'concat', '-safe', '0', '-i', txt, '-c', 'copy', final])
console.log('Video length:', Math.round(seconds(final)), 'seconds')