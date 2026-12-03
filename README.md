# sjeikbot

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