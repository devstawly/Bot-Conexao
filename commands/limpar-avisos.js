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

function saveWarnings(data) {
    fs.writeFileSync(warningsFile, JSON.stringify(data, null, 2));
}

module.exports = {
    data: new SlashCommandBuilder()
        .setName('limpar-avisos')
        .setDescription('Limpar avisos de um usuário')
        .addUserOption(option =>
            option.setName('usuário')
                .setDescription('Usuário para limpar os avisos')
                .setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),
    
    async execute(interaction) {
        const target = interaction.options.getUser('usuário');
        const warnings = getWarnings();
        const guildId = interaction.guild.id;
        const userId = target.id;

        const userWarnings = warnings[guildId]?.[userId] || [];

        if (userWarnings.length === 0) {
            return interaction.reply({
                content: `✅ ${target.tag} não possui avisos para limpar!`,
                flags: 64
            });
        }

        const previousCount = userWarnings.length;
        
        if (!warnings[guildId]) {
            warnings[guildId] = {};
        }
        warnings[guildId][userId] = [];
        saveWarnings(warnings);

        const embed = new EmbedBuilder()
            .setColor('#3498DB')
            .setTitle('🧹 Avisos Limpos')
            .setDescription(`Os avisos de ${target.tag} foram limpos com sucesso!`)
            .addFields(
                { name: '👤 Usuário', value: `${target.tag} (${target.id})`, inline: true },
                { name: '👮 Moderador', value: `${interaction.user.tag}`, inline: true },
                { name: '📊 Avisos Removidos', value: `${previousCount}`, inline: true }
            )
            .setThumbnail(target.displayAvatarURL({ dynamic: true }))
            .setTimestamp();

        const logChannel = interaction.guild.channels.cache.get('1428564681315979277');
        if (logChannel) {
            await logChannel.send({ embeds: [embed] });
        }

        await interaction.reply({ embeds: [embed] });
    },
};
