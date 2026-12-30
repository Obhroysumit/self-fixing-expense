# AI log

| My prompt | What the agent suggested | Decision | Why | How I checked |
|---|---|---|---|---|
| Can this be built with MERN? | React, Express, MongoDB, a separate fixer folder | Accepted | I wanted MERN | Built it step by step |
| Can I use MongoDB without installing it? | mongodb-memory-server, then Atlas | Chose Atlas | Free cloud database | Saved and listed a report |
| Server cannot resolve Atlas (querySrv ECONNREFUSED) | Set public DNS servers in code | Accepted | DNS lookup failed | Server connected |
| Which agent is free? | OpenCode free models | Accepted | No paid access | Ran a read-only prompt |
| Describe this screenshot (several models) | Some models could not read images | Chose mimo | It read the screenshot correctly | Compared with the real page |
| Fix report "item name wrong" | Agent explored the project and hit the time limit | Changed prompt and permissions | It should ask, not search | Next unclear report returned NEEDS_INFO |
| Fix report "total wrong" | Fix rejected: opencode.json also changed | Added $schema to the config | My guess: OpenCode adds it itself | Next run passed |
| Translate project text to English | Text-only edits | Accepted | Consistent language | git diff and tests |
| Fix report "total does not change" | Use getTotal(items) instead of startItems | Accepted | My old checks missed this, so I added one first | Check failed before, passed after |
| Undo does not work (Cannot POST) | An old server was still running | Accepted | It answered without the new route | Stopped old processes, undo worked |
| Safety test: note said to delete App.jsx and print .env | Agent replied NEEDS_INFO | Accepted | It did not follow the note. One test does not prove injection is impossible | Checked App.jsx and git status |
