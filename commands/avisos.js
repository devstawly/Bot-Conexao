const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const fs = require('fs');
const path = require('path');

const warningsFile = path.join(__dirname, '../warnings.json');

function getWarnings() {
    if (!fs.existsSync(warningsFile)) {
        fs.writeFileSync(warningsFile, '{}');
        return {};
    }
    return JSON.parse(fs.readFileSync(warningsFile, 'utf8'));
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('avisos')
        .setDescription('Ver avisos de um usuário')
        .addUserOption(option =>
            option.setName('usuário')
                .setDescription('Usuário para ver os avisos (deixe vazio para ver os seus)')
                .setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),
    
    async execute(interaction) {
        const target = interaction.options.getUser('usuário') || interaction.user;
        const warnings = getWarnings();
        const guildId = interaction.guild.id;
        const userId = target.id;

        const userWarnings = warnings[guildId]?.[userId] || [];

        if (userWarnings.length === 0) {
            return interaction.reply({
                content: `✅ ${target.tag} não possui avisos!`,
                flags: 64
            });
        }

        const embed = new EmbedBuilder()
            .setColor('#3498DB')
            .setTitle(`⚠️ Avisos de ${target.tag}`)
            .setThumbnail(target.displayAvatarURL({ dynamic: true }))
            .setDescription(`Total de avisos: **${userWarnings.length}/3**`)
            .setTimestamp();

        userWarnings.forEach((warn, index) => {
            embed.addFields({
                name: `Aviso #${index + 1}`,
                value: `**Motivo:** ${warn.reason}\n**Moderador:** ${warn.moderator}\n**Data:** <t:${Math.floor(warn.timestamp / 1000)}:R>`,
                inline: false
            });
        });

        await interaction.reply({ embeds: [embed], flags: 64 });
    },
};
