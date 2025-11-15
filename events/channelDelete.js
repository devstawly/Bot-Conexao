const { EmbedBuilder, ChannelType } = require('discord.js');

module.exports = {
    name: 'channelDelete',
    async execute(channel, client) {
        const logChannel = client.channels.cache.get('1428564681315979277');
        if (!logChannel || channel.id === logChannel.id) return;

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
            .setTitle('➖ Canal Deletado')
            .setDescription(`Um canal foi deletado do servidor`)
            .addFields(
                { name: 'Nome', value: channel.name, inline: true },
                { name: 'ID', value: channel.id, inline: true },
                { name: 'Tipo', value: channelTypes[channel.type] || 'Desconhecido', inline: true }
            )
            .setFooter({ text: 'Canal Deletado' })
            .setTimestamp();

        if (channel.parent) {
            embed.addFields({ name: 'Categoria', value: channel.parent.name, inline: false });
        }

        logChannel.send({ embeds: [embed] });
    },
};
