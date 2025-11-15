const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('kick')
        .setDescription('Expulsar um usuário do servidor')
        .addUserOption(option =>
            option.setName('usuário')
                .setDescription('Usuário a ser expulso')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('motivo')
                .setDescription('Motivo da expulsão')
                .setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers),
    
    async execute(interaction) {
        const target = interaction.options.getMember('usuário');
        const reason = interaction.options.getString('motivo') || 'Nenhum motivo fornecido';

        if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.KickMembers)) {
            return interaction.reply({ 
                content: '❌ Não tenho permissão para expulsar membros!', 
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
                content: '❌ Você não pode expulsar a si mesmo!', 
                flags: 64 
            });
        }

        if (target.id === interaction.client.user.id) {
            return interaction.reply({ 
                content: '❌ Não posso expulsar a mim mesmo!', 
                flags: 64 
            });
        }

        if (target.roles.highest.position >= interaction.member.roles.highest.position) {
            return interaction.reply({ 
                content: '❌ Você não pode expulsar alguém com cargo igual ou superior ao seu!', 
                flags: 64 
            });
        }

        if (target.roles.highest.position >= interaction.guild.members.me.roles.highest.position) {
            return interaction.reply({ 
                content: '❌ Não posso expulsar alguém com cargo igual ou superior ao meu!', 
                flags: 64 
            });
        }

        try {
            await target.kick(`${reason} | Por: ${interaction.user.tag}`);

            const kickEmbed = new EmbedBuilder()
                .setColor('#3498DB')
                .setTitle('👢 Usuário Expulso')
                .setThumbnail(target.user.displayAvatarURL({ dynamic: true }))
                .addFields(
                    { name: '👤 Usuário', value: `${target.user.tag} (${target.id})`, inline: true },
                    { name: '👮 Moderador', value: `${interaction.user.tag}`, inline: true },
                    { name: '📝 Motivo', value: reason, inline: false }
                )
                .setTimestamp();

            const logChannel = interaction.guild.channels.cache.get('1428564681315979277');
            if (logChannel) {
                const logEmbed = new EmbedBuilder()
                    .setColor('#3498DB')
                    .setTitle('👢 Expulsão Aplicada')
                    .setDescription(`Um membro foi expulso do servidor`)
                    .addFields(
                        { name: '👤 Usuário Expulso', value: `${target.user.tag} (${target.id})`, inline: true },
                        { name: '👮 Moderador', value: `${interaction.user.tag} (${interaction.user.id})`, inline: true },
                        { name: '📝 Motivo', value: reason, inline: false }
                    )
                    .setThumbnail(target.user.displayAvatarURL({ dynamic: true }))
                    .setFooter({ text: 'Sistema de Moderação' })
                    .setTimestamp();

                await logChannel.send({ embeds: [logEmbed] });
            }

            await interaction.reply({ embeds: [kickEmbed] });
        } catch (error) {
            console.error('Erro ao expulsar usuário:', error);
            await interaction.reply({ 
                content: '❌ Erro ao expulsar o usuário. Verifique as permissões do bot.', 
                flags: 64 
            });
        }
    },
};
