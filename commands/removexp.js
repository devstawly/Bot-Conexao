const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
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

function saveXPData(data) {
    fs.writeFileSync(xpFile, JSON.stringify(data, null, 2));
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('removexp')
        .setDescription('Remove/Reseta o XP de um usuário')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addUserOption(option =>
            option.setName('usuario')
                .setDescription('Usuário para remover XP')
                .setRequired(true)),
    
    async execute(interaction) {
        const user = interaction.options.getUser('usuario');

        const xpData = getXPData();
        
        if (!xpData[user.id]) {
            return interaction.reply({
                content: `❌ ${user.tag} não possui XP registrado!`,
                flags: 64
            });
        }

        const oldXP = xpData[user.id].xp;
        const oldLevel = xpData[user.id].level;
        const oldMessages = xpData[user.id].messages || 0;

        delete xpData[user.id];
        saveXPData(xpData);

        const embed = new EmbedBuilder()
            .setColor('#3498DB')
            .setTitle('🗑️ XP Removido')
            .setDescription(`Todo o progresso de ${user} foi resetado!`)
            .addFields(
                { name: '👤 Usuário', value: user.tag, inline: true },
                { name: '📊 XP Perdido', value: `${oldXP} XP`, inline: true },
                { name: '📉 Nível Perdido', value: `Nível ${oldLevel}`, inline: true },
                { name: '💬 Mensagens', value: `${oldMessages} mensagens`, inline: true },
                { name: '🛠️ Removido por', value: interaction.user.tag, inline: false }
            )
            .setThumbnail(user.displayAvatarURL({ dynamic: true }))
            .setFooter({ text: `Ação realizada por ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL() })
            .setTimestamp();

        await interaction.reply({ embeds: [embed] });
    },
};
