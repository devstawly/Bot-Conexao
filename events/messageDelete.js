const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'messageDelete',
    async execute(message, client) {
        if (message.author?.bot) return;

        const logChannel = client.channels.cache.get('1428564681315979277');
        if (!logChannel) return;

        const embed = new EmbedBuilder()
            .setColor('#3498DB')
            .setTitle('🗑️ Mensagem Apagada')
            .setDescription(`Mensagem apagada em ${message.channel}`)
            .addFields(
                { name: 'Autor', value: message.author ? `${message.author}` : 'Desconhecido', inline: true },
                { name: 'Canal', value: `${message.channel}`, inline: true },
                { name: 'ID da Mensagem', value: message.id, inline: true },
                { name: 'Conteúdo', value: message.content?.substring(0, 1024) || 'Sem conteúdo ou mensagem não cacheada', inline: false }
            )
            .setThumbnail(message.author?.displayAvatarURL({ dynamic: true }))
            .setFooter({ text: 'Mensagem Deletada' })
            .setTimestamp();

        if (message.attachments.size > 0) {
            embed.addFields({ 
                name: 'Anexos', 
                value: message.attachments.map(a => a.url).join('\n').substring(0, 1024), 
                inline: false 
            });
        }

        logChannel.send({ embeds: [embed] });
    },
};
