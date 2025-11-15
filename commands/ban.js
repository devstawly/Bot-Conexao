const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ban')
        .setDescription('Banir um usuário do servidor')
        .addUserOption(option =>
            option.setName('usuário')
                .setDescription('Usuário a ser banido')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('motivo')
                .setDescription('Motivo do banimento')
                .setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),
    
    async execute(interaction) {
        const target = interaction.options.getUser('usuário');
        const reason = interaction.options.getString('motivo') || 'Nenhum motivo fornecido';

        if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.BanMembers)) {
            return interaction.reply({ 
                content: '❌ Não tenho permissão para banir membros!', 
                flags: 64 
            });
        }

        if (target.id === interaction.user.id) {
            return interaction.reply({ 
                content: '❌ Você não pode banir a si mesmo!', 
                flags: 64 
            });
        }

        if (target.id === interaction.client.user.id) {
            return interaction.reply({ 
                content: '❌ Não posso banir a mim mesmo!', 
                flags: 64 
            });
        }

        const member = await interaction.guild.members.fetch(target.id).catch(() => null);
        
        if (member) {
            if (member.roles.highest.position >= interaction.member.roles.highest.position) {
                return interaction.reply({ 
                    content: '❌ Você não pode banir alguém com cargo igual ou superior ao seu!', 
                    flags: 64 
                });
            }

            if (member.roles.highest.position >= interaction.guild.members.me.roles.highest.position) {
                return interaction.reply({ 
                    content: '❌ Não posso banir alguém com cargo igual ou superior ao meu!', 
                    flags: 64 
                });
            }
        }

        try {
            await interaction.guild.members.ban(target, { reason: `${reason} | Por: ${interaction.user.tag}` });

            const banEmbed = new EmbedBuilder()
                .setColor('#3498DB')
                .setTitle('🔨 Usuário Banido')
                .setThumbnail(target.displayAvatarURL({ dynamic: true }))
                .addFields(
                    { name: '👤 Usuário', value: `${target.tag} (${target.id})`, inline: true },
                    { name: '👮 Moderador', value: `${interaction.user.tag}`, inline: true },
                    { name: '📝 Motivo', value: reason, inline: false }
                )
                .setTimestamp();

            const logChannel = interaction.guild.channels.cache.get('1428564681315979277');
            if (logChannel) {
                const logEmbed = new EmbedBuilder()
                    .setColor('#3498DB')
                    .setTitle('🔨 Banimento Aplicado')
                    .setDescription(`Um membro foi banido do servidor`)
                    .addFields(
                        { name: '👤 Usuário Banido', value: `${target.tag} (${target.id})`, inline: true },
                        { name: '👮 Moderador', value: `${interaction.user.tag} (${interaction.user.id})`, inline: true },
                        { name: '📝 Motivo', value: reason, inline: false }
                    )
                    .setThumbnail(target.displayAvatarURL({ dynamic: true }))
                    .setFooter({ text: 'Sistema de Moderação' })
                    .setTimestamp();

                await logChannel.send({ embeds: [logEmbed] });
            }

            await interaction.reply({ embeds: [banEmbed] });
        } catch (error) {
            console.error('Erro ao banir usuário:', error);
            await interaction.reply({ 
                content: '❌ Erro ao banir o usuário. Verifique as permissões do bot.', 
                flags: 64 
            });
        }
    },
};
