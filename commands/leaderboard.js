const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');

const xpFile = path.join(__dirname, '../xp.json');

function getXPData() {
    if (!fs.existsSync(xpFile)) {
        fs.writeFileSync(xpFile, '{}');
        return {};
    }
    return JSON.parse(fs.readFileSync(xpFile, 'utf8'));
}

function calculateLevel(xp) {
    return Math.floor(0.1 * Math.sqrt(xp));
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('leaderboard')
        .setDescription('Visualizar o ranking dos top 10 usuários com mais XP'),
    
    async execute(interaction) {
        await interaction.deferReply();

        const xpData = getXPData();
        
        const leaderboard = Object.entries(xpData)
            .map(([id, data]) => ({ id, xp: data.xp, level: calculateLevel(data.xp), messages: data.messages || 0 }))
            .sort((a, b) => b.xp - a.xp)
            .slice(0, 10);

        if (leaderboard.length === 0) {
            return interaction.editReply({
                content: '❌ Ainda não há usuários com XP registrado!',
                flags: 64
            });
        }

        let description = '';
        for (let i = 0; i < leaderboard.length; i++) {
            const user = await interaction.client.users.fetch(leaderboard[i].id).catch(() => null);
            const medal = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `**${i + 1}.**`;
            const username = user ? user.tag : 'Usuário Desconhecido';
            
            description += `${medal} **${username}**\n`;
            description += `> Nível ${leaderboard[i].level} • ${leaderboard[i].xp} XP • ${leaderboard[i].messages} mensagens\n\n`;
        }

        const embed = new EmbedBuilder()
            .setColor('#3498DB')
            .setTitle('🏆 Ranking de XP - Top 10')
            .setDescription(description)
            .setThumbnail(interaction.guild.iconURL({ dynamic: true }))
            .setFooter({ text: `Solicitado por ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL() })
            .setTimestamp();

        await interaction.editReply({ embeds: [embed] });
    },
};
