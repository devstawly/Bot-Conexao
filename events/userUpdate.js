const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'userUpdate',
    async execute(oldUser, newUser, client) {
        const logChannel = client.channels.cache.get('1428564681315979277');
        if (!logChannel) return;

        if (oldUser.avatar !== newUser.avatar) {
            const embed = new EmbedBuilder()
                .setColor('#3498DB')
                .setTitle('🖼️ Avatar Alterado')
                .setDescription(`**${newUser.tag}** alterou o avatar`)
                .addFields(
                    { name: 'Usuário', value: `${newUser}`, inline: true },
                    { name: 'ID', value: newUser.id, inline: true }
                )
                .setThumbnail(oldUser.displayAvatarURL({ dynamic: true, size: 256 }))
                .setImage(newUser.displayAvatarURL({ dynamic: true, size: 256 }))
                .setFooter({ text: 'Avatar Atualizado' })
                .setTimestamp();

            logChannel.send({ embeds: [embed] });
        }
    },
};
