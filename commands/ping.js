const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ping')
        .setDescription('Mostra a latência do bot'),
    
    async execute(interaction) {
        const sent = await interaction.deferReply({ fetchReply: true });
        
        const latency = sent.createdTimestamp - interaction.createdTimestamp;
        const apiLatency = Math.round(interaction.client.ws.ping);

        let latencyColor = '#00FF00';
        let latencyStatus = 'Excelente';
        
        if (latency > 200) {
            latencyColor = '#FF6600';
            latencyStatus = 'Moderado';
        }
        if (latency > 400) {
            latencyColor = '#FF0000';
            latencyStatus = 'Ruim';
        }

        const pingEmbed = new EmbedBuilder()
            .setColor('#3498DB')
            .setTitle('🏓 Pong!')
            .setDescription(`Informações de latência do bot`)
            .addFields(
                { name: '📡 Latência da Mensagem', value: `\`${latency}ms\``, inline: true },
                { name: '💓 Latência da API', value: `\`${apiLatency}ms\``, inline: true },
                { name: '📊 Status', value: `\`${latencyStatus}\``, inline: true }
            )
            .setFooter({ text: `Solicitado por ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL() })
            .setTimestamp();

        await interaction.editReply({ embeds: [pingEmbed] });
    },
};
