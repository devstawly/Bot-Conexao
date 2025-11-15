const {
    SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    StringSelectMenuBuilder,
    PermissionFlagsBits,
} = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("setup-denuncia")
        .setDescription("Configura o sistema de denúncias no canal atual")
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        const embed = new EmbedBuilder()
            .setColor('#3498DB')
            .setTitle("🚨 Sistema de Denúncias")
            .setDescription(
                "> Atenção: ao iniciar uma denúncia, por favor forneça todas as informações necessárias para a equipe de suporte, isso irá ajudar a solucionar o seu problema o mais rápido possível.",
            )
            .setThumbnail("https://i.imgur.com/k3IZFFP.gif")
            .setImage("https://i.imgur.com/FPlqmoq.png")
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
                text: "Todas as denúncias são anônimas e confidenciais",
            })
            .setTimestamp();

        const selectMenu = new StringSelectMenuBuilder()
            .setCustomId("report_select")
            .setPlaceholder("↪️ Selecione a categoria:")
            .addOptions([
                {
                    label: "Cancelar",
                    value: "cancel_report_selection",
                    description: "Limpar a seleção atual",
                    emoji: "❌",
                },
                {
                    label: "Reportar Usuário",
                    value: "report_user",
                    description:
                        "Denunciar comportamento inadequado de usuários",
                    emoji: "👤",
                },
                {
                    label: "Reportar Staff",
                    value: "report_staff",
                    description: "Denunciar abuso de poder da equipe",
                    emoji: "👮",
                },
                {
                    label: "Entender minha Punição",
                    value: "report_punishment",
                    description: "Questionar ou entender uma punição recebida",
                    emoji: "⚖️",
                },
            ]);

        const row = new ActionRowBuilder().addComponents(selectMenu);

        await interaction.reply({
            content: "Sistema de denúncias configurado com sucesso!",
            flags: 64,
        });

        await interaction.channel.send({ embeds: [embed], components: [row] });
    },
};
