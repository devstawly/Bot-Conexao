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
        .setName('avisar')
        .setDescription('Avisar um usuário (3 avisos = banimento automático)')
        .addUserOption(option =>
            option.setName('usuário')
                .setDescription('Usuário a ser avisado')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('motivo')
                .setDescription('Motivo do aviso')
                .setRequired(true))
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),
    
    async execute(interaction) {
        const target = interaction.options.getMember('usuário');
        const reason = interaction.options.getString('motivo');

        if (!target) {
            return interaction.reply({ 
                content: '❌ Usuário não encontrado no servidor!', 
                flags: 64 
            });
        }

        if (target.id === interaction.user.id) {
            return interaction.reply({ 
                content: '❌ Você não pode avisar a si mesmo!', 
                flags: 64 
            });
        }

        if (target.id === interaction.client.user.id) {
            return interaction.reply({ 
                content: '❌ Não posso me avisar!', 
                flags: 64 
            });
        }

        if (target.user.bot) {
            return interaction.reply({ 
                content: '❌ Não é possível avisar bots!', 
                flags: 64 
            });
        }

        if (target.roles.highest.position >= interaction.member.roles.highest.position) {
            return interaction.reply({ 
                content: '❌ Você não pode avisar alguém com cargo igual ou superior ao seu!', 
                flags: 64 
            });
        }

        try {
            const warnings = getWarnings();
            const guildId = interaction.guild.id;
            const userId = target.id;

            if (!warnings[guildId]) {
                warnings[guildId] = {};
            }

            if (!warnings[guildId][userId]) {
                warnings[guildId][userId] = [];
            }

            const warningData = {
                reason: reason,
                moderator: interaction.user.tag,
                moderatorId: interaction.user.id,
                timestamp: Date.now()
            };

            warnings[guildId][userId].push(warningData);
            const totalWarnings = warnings[guildId][userId].length;

            saveWarnings(warnings);

            const warnEmbed = new EmbedBuilder()
                .setColor('#3498DB')
                .setTitle('⚠️ Usuário Avisado')
                .setThumbnail(target.user.displayAvatarURL({ dynamic: true }))
                .addFields(
                    { name: '👤 Usuário', value: `${target.user.tag} (${target.id})`, inline: true },
                    { name: '👮 Moderador', value: `${interaction.user.tag}`, inline: true },
                    { name: '📊 Total de Avisos', value: `${totalWarnings}/3`, inline: true },
                    { name: '📝 Motivo', value: reason, inline: false }
                )
                .setFooter({ text: totalWarnings >= 3 ? 'Limite de avisos atingido!' : `Avisos restantes: ${3 - totalWarnings}` })
                .setTimestamp();

            const logChannel = interaction.guild.channels.cache.get('1428564681315979277');
            if (logChannel) {
                const logEmbed = new EmbedBuilder()
                    .setColor('#3498DB')
                    .setTitle('⚠️ Aviso Aplicado')
                    .setDescription(`Um aviso foi aplicado a um membro`)
                    .addFields(
                        { name: '👤 Usuário', value: `${target.user.tag} (${target.id})`, inline: true },
                        { name: '👮 Moderador', value: `${interaction.user.tag} (${interaction.user.id})`, inline: true },
                        { name: '📊 Avisos', value: `${totalWarnings}/3`, inline: true },
                        { name: '📝 Motivo', value: reason, inline: false }
                    )
                    .setThumbnail(target.user.displayAvatarURL({ dynamic: true }))
                    .setFooter({ text: 'Sistema de Avisos' })
                    .setTimestamp();

                await logChannel.send({ embeds: [logEmbed] });
            }

            if (totalWarnings >= 3) {
                warnEmbed.setColor('#3498DB');
                
                try {
                    await target.send({
                        embeds: [new EmbedBuilder()
                            .setColor('#3498DB')
                            .setTitle('🔨 Você foi banido!')
                            .setDescription(`Você atingiu o limite de 3 avisos no servidor **${interaction.guild.name}** e foi banido automaticamente.`)
                            .addFields(
                                { name: '📝 Último Motivo', value: reason, inline: false }
                            )
                            .setTimestamp()]
                    }).catch(() => {});

                    await interaction.guild.members.ban(target, { 
                        reason: `Banimento automático - 3 avisos atingidos | Último aviso por: ${interaction.user.tag}` 
                    });

                    warnings[guildId][userId] = [];
                    saveWarnings(warnings);

                    const banEmbed = new EmbedBuilder()
                        .setColor('#3498DB')
                        .setTitle('🔨 Banimento Automático')
                        .setDescription(`${target.user.tag} foi banido automaticamente por atingir 3 avisos!`)
                        .addFields(
                            { name: '👤 Usuário', value: `${target.user.tag} (${target.id})`, inline: true },
                            { name: '📊 Avisos', value: '3/3', inline: true },
                            { name: '📝 Último Motivo', value: reason, inline: false }
                        )
                        .setThumbnail(target.user.displayAvatarURL({ dynamic: true }))
                        .setTimestamp();

                    if (logChannel) {
                        await logChannel.send({ embeds: [banEmbed] });
                    }

                    await interaction.reply({ embeds: [warnEmbed, banEmbed] });
                } catch (error) {
                    console.error('Erro ao banir usuário:', error);
                    await interaction.reply({ 
                        content: '⚠️ Aviso aplicado, mas ocorreu um erro ao banir o usuário automaticamente.', 
                        flags: 64 
                    });
                }
            } else {
                try {
                    await target.send({
                        embeds: [new EmbedBuilder()
                            .setColor('#3498DB')
                            .setTitle('⚠️ Você recebeu um aviso!')
                            .setDescription(`Você recebeu um aviso no servidor **${interaction.guild.name}**`)
                            .addFields(
                                { name: '📝 Motivo', value: reason, inline: false },
                                { name: '📊 Avisos', value: `${totalWarnings}/3`, inline: true },
                                { name: '⚠️ Atenção', value: totalWarnings >= 2 ? 'Próximo aviso resultará em banimento!' : `${3 - totalWarnings} avisos restantes`, inline: true }
                            )
                            .setTimestamp()]
                    }).catch(() => {});
                } catch (error) {
                    console.log('Não foi possível enviar DM ao usuário');
                }

                await interaction.reply({ embeds: [warnEmbed] });
            }

        } catch (error) {
            console.error('Erro ao avisar usuário:', error);
            await interaction.reply({ 
                content: '❌ Erro ao aplicar o aviso.', 
                flags: 64 
            });
        }
    },
};
