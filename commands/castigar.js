const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('castigar')
        .setDescription('Castigar um usuário com timeout')
        .addUserOption(option =>
            option.setName('usuário')
                .setDescription('Usuário a ser castigado')
                .setRequired(true))
        .addIntegerOption(option =>
            option.setName('duração')
                .setDescription('Duração do castigo em minutos')
                .setRequired(true)
                .setMinValue(1)
                .setMaxValue(40320))
        .addStringOption(option =>
            option.setName('motivo')
                .setDescription('Motivo do castigo')
                .setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers),
    
    async execute(interaction) {
        const target = interaction.options.getMember('usuário');
        const duration = interaction.options.getInteger('duração');
        const reason = interaction.options.getString('motivo') || 'Nenhum motivo fornecido';

        if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.ModerateMembers)) {
            return interaction.reply({ 
                content: '❌ Não tenho permissão para castigar membros!', 
                flags: 64 
            });
        }

        if (!target) {
            return interaction.reply({ 
                content: '❌ Usuário não encontrado no servidor!', 
                flags: 64 
            });
        }

        if (target.id === interaction.user.id) {
            return interaction.reply({ 
                content: '❌ Você não pode castigar a si mesmo!', 
                flags: 64 
            });
        }

        if (target.id === interaction.client.user.id) {
            return interaction.reply({ 
                content: '❌ Não posso castigar a mim mesmo!', 
                flags: 64 
            });
        }

        if (target.roles.highest.position >= interaction.member.roles.highest.position) {
            return interaction.reply({ 
                content: '❌ Você não pode castigar alguém com cargo igual ou superior ao seu!', 
                flags: 64 
            });
        }

        if (target.roles.highest.position >= interaction.guild.members.me.roles.highest.position) {
            return interaction.reply({ 
                content: '❌ Não posso castigar alguém com cargo igual ou superior ao meu!', 
                flags: 64 
            });
        }

        if (target.isCommunicationDisabled()) {
            return interaction.reply({ 
                content: '❌ Este usuário já está castigado!', 
                flags: 64 
            });
        }

        try {
            const timeoutDuration = duration * 60 * 1000;
            await target.timeout(timeoutDuration, `${reason} | Por: ${interaction.user.tag}`);

            const timeoutEmbed = new EmbedBuilder()
                .setColor('#3498DB')
                .setTitle('⏱️ Usuário Castigado')
                .setThumbnail(target.user.displayAvatarURL({ dynamic: true }))
                .addFields(
                    { name: '👤 Usuário', value: `${target.user.tag} (${target.id})`, inline: true },
                    { name: '👮 Moderador', value: `${interaction.user.tag}`, inline: true },
                    { name: '⏰ Duração', value: `${duration} minutos`, inline: true },
                    { name: '📝 Motivo', value: reason, inline: false },
                    { name: '⏳ Expira em', value: `<t:${Math.floor((Date.now() + timeoutDuration) / 1000)}:R>`, inline: false }
                )
                .setTimestamp();

            const logChannel = interaction.guild.channels.cache.get('1428564681315979277');
            if (logChannel) {
                const logEmbed = new EmbedBuilder()
                    .setColor('#3498DB')
                    .setTitle('⏱️ Timeout Aplicado')
                    .setDescription(`Um membro foi silenciado temporariamente`)
                    .addFields(
                        { name: '👤 Usuário', value: `${target.user.tag} (${target.id})`, inline: true },
                        { name: '👮 Moderador', value: `${interaction.user.tag} (${interaction.user.id})`, inline: true },
                        { name: '⏰ Duração', value: `${duration} minutos`, inline: true },
                        { name: '📝 Motivo', value: reason, inline: false },
                        { name: '⏳ Expira em', value: `<t:${Math.floor((Date.now() + timeoutDuration) / 1000)}:R>`, inline: false }
                    )
                    .setThumbnail(target.user.displayAvatarURL({ dynamic: true }))
                    .setFooter({ text: 'Sistema de Moderação' })
                    .setTimestamp();

                await logChannel.send({ embeds: [logEmbed] });
            }

            await interaction.reply({ embeds: [timeoutEmbed] });
        } catch (error) {
            console.error('Erro ao castigar usuário:', error);
            await interaction.reply({ 
                content: '❌ Erro ao castigar o usuário. Verifique as permissões do bot.', 
                flags: 64 
            });
        }
    },
};
