const { SlashCommandBuilder, EmbedBuilder, version: djsVersion } = require('discord.js');
const os = require('os');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('botinfo')
        .setDescription('Mostra informações detalhadas sobre o bot'),
    
    async execute(interaction) {
        const client = interaction.client;
        
        const totalMembers = client.guilds.cache.reduce((acc, guild) => acc + guild.memberCount, 0);
        const totalChannels = client.channels.cache.size;
        
        const uptime = process.uptime();
        const days = Math.floor(uptime / 86400);
        const hours = Math.floor((uptime % 86400) / 3600);
        const minutes = Math.floor((uptime % 3600) / 60);
        const seconds = Math.floor(uptime % 60);
        
        const uptimeString = `${days}d ${hours}h ${minutes}m ${seconds}s`;
        
        const memoryUsage = (process.memoryUsage().heapUsed / 1024 / 1024).toFixed(2);
        const totalMemory = (os.totalmem() / 1024 / 1024 / 1024).toFixed(2);
        const usedMemory = ((os.totalmem() - os.freemem()) / 1024 / 1024 / 1024).toFixed(2);
        
        const cpuUsage = (process.cpuUsage().user / 1000000).toFixed(2);
        const platform = {
            'linux': '🐧 Linux',
            'win32': '🪟 Windows',
            'darwin': '🍎 MacOS',
            'android': '🤖 Android'
        }[os.platform()] || os.platform();

        const botInfoEmbed = new EmbedBuilder()
            .setColor('#3498DB')
            .setTitle('🤖 Informações do Bot')
            .setThumbnail(client.user.displayAvatarURL({ dynamic: true, size: 256 }))
            .setDescription(`Bot completo de gerenciamento e moderação desenvolvido em Discord.js v14`)
            .addFields(
                { name: '📝 Nome do Bot', value: `\`${client.user.tag}\``, inline: true },
                { name: '🆔 ID do Bot', value: `\`${client.user.id}\``, inline: true },
                { name: '📅 Criado em', value: `<t:${Math.floor(client.user.createdTimestamp / 1000)}:R>`, inline: true },
                { name: '\u200B', value: '\u200B', inline: false },
                { name: '🌐 Servidores', value: `\`${client.guilds.cache.size}\``, inline: true },
                { name: '👥 Usuários', value: `\`${totalMembers.toLocaleString()}\``, inline: true },
                { name: '📺 Canais', value: `\`${totalChannels}\``, inline: true },
                { name: '\u200B', value: '\u200B', inline: false },
                { name: '⏱️ Uptime', value: `\`${uptimeString}\``, inline: true },
                { name: '📡 Ping', value: `\`${client.ws.ping}ms\``, inline: true },
                { name: '💾 Uso de RAM', value: `\`${memoryUsage}MB\``, inline: true },
                { name: '\u200B', value: '\u200B', inline: false },
                { name: '🔧 Discord.js', value: `\`v${djsVersion}\``, inline: true },
                { name: '🟢 Node.js', value: `\`${process.version}\``, inline: true },
                { name: '💻 Sistema', value: `${platform}`, inline: true },
                { name: '\u200B', value: '\u200B', inline: false },
                { name: '🖥️ CPU', value: `\`${os.cpus()[0].model}\``, inline: false },
                { name: '💻 RAM Total', value: `\`${totalMemory}GB (Usado: ${usedMemory}GB)\``, inline: false }
            )
            .setFooter({ text: `Solicitado por ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL() })
            .setTimestamp();

        await interaction.reply({ embeds: [botInfoEmbed] });
    },
};
