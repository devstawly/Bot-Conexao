const { EmbedBuilder, ChannelType } = require('discord.js');

module.exports = {
    name: 'channelCreate',
    async execute(channel, client) {
        const logChannel = client.channels.cache.get('1428564681315979277');
        if (!logChannel) return;

        const channelTypes = {
            [ChannelType.GuildText]: '💬 Texto',
            [ChannelType.GuildVoice]: '🔊 Voz',
            [ChannelType.GuildCategory]: '📁 Categoria',
            [ChannelType.GuildAnnouncement]: '📢 Anúncios',
            [ChannelType.GuildStageVoice]: '🎙️ Palco',
            [ChannelType.GuildForum]: '💭 Fórum',
        };

        const embed = new EmbedBuilder()
            .setColor('#3498DB')
            .setTitle('➕ Canal Criado')
            .setDescription(`Um novo canal foi criado no servidor`)
            .addFields(
                { name: 'Nome', value: `${channel}`, inline: true },
                { name: 'ID', value: channel.id, inline: true },
                { name: 'Tipo', value: channelTypes[channel.type] || 'Desconhecido', inline: true }
            )
            .setFooter({ text: 'Canal Criado' })
            .setTimestamp();

        if (channel.parent) {
            embed.addFields({ name: 'Categoria', value: channel.parent.name, inline: false });
        }

        logChannel.send({ embeds: [embed] });
    },
};
