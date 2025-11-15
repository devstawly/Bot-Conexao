const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'messageUpdate',
    async execute(oldMessage, newMessage, client) {
        if (!oldMessage.author || !newMessage.author) return;
        if (oldMessage.author.bot || newMessage.author.bot) return;
        if (oldMessage.content === newMessage.content) return;

        const logChannel = client.channels.cache.get('1428564681315979277');
        if (!logChannel) return;

        const embed = new EmbedBuilder()
            .setColor('#3498DB')
            .setTitle('📝 Mensagem Editada')
            .setDescription(`Mensagem editada em ${newMessage.channel}`)
            .addFields(
                { name: 'Autor', value: `${newMessage.author}`, inline: true },
                { name: 'Canal', value: `${newMessage.channel}`, inline: true },
                { name: 'ID da Mensagem', value: newMessage.id, inline: true },
                { name: 'Conteúdo Antigo', value: oldMessage.content?.substring(0, 1024) || 'Sem conteúdo', inline: false },
                { name: 'Conteúdo Novo', value: newMessage.content?.substring(0, 1024) || 'Sem conteúdo', inline: false }
            )
            .setThumbnail(newMessage.author.displayAvatarURL({ dynamic: true }))
            .setFooter({ text: 'Mensagem Editada' })
            .setTimestamp();

        logChannel.send({ embeds: [embed] });
    },
};
