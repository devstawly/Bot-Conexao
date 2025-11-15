const { EmbedBuilder } = require('discord.js');

module.exports = {
    name: 'roleCreate',
    async execute(role, client) {
        const logChannel = client.channels.cache.get('1428564681315979277');
        if (!logChannel) return;

        const embed = new EmbedBuilder()
            .setColor('#3498DB')
            .setTitle('🎭 Cargo Criado')
            .setDescription(`Um novo cargo foi criado no servidor`)
            .addFields(
                { name: 'Nome', value: role.name, inline: true },
                { name: 'ID', value: role.id, inline: true },
                { name: 'Cor', value: role.hexColor, inline: true },
                { name: 'Mencionável', value: role.mentionable ? 'Sim' : 'Não', inline: true },
                { name: 'Separado', value: role.hoist ? 'Sim' : 'Não', inline: true },
                { name: 'Posição', value: `${role.position}`, inline: true }
            )
            .setFooter({ text: 'Cargo Criado' })
            .setTimestamp();

        logChannel.send({ embeds: [embed] });
    },
};
