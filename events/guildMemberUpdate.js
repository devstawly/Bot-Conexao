const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'guildMemberUpdate',
    async execute(oldMember, newMember, client) {
        const logChannel = client.channels.cache.get('1428564681315979277');
        if (!logChannel) return;

        if (oldMember.nickname !== newMember.nickname) {
            const embed = new EmbedBuilder()
                .setColor('#3498DB')
                .setTitle('✏️ Apelido Alterado')
                .setDescription(`**${newMember.user.tag}** alterou o apelido`)
                .addFields(
                    { name: 'Usuário', value: `${newMember.user}`, inline: true },
                    { name: 'ID', value: newMember.user.id, inline: true },
                    { name: 'Apelido Antigo', value: oldMember.nickname || 'Nenhum', inline: false },
                    { name: 'Apelido Novo', value: newMember.nickname || 'Nenhum', inline: false }
                )
                .setThumbnail(newMember.user.displayAvatarURL({ dynamic: true }))
                .setFooter({ text: 'Apelido Atualizado' })
                .setTimestamp();

            logChannel.send({ embeds: [embed] });
        }

        const addedRoles = newMember.roles.cache.filter(role => !oldMember.roles.cache.has(role.id));
        const removedRoles = oldMember.roles.cache.filter(role => !newMember.roles.cache.has(role.id));

        if (addedRoles.size > 0) {
            const embed = new EmbedBuilder()
                .setColor('#3498DB')
                .setTitle('➕ Cargo Adicionado')
                .setDescription(`Cargo(s) adicionado(s) ao membro`)
                .addFields(
                    { name: 'Usuário', value: `${newMember.user}`, inline: true },
                    { name: 'ID', value: newMember.user.id, inline: true },
                    { name: 'Cargo(s) Adicionado(s)', value: addedRoles.map(r => `${r}`).join(', '), inline: false }
                )
                .setThumbnail(newMember.user.displayAvatarURL({ dynamic: true }))
                .setFooter({ text: 'Cargo Adicionado' })
                .setTimestamp();

            logChannel.send({ embeds: [embed] });
        }

        if (removedRoles.size > 0) {
            const embed = new EmbedBuilder()
                .setColor('#3498DB')
                .setTitle('➖ Cargo Removido')
                .setDescription(`Cargo(s) removido(s) do membro`)
                .addFields(
                    { name: 'Usuário', value: `${newMember.user}`, inline: true },
                    { name: 'ID', value: newMember.user.id, inline: true },
                    { name: 'Cargo(s) Removido(s)', value: removedRoles.map(r => `${r}`).join(', '), inline: false }
                )
                .setThumbnail(newMember.user.displayAvatarURL({ dynamic: true }))
                .setFooter({ text: 'Cargo Removido' })
                .setTimestamp();

            logChannel.send({ embeds: [embed] });
        }
    },
};
