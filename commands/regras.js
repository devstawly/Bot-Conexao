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
        .setName("regras")
        .setDescription("Exibe as regras do servidor")
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        const embed = new EmbedBuilder()
            .setColor('#3498DB')
            .setTitle("📚 Diretrizes Conexão Moderna!")
            .setDescription(
                "As diretrizes surgiram para previnir qualquer risco de graves quebras de regras, seja elas regulamentos internos (no jogo) ou externas (no discord).\n\nÉ necessário que todos estejam cientes de nossas regras, pois temos uma equipe atenta a todos detalhes, evitem punições leiam as nossas diretrizes!",
            )
            .setThumbnail("https://i.imgur.com/k3IZFFP.gif")
            .setImage("https://i.imgur.com/3Cizlvg.jpeg")
            .setFooter({
                text: "O não cumprimento das regras pode resultar em punições",
            })
            .setTimestamp();

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setLabel("Regras do Discord")
                .setStyle(ButtonStyle.Link)
                .setURL(
                    "https://conexao-moderna-roleplay.gitbook.io/docs/regras/discord",
                )
                .setEmoji("🤖"),
            new ButtonBuilder()
                .setLabel("Regras do Roleplay")
                .setStyle(ButtonStyle.Link)
                .setURL(
                    "https://conexao-moderna-roleplay.gitbook.io/docs/regras/roleplay",
                )
                .setEmoji("🎮"),
        );

        await interaction.reply({
            content: "Regras enviadas com sucesso!",
            flags: 64,
        });

        await interaction.channel.send({ embeds: [embed], components: [row] });
    },
};
