const {
    SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    StringSelectMenuBuilder,
    PermissionFlagsBits,
} = require("discord.js");
const config = require("../config.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("setup-ticket")
        .setDescription("Configura o sistema de tickets no canal atual")
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        const embed = new EmbedBuilder()
            .setColor('#3498DB')
            .setTitle("📞 Atendimento ao Usuário")
            .setDescription(
                "> Atenção: ao iniciar um atendimento, por favor forneça todas as informações necessárias para a equipe de suporte, isso irá ajudar a solucionar o seu problema o mais rápido possível.",
            )
            .setThumbnail("https://i.imgur.com/k3IZFFP.gif")
            .setImage("https://i.imgur.com/1jclVMW.png")
            .addFields(
                {
                    name: "Tempo de resposta",
                    value: "> Nosso prazo de resposta é de **30 minutos**, sendo alternativo em horários diferentes. Atendimentos que permanecerem com mais de __15 minutos__ sem resposta, serão encerrados.",
                    inline: false,
                },
                {
                    name: "Horário de atendimento",
                    value: "> Nosso suporte está disponível das 13:00 até as 19:00hrs.",
                    inline: false,
                },
            )
            .setFooter({
                text: "Selecione uma categoria para iniciar um atendimento que melhor se encaixa no que você procura.",
            })
            .setTimestamp();

        const selectMenu = new StringSelectMenuBuilder()
            .setCustomId("ticket_select")
            .setPlaceholder("↪️ Selecione a categoria:")
            .addOptions([
                {
                    label: 'Cancelar',
                    value: 'cancel_ticket_selection',
                    description: 'Limpar a seleção atual',
                    emoji: '❌'
                },
                ...config.ticketCategories
            ]);

        const row = new ActionRowBuilder().addComponents(selectMenu);

        await interaction.reply({
            content: "Sistema de tickets configurado com sucesso!",
            flags: 64,
        });

        await interaction.channel.send({ embeds: [embed], components: [row] });
    },
};
