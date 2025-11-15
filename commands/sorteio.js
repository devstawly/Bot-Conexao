const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('sorteio')
        .setDescription('Cria um sorteio no servidor')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .addStringOption(option =>
            option.setName('premio')
                .setDescription('O prêmio do sorteio')
                .setRequired(true))
        .addIntegerOption(option =>
            option.setName('tempo')
                .setDescription('Duração do sorteio em minutos')
                .setRequired(true)
                .setMinValue(1)
                .setMaxValue(10080))
        .addIntegerOption(option =>
            option.setName('vencedores')
                .setDescription('Número de vencedores')
                .setRequired(true)
                .setMinValue(1)
                .setMaxValue(20))
        .addStringOption(option =>
            option.setName('descricao')
                .setDescription('Descrição do sorteio')
                .setRequired(false))
        .addChannelOption(option =>
            option.setName('canal')
                .setDescription('Canal onde o sorteio será criado (padrão: canal atual)')
                .setRequired(false)),
    
    async execute(interaction) {
        const premio = interaction.options.getString('premio');
        const tempo = interaction.options.getInteger('tempo');
        const vencedores = interaction.options.getInteger('vencedores');
        const descricao = interaction.options.getString('descricao') || 'Clique no botão abaixo para participar!';
        const canal = interaction.options.getChannel('canal') || interaction.channel;

        const endTime = Date.now() + (tempo * 60 * 1000);
        const participants = new Set();

        const giveawayEmbed = new EmbedBuilder()
            .setColor('#3498DB')
            .setTitle('🎉 SORTEIO 🎉')
            .setDescription(`**Prêmio:** ${premio}\n\n${descricao}`)
            .addFields(
                { name: '🎁 Prêmio', value: premio, inline: true },
                { name: '👥 Vencedores', value: `${vencedores}`, inline: true },
                { name: '⏰ Termina em', value: `<t:${Math.floor(endTime / 1000)}:R>`, inline: true },
                { name: '📊 Participantes', value: '0', inline: true },
                { name: '🎊 Hospedado por', value: interaction.user.tag, inline: true },
                { name: '⏱️ Tempo', value: `${tempo} minuto(s)`, inline: true }
            )
            .setThumbnail(interaction.guild.iconURL({ dynamic: true, size: 256 }))
            .setFooter({ text: `Sorteio criado por ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL() })
            .setTimestamp(endTime);

        const button = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId('participate_giveaway')
                    .setLabel('🎉 Participar')
                    .setStyle(ButtonStyle.Success)
            );

        await interaction.reply({
            content: '✅ Sorteio criado com sucesso!',
            flags: 64
        });

        const giveawayMessage = await canal.send({
            content: '@everyone 🎉 **NOVO SORTEIO!** 🎉',
            embeds: [giveawayEmbed],
            components: [button]
        });

        const collector = giveawayMessage.createMessageComponentCollector({
            time: tempo * 60 * 1000
        });

        collector.on('collect', async (i) => {
            if (i.customId === 'participate_giveaway') {
                if (participants.has(i.user.id)) {
                    participants.delete(i.user.id);
                    const exitEmbed = new EmbedBuilder()
                        .setColor('#3498DB')
                        .setDescription('❌ Você saiu do sorteio!');
                    
                    await i.reply({
                        embeds: [exitEmbed],
                        flags: 64
                    });
                } else {
                    participants.add(i.user.id);
                    const entryEmbed = new EmbedBuilder()
                        .setColor('#3498DB')
                        .setDescription('✅ Você entrou no sorteio! Boa sorte! 🍀');
                    
                    await i.reply({
                        embeds: [entryEmbed],
                        flags: 64
                    });
                }

                const updatedEmbed = EmbedBuilder.from(giveawayEmbed)
                    .setFields(
                        { name: '🎁 Prêmio', value: premio, inline: true },
                        { name: '👥 Vencedores', value: `${vencedores}`, inline: true },
                        { name: '⏰ Termina em', value: `<t:${Math.floor(endTime / 1000)}:R>`, inline: true },
                        { name: '📊 Participantes', value: `${participants.size}`, inline: true },
                        { name: '🎊 Hospedado por', value: interaction.user.tag, inline: true },
                        { name: '⏱️ Tempo', value: `${tempo} minuto(s)`, inline: true }
                    );

                await giveawayMessage.edit({ embeds: [updatedEmbed] });
            }
        });

        collector.on('end', async () => {
            if (participants.size === 0) {
                const noWinnersEmbed = new EmbedBuilder()
                    .setColor('#3498DB')
                    .setTitle('🎉 SORTEIO FINALIZADO 🎉')
                    .setDescription(`**Prêmio:** ${premio}\n\n❌ Nenhum participante! O sorteio foi cancelado.`)
                    .setThumbnail(interaction.guild.iconURL({ dynamic: true, size: 256 }))
                    .setFooter({ text: `Sorteio criado por ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL() })
                    .setTimestamp();

                await giveawayMessage.edit({
                    content: '❌ **SORTEIO CANCELADO - SEM PARTICIPANTES**',
                    embeds: [noWinnersEmbed],
                    components: []
                });
                return;
            }

            const participantsArray = Array.from(participants);
            const winnersCount = Math.min(vencedores, participants.size);
            const winners = [];

            for (let i = 0; i < winnersCount; i++) {
                const randomIndex = Math.floor(Math.random() * participantsArray.length);
                winners.push(participantsArray[randomIndex]);
                participantsArray.splice(randomIndex, 1);
            }

            const winnersText = winners.map(id => `<@${id}>`).join(', ');

            const winnerEmbed = new EmbedBuilder()
                .setColor('#3498DB')
                .setTitle('🎉 SORTEIO FINALIZADO 🎉')
                .setDescription(`**Prêmio:** ${premio}\n\n🎊 **Parabéns aos vencedores!**`)
                .addFields(
                    { name: '🏆 Vencedor(es)', value: winnersText, inline: false },
                    { name: '📊 Total de Participantes', value: `${participants.size}`, inline: true },
                    { name: '🎊 Hospedado por', value: interaction.user.tag, inline: true }
                )
                .setThumbnail(interaction.guild.iconURL({ dynamic: true, size: 256 }))
                .setFooter({ text: `Sorteio criado por ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL() })
                .setTimestamp();

            await giveawayMessage.edit({
                content: `🎉 **SORTEIO FINALIZADO!**\n\n🏆 Vencedor(es): ${winnersText}`,
                embeds: [winnerEmbed],
                components: []
            });

            const congratsEmbed = new EmbedBuilder()
                .setColor('#3498DB')
                .setTitle('🎊 PARABÉNS AOS VENCEDORES! 🎊')
                .setDescription(`${winnersText}\n\n🎁 Vocês ganharam: **${premio}**!`)
                .setThumbnail(interaction.guild.iconURL({ dynamic: true, size: 256 }))
                .setFooter({ text: `Sorteio de ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL() })
                .setTimestamp();

            await canal.send({
                content: winnersText,
                embeds: [congratsEmbed]
            });
        });
    },
};
