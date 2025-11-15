const {
    SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    PermissionFlagsBits,
} = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("requesitos-staff")
        .setDescription("Envia uma embed personalizada mostrando os requesitos")
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        const allowedRoles = ['1428778987311730849', '1385319365942972486'];
        const hasPermission = interaction.member.permissions.has(PermissionFlagsBits.Administrator) ||
            interaction.member.roles.cache.some(role => allowedRoles.includes(role.id));

        if (!hasPermission) {
            const errorEmbed = new EmbedBuilder()
                .setColor("#FF0000")
                .setDescription("❌ Você não tem permissão para usar este comando!");
            
            return await interaction.reply({ embeds: [errorEmbed], flags: 64 });
        }

        const embed = new EmbedBuilder()
            .setColor("#3498DB")
            .setTitle(
                "📣 Recrutamento para Administrador - Conexão Moderna Roleplay",
            )
            .setDescription(
                "Atenção, comunidade! O **Conexão Moderna Roleplay** está abrindo vagas para **Administradores** e buscando talentos comprometidos para fortalecer nossa **Staff.**\n\n" +
                    "Se você tem paixão por **Roleplay** e quer fazer parte da gestão do servidor, confira os **__REQUISITOS ESSENCIAIS__** para se tornar um **Administrador:**\n\n" +
                    "**Idade Mínima:** 17 anos ou mais.",
            )
            .setThumbnail(interaction.guild.iconURL({ dynamic: true }))
            .setImage("https://i.imgur.com/4kPSdIt.jpeg")
            .addFields(
                {
                    name: "⭐ Experiência:",
                    value: "Fundamental ter experiência em Administração/Moderação de RP e atendimento ao público.",
                    inline: true,
                },
                {
                    name: "📚 Comunicação:",
                    value: "Domínio básico do Português, essencialmente sem erros de ortografia.",
                    inline: true,
                },
                {
                    name: "⏰ Horário:",
                    value: "Compromisso de 2h diárias para cumprir os turnos obrigatórios.",
                    inline: true,
                },
                {
                    name: "🤝 Postura:",
                    value: "Responsabilidade, comprometimento, imparcialidade e saber trabalhar em equipe.",
                    inline: true,
                },
                {
                    name: "🏛️ Conduta Administrativa:",
                    value: "É crucial seguir as regras hierárquicas da Staff, mantendo sempre uma conduta administrativa impecável, ética e profissional.",
                    inline: true,
                },
                {
                    name: "❗ Informativo:",
                    value: "Se você atende a todos os requisitos e está pronto para contribuir com a ordem e a qualidade do nosso RP, preencha nosso formulário de inscrição!",
                    inline: true,
                },
            )
            .setFooter({
                text: "Contamos com você para construir o melhor RP! 🚀",
            })
            .setTimestamp();

        await interaction.reply({
            content: "Anúncio enviado com sucesso!",
            flags: 64,
        });

        await interaction.channel.send({ embeds: [embed] });
    },
};
