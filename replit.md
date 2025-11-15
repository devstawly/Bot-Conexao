# Discord Bot - Complete Server Management System

## Overview
This is a comprehensive Discord bot built with Discord.js v14 that provides server management, moderation, social features, XP/leveling system, ticket system, and reporting system. The bot runs as a Node.js console application and connects to Discord's gateway to handle events and commands.

## Recent Changes
- **2025-10-29**: Project imported and configured for Replit environment
  - Set up workflow to run the bot with `npm start`
  - Configured as console output type (backend service)
  - Dependencies already installed: discord.js, canvas, dotenv, axios

## Project Architecture

### Structure
```
├── commands/           # Slash command implementations
│   ├── moderation/     # Ban, kick, timeout, clear messages
│   ├── social/         # Kiss, hug, slap (with anime GIFs)
│   ├── xp-system/      # Rank, leaderboard, XP management
│   ├── tickets/        # Ticket system setup and management
│   ├── utility/        # Ping, info, help commands
│   └── ...
├── events/             # Discord event handlers
│   ├── ready.js        # Bot startup, command deployment
│   ├── interactionCreate.js  # Slash command handling
│   ├── guildMemberAdd.js     # Welcome messages, auto-roles
│   ├── messageCreate.js      # XP tracking
│   └── ...
├── config.js           # Centralized configuration
├── index.js            # Main entry point
├── xp.json            # XP data storage (file-based)
└── warnings.json      # User warnings storage
```

### Key Features
1. **Moderation**: Ban, unban, kick, timeout, clear messages, warning system
2. **XP/Leveling**: Message-based XP with rank cards (using canvas)
3. **Social Commands**: Anime GIF interactions (kiss, hug, slap)
4. **Ticket System**: Multi-category support with voice channels
5. **Reporting**: Anonymous complaint system
6. **Auto-moderation**: Auto-roles, welcome messages, invite tracking
7. **Activity Status**: Rotating status messages

### Required Secrets
- `DISCORD_TOKEN` (required): Discord bot token from Developer Portal
- `CLIENT_ID` (optional): Application ID for command deployment
- `GUILD_ID` (optional): Server ID for guild-specific commands

### Optional Environment Variables
- `WELCOME_CHANNEL`: Channel ID for welcome messages
- `INVITE_CHANNEL`: Channel ID for invite tracking
- `TICKET_CATEGORY`: Category ID for tickets
- `REPORT_CATEGORY`: Category ID for reports
- `STAFF_ROLE`: Role ID for staff members
- `AUTO_ROLES`: Comma-separated role IDs to auto-assign

## Technical Details

### Discord.js Configuration
- **Version**: 14.23.2
- **Intents**: Guilds, GuildMembers, GuildMessages, GuildInvites, MessageContent
- **Partials**: Channel, Message, GuildMember

### Data Storage
- File-based JSON storage for XP and warnings
- No external database required
- Data persists across restarts

### Dependencies
- **discord.js**: Discord API wrapper
- **canvas**: Generate rank card images
- **dotenv**: Environment variable management
- **axios**: HTTP requests for anime GIFs

## User Preferences
None recorded yet.
