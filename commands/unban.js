const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('unban')
        .setDescription('Desbanir um usuário do servidor')
        .addStringOption(option =>
            option.setName('id')
                .setDescription('ID do usuário a ser desbanido')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('motivo')
                .setDescription('Motivo do desbanimento')
                .setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),
    
    async execute(interaction) {
        const userId = interaction.options.getString('id');
        const reason = interaction.options.getString('motivo') || 'Nenhum motivo fornecido';

        if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.BanMembers)) {
            return interaction.reply({ 
                content: '❌ Não tenho permissão para desbanir membros!', 
                flags: 64 
            });
        }

        try {
            const bannedUsers = await interaction.guild.bans.fetch();
            const bannedUser = bannedUsers.find(ban => ban.user.id === userId);

            if (!bannedUser) {
                return interaction.reply({ 
                    content: '❌ Este usuário não está banido ou o ID está incorreto!', 
                    flags: 64 
                });
            }

            await interaction.guild.members.unban(userId, `${reason} | Por: ${interaction.user.tag}`);

            const unbanEmbed = new EmbedBuilder()
                .setColor('#3498DB')
                .setTitle('✅ Usuário Desbanido')
                .setThumbnail(bannedUser.user.displayAvatarURL({ dynamic: true }))
                .addFields(
                    { name: '👤 Usuário', value: `${bannedUser.user.tag} (${bannedUser.user.id})`, inline: true },
                    { name: '👮 Moderador', value: `${interaction.user.tag}`, inline: true },
                    { name: '📝 Motivo', value: reason, inline: false }
                )
                .setTimestamp();

            const logChannel = interaction.guild.channels.cache.get('1428564681315979277');
            if (logChannel) {
                const logEmbed = new EmbedBuilder()
                    .setColor('#3498DB')
                    .setTitle('✅ Desbanimento Aplicado')
                    .setDescription(`Um usuário foi desbanido do servidor`)
                    .addFields(
                        { name: '👤 Usuário', value: `${bannedUser.user.tag} (${bannedUser.user.id})`, inline: true },
                        { name: '👮 Moderador', value: `${interaction.user.tag} (${interaction.user.id})`, inline: true },
                        { name: '📝 Motivo', value: reason, inline: false }
                    )
                    .setThumbnail(bannedUser.user.displayAvatarURL({ dynamic: true }))
                    .setFooter({ text: 'Sistema de Moderação' })
                    .setTimestamp();

                await logChannel.send({ embeds: [logEmbed] });
            }

            await interaction.reply({ embeds: [unbanEmbed] });
        } catch (error) {
            console.error('Erro ao desbanir usuário:', error);
            await interaction.reply({ 
                content: '❌ Erro ao desbanir o usuário. Verifique se o ID está correto.', 
                flags: 64 
            });
        }
    },
};
