# Discord Bot - Complete Server Management System

A comprehensive Discord bot built with Discord.js v14, offering advanced moderation, engagement features, and server management tools.

## Features

### Moderation
- `/ban` - Ban users with optional message deletion
- `/unban` - Unban users by ID
- `/limpar` - Mass delete messages (up to 100)
- `/castigar` - Timeout/mute users
- `/descastigar` - Remove timeouts

### Social Interaction
- `/beijar` - Kiss another user with anime GIFs
- `/abracar` - Hug another user with anime GIFs
- `/tapear` - Slap another user with anime GIFs

### XP/Level System
- `/rank` - View your rank card
- `/leaderboard` - View server leaderboard
- `/setxp` - Set user XP (admin only)
- `/removexp` - Remove user XP (admin only)

### Ticket System
- `/setup-ticket` - Configure ticket system
- Multi-category support (Suporte, Bugs)
- Private voice channels for tickets
- Staff assignment and notifications

### Reporting System
- `/setup-denuncia` - Configure reporting system
- Anonymous complaint submission
- Report users, staff, or understand punishments

### Utility
- `/ping` - Check bot latency
- `/botinfo` - View bot information
- `/serverinfo` - View server statistics
- `/ajuda` - Help command
- `/regras` - Display server rules

### Automation
- Auto-role assignment for new members
- Welcome messages with member count
- Invite tracking system
- Activity status rotation
- Event logging (messages, user changes, etc.)

### Giveaways
- `/sorteio` - Create interactive giveaways
- Customizable prize, duration, and winner count

## Setup Instructions

### 1. Create a Discord Bot

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Click "New Application" and give it a name
3. Go to the "Bot" section and click "Add Bot"
4. Under "Privileged Gateway Intents", enable:
   - Presence Intent
   - Server Members Intent
   - Message Content Intent
5. Copy the bot token (you'll need this for Replit Secrets)

### 2. Configure Replit Secrets

Add the following secrets in the Replit Secrets panel:

- **DISCORD_TOKEN** (Required): Your Discord bot token
- **CLIENT_ID** (Optional): Your application ID from Discord Developer Portal
- **GUILD_ID** (Optional): Your Discord server ID for guild-specific commands

### 3. Invite the Bot to Your Server

Use this URL format (replace `YOUR_CLIENT_ID` with your application ID):
```
https://discord.com/oauth2/authorize?client_id=YOUR_CLIENT_ID&permissions=8&scope=bot%20applications.commands
```

Or use the Discord Developer Portal to generate an invite link with these permissions:
- Administrator (or specific permissions as needed)
- Use Application Commands

### 4. Configure Server Settings

Edit `config.js` to match your server's configuration:

```javascript
module.exports = {
    autoRoles: ["ROLE_ID_1", "ROLE_ID_2"], // Roles to assign to new members
    welcomeChannel: "CHANNEL_ID",          // Welcome message channel
    inviteChannel: "CHANNEL_ID",           // Invite tracking channel
    inviteLogsChannel: "CHANNEL_ID",       // Invite logs channel
    ticketCategory: "CATEGORY_ID",         // Ticket category
    reportCategory: "CATEGORY_ID",         // Report category
    staffRole: "ROLE_ID",                  // Staff role for tickets
    // ... other configurations
};
```

### 5. Run the Bot

The bot will automatically start when you add the `DISCORD_TOKEN` secret. It will:
1. Deploy all slash commands to your server
2. Connect to Discord
3. Start listening for events

## File Structure

```
├── commands/           # Slash command files
│   ├── ban.js
│   ├── ping.js
│   ├── rank.js
│   └── ...
├── events/            # Event handler files
│   ├── ready.js
│   ├── guildMemberAdd.js
│   ├── interactionCreate.js
│   └── ...
├── config.js          # Bot configuration
├── index.js           # Main bot file
├── deploy-commands.js # Command registration script
├── xp.json           # XP data storage
└── package.json      # Dependencies
```

## Environment Variables

Create a `.env` file (or use Replit Secrets) with:

```env
DISCORD_TOKEN=your_discord_bot_token_here
CLIENT_ID=your_client_id_here
GUILD_ID=your_guild_id_here
WELCOME_CHANNEL=channel_id
INVITE_CHANNEL=channel_id
INVITE_LOGS_CHANNEL=channel_id
TICKET_CATEGORY=category_id
REPORT_CATEGORY=category_id
STAFF_ROLE=role_id
AUTO_ROLES=role_id_1,role_id_2
```

See `.env.example` for a complete template.

## Dependencies

- **discord.js** (v14.23.2) - Discord API wrapper
- **canvas** (v3.2.0) - Image generation for rank cards
- **dotenv** (v17.2.3) - Environment variable management

## Support

For issues or questions, please refer to the [Discord.js documentation](https://discord.js.org/).

## License

ISC
