const { EmbedBuilder, PermissionFlagsBits, AuditLogEvent } = require('discord.js');

module.exports = {
    name: 'channelUpdate',
    async execute(oldChannel, newChannel) {
        if (!oldChannel.guild || oldChannel.type === 4) return;

        const logChannel = newChannel.guild.channels.cache.get('1428564681315979277');
        if (!logChannel) return;

        try {
            const everyoneRole = newChannel.guild.roles.everyone;
            
            const oldPerms = oldChannel.permissionOverwrites.cache.get(everyoneRole.id);
            const newPerms = newChannel.permissionOverwrites.cache.get(everyoneRole.id);

            const oldSendMessages = oldPerms?.deny.has(PermissionFlagsBits.SendMessages);
            const newSendMessages = newPerms?.deny.has(PermissionFlagsBits.SendMessages);

            const auditLogs = await newChannel.guild.fetchAuditLogs({
                type: AuditLogEvent.ChannelUpdate,
                limit: 1,
            });

            const logEntry = auditLogs.entries.first();
            const executor = logEntry?.executor || { tag: 'Desconhecido', id: 'N/A' };

            if (!oldSendMessages && newSendMessages) {
                const lockEmbed = new EmbedBuilder()
                    .setColor('#3498DB')
                    .setTitle('🔒 Canal Trancado')
                    .setDescription(`Um canal foi trancado`)
                    .addFields(
                        { name: '📍 Canal', value: `${newChannel} (${newChannel.name})`, inline: true },
                        { name: '👮 Moderador', value: `${executor.tag} (${executor.id})`, inline: true },
                        { name: '🔐 Tipo', value: newChannel.type === 0 ? 'Texto' : newChannel.type === 2 ? 'Voz' : 'Outro', inline: true }
                    )
                    .setThumbnail('https://i.imgur.com/k3IZFFP.gif')
                    .setFooter({ text: 'Sistema de Moderação' })
                    .setTimestamp();

                await logChannel.send({ embeds: [lockEmbed] });
            }

            if (oldSendMessages && !newSendMessages) {
                const unlockEmbed = new EmbedBuilder()
                    .setColor('#3498DB')
                    .setTitle('🔓 Canal Destrancado')
                    .setDescription(`Um canal foi destrancado`)
                    .addFields(
                        { name: '📍 Canal', value: `${newChannel} (${newChannel.name})`, inline: true },
                        { name: '👮 Moderador', value: `${executor.tag} (${executor.id})`, inline: true },
                        { name: '🔐 Tipo', value: newChannel.type === 0 ? 'Texto' : newChannel.type === 2 ? 'Voz' : 'Outro', inline: true }
                    )
                    .setThumbnail('https://i.imgur.com/k3IZFFP.gif')
                    .setFooter({ text: 'Sistema de Moderação' })
                    .setTimestamp();

                await logChannel.send({ embeds: [unlockEmbed] });
            }

        } catch (error) {
            console.error('Erro ao processar atualização de canal:', error);
        }
    },
};
