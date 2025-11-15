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
        .setName('remover-aviso')
        .setDescription('Remover um aviso específico de um usuário')
        .addUserOption(option =>
            option.setName('usuário')
                .setDescription('Usuário para remover o aviso')
                .setRequired(true))
        .addIntegerOption(option =>
            option.setName('número')
                .setDescription('Número do aviso a ser removido (1, 2 ou 3)')
                .setRequired(true)
                .setMinValue(1)
                .setMaxValue(3))
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),
    
    async execute(interaction) {
        const target = interaction.options.getUser('usuário');
        const warningNumber = interaction.options.getInteger('número');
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

        if (warningNumber > userWarnings.length) {
            return interaction.reply({
                content: `❌ ${target.tag} possui apenas ${userWarnings.length} aviso(s). Não é possível remover o aviso #${warningNumber}.`,
                flags: 64
            });
        }

        const removedWarning = userWarnings[warningNumber - 1];
        userWarnings.splice(warningNumber - 1, 1);

        if (!warnings[guildId]) {
            warnings[guildId] = {};
        }
        warnings[guildId][userId] = userWarnings;
        saveWarnings(warnings);

        const embed = new EmbedBuilder()
            .setColor('#3498DB')
            .setTitle('✅ Aviso Removido')
            .setDescription(`Um aviso foi removido com sucesso!`)
            .addFields(
                { name: '👤 Usuário', value: `${target.tag} (${target.id})`, inline: true },
                { name: '👮 Moderador', value: `${interaction.user.tag}`, inline: true },
                { name: '📊 Avisos Restantes', value: `${userWarnings.length}/3`, inline: true },
                { name: '🗑️ Aviso Removido #' + warningNumber, value: `**Motivo:** ${removedWarning.reason}\n**Aplicado por:** ${removedWarning.moderator}\n**Data:** <t:${Math.floor(removedWarning.timestamp / 1000)}:R>`, inline: false }
            )
            .setThumbnail(target.displayAvatarURL({ dynamic: true }))
            .setTimestamp();

        const logChannel = interaction.guild.channels.cache.get('1428564681315979277');
        if (logChannel) {
            const logEmbed = new EmbedBuilder()
                .setColor('#3498DB')
                .setTitle('✅ Aviso Removido')
                .setDescription(`Um aviso foi removido de um membro`)
                .addFields(
                    { name: '👤 Usuário', value: `${target.tag} (${target.id})`, inline: true },
                    { name: '👮 Moderador', value: `${interaction.user.tag} (${interaction.user.id})`, inline: true },
                    { name: '📊 Avisos Restantes', value: `${userWarnings.length}/3`, inline: true },
                    { name: '🗑️ Aviso Removido', value: `**Motivo:** ${removedWarning.reason}\n**Aplicado por:** ${removedWarning.moderator}`, inline: false }
                )
                .setThumbnail(target.displayAvatarURL({ dynamic: true }))
                .setFooter({ text: 'Sistema de Avisos' })
                .setTimestamp();

            await logChannel.send({ embeds: [logEmbed] });
        }

        await interaction.reply({ embeds: [embed] });
    },
};
