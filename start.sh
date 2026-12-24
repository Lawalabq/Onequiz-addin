#!/bin/bash

GITBASH="/c/Program Files/Git/git-bash.exe"

cmd.exe /c start "" "$GITBASH" -c "cd /c/Users/alqud/Desktop/2026/Onequiz-addin/Onequiz && npm run dev-server; exec bash"

cmd.exe /c start "" "$GITBASH" -c "cd /c/Users/alqud/Desktop/2026/Onequiz-addin/server && npx nodemon server.js; exec bash"
