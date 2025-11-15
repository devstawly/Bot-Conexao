const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('descastigar')
        .setDescription('Remove o timeout de um usuário')
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
        .addUserOption(option =>
            option.setName('usuario')
                .setDescription('O usuário para remover o timeout')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('motivo')
                .setDescription('Motivo para remover o timeout')
                .setRequired(false)),
    
    async execute(interaction) {
        const target = interaction.options.getMember('usuario');
        const motivo = interaction.options.getString('motivo') || 'Sem motivo especificado';

        if (!target) {
            return interaction.reply({
                content: '❌ Não foi possível encontrar este usuário no servidor!',
                flags: 64
            });
        }

        if (!target.isCommunicationDisabled()) {
            return interaction.reply({
                content: '❌ Este usuário não está com timeout!',
                flags: 64
            });
        }

        if (!interaction.member.permissions.has(PermissionFlagsBits.ModerateMembers)) {
            return interaction.reply({
                content: '❌ Você não tem permissão para remover timeouts!',
                flags: 64
            });
        }

        if (target.roles.highest.position >= interaction.member.roles.highest.position && interaction.guild.ownerId !== interaction.user.id) {
            return interaction.reply({
                content: '❌ Você não pode remover o timeout de alguém com cargo igual ou superior ao seu!',
                flags: 64
            });
        }

        try {
            await target.timeout(null, motivo);

            const successEmbed = new EmbedBuilder()
                .setColor('#3498DB')
                .setTitle('✅ Timeout Removido')
                .setDescription(`O timeout de ${target} foi removido com sucesso!`)
                .addFields(
                    { name: '👤 Usuário', value: `${target.user.tag} (${target.user})`, inline: true },
                    { name: '🛡️ Moderador', value: `${interaction.user.tag}`, inline: true },
                    { name: '📝 Motivo', value: motivo, inline: false }
                )
                .setThumbnail(target.user.displayAvatarURL({ dynamic: true }))
                .setFooter({ text: `ID do Usuário: ${target.user.id}` })
                .setTimestamp();

            const logChannel = interaction.guild.channels.cache.get('1428564681315979277');
            if (logChannel) {
                const logEmbed = new EmbedBuilder()
                    .setColor('#3498DB')
                    .setTitle('✅ Timeout Removido')
                    .setDescription(`O timeout de um membro foi removido`)
                    .addFields(
                        { name: '👤 Usuário', value: `${target.user.tag} (${target.id})`, inline: true },
                        { name: '👮 Moderador', value: `${interaction.user.tag} (${interaction.user.id})`, inline: true },
                        { name: '📝 Motivo', value: motivo, inline: false }
                    )
                    .setThumbnail(target.user.displayAvatarURL({ dynamic: true }))
                    .setFooter({ text: 'Sistema de Moderação' })
                    .setTimestamp();

                await logChannel.send({ embeds: [logEmbed] });
            }

            await interaction.reply({ embeds: [successEmbed] });

            try {
                const dmEmbed = new EmbedBuilder()
                    .setColor('#3498DB')
                    .setTitle('✅ Seu Timeout foi Removido')
                    .setDescription(`Seu timeout no servidor **${interaction.guild.name}** foi removido!`)
                    .addFields(
                        { name: '🛡️ Removido por', value: interaction.user.tag, inline: true },
                        { name: '📝 Motivo', value: motivo, inline: false }
                    )
                    .setThumbnail(interaction.guild.iconURL({ dynamic: true }))
                    .setTimestamp();

                await target.send({ embeds: [dmEmbed] });
            } catch (error) {
                console.log(`Não foi possível enviar DM para ${target.user.tag}`);
            }

        } catch (error) {
            console.error('Erro ao remover timeout:', error);
            await interaction.reply({
                content: '❌ Ocorreu um erro ao tentar remover o timeout. Verifique as permissões do bot!',
                flags: 64
            });
        }
    },
};
