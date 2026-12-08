# sjeikbot

A small Twitch chat bot i created for a friend.

## Installation
- Install Node, npm and git.
- clone the repository and install dependencies
```bash
git clone https://github.com/wnsnk/sjeikbot.git
cd sjeikbot
npm install
```
## Authorization
### Environment variables
- Rename .env.example to .env
#### On Linux/ MacOS:
```bash
cp .env.example .env
```
#### On Windows:
```powershell
Copy-Item .env.example .env
```
- Use a text editor to fill in the required fields.

The first time you run the bot it will open your webbrowser and you will be prompted to authorize the bot with your twitch account. If you accept the bot gets a User Acces Token and a Refresh Token (and will automatically insert these in the .env file). The next time you start the bot it will check if you User Access Token is still valid and try to automatically generate a new User Access Token via the refresh token. Except when the refresh token is invalid or revoked. Then the bot will open your webbrowser and ask you to authorize the bot again.
## Updating the bot
```bash
git pull
npm install
```
## Running the bot
```bash
node bot.js
```
On windows you can double click start-sjeikbot.bat