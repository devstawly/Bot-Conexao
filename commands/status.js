const {
    SlashCommandBuilder,
    EmbedBuilder,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    PermissionFlagsBits,
} = require("discord.js");
const axios = require("axios");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("status")
        .setDescription("Exibe informações completas do servidor CR:MP")
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

    async execute(interaction) {
        const IP = "149.56.195.234";
        const PORTA = 7777;
        const DISCORD_LINK = "https://discord.gg/Stuy3N8gQv";
        const SITE_LINK = "https://7pixels.group";

        await interaction.deferReply();

        try {
            const response = await axios.get(
                `https://api.open.mp/server/${IP}:${PORTA}`,
                { timeout: 2500 },
            );
            const server = response.data;

            if (!server || !server.hostname) {
                const offlineEmbed = new EmbedBuilder()
                    .setColor("#FF0000")
                    .setAuthor({
                        name: "🔴 SERVIDOR OFFLINE",
                        iconURL: interaction.guild?.iconURL({ dynamic: true }),
                    })
                    .setTitle("Status do Servidor CR:MP")
                    .setDescription(
                        "⚠️ **O servidor está temporariamente indisponível**\n\nO servidor pode estar em manutenção ou offline no momento.",
                    )
                    .addFields(
                        {
                            name: "📡 Endereço IP",
                            value: `\`${IP}\``,
                            inline: true,
                        },
                        {
                            name: "🔌 Porta",
                            value: `\`${PORTA}\``,
                            inline: true,
                        },
                        {
                            name: "🌐 Status",
                            value: "🔴 **Offline**",
                            inline: true,
                        },
                    )
                    .setThumbnail("https://i.imgur.com/k3IZFFP.gif")
                    .setFooter({
                        text: `Consultado por ${interaction.user.tag} • Tente novamente em alguns minutos`,
                        iconURL: interaction.user.displayAvatarURL({
                            dynamic: true,
                        }),
                    })
                    .setTimestamp();

                return await interaction.editReply({ embeds: [offlineEmbed] });
            }

            const jogadoresOnline = server.players || 0;
            const maxJogadores = server.maxplayers || 0;
            const percentualOcupacao =
                maxJogadores > 0
                    ? Math.round((jogadoresOnline / maxJogadores) * 100)
                    : 0;

            let corStatus = "#00FF00";
            let emojiOcupacao = "🟢";

            if (percentualOcupacao >= 90) {
                corStatus = "#FF0000";
                emojiOcupacao = "🔴";
            } else if (percentualOcupacao >= 70) {
                corStatus = "#FFA500";
                emojiOcupacao = "🟠";
            } else if (percentualOcupacao >= 50) {
                corStatus = "#FFFF00";
                emojiOcupacao = "🟡";
            }

            const barraProgresso = gerarBarraProgresso(percentualOcupacao);

            const embed = new EmbedBuilder()
                .setColor(corStatus)
                .setAuthor({
                    name: "🟢 SERVIDOR ONLINE",
                    iconURL: interaction.guild?.iconURL({ dynamic: true }),
                })
                .setTitle(`🎮 ${server.hostname}`)
                .setDescription(
                    `> 🌟 **Servidor CR:MP ativo e disponível!**\n> Entre agora e faça parte da nossa comunidade!`,
                )
                .addFields(
                    {
                        name: "👥 Jogadores Online",
                        value: `${emojiOcupacao} **${jogadoresOnline}** / **${maxJogadores}** jogadores\n${barraProgresso} \`${percentualOcupacao}%\``,
                        inline: false,
                    },
                    {
                        name: "🗺️ Mapa Atual",
                        value: `\`\`\`${server.mapname || "San Andreas"}\`\`\``,
                        inline: true,
                    },
                    {
                        name: "🎯 Modo de Jogo",
                        value: `\`\`\`${server.gamemode || "Roleplay"}\`\`\``,
                        inline: true,
                    },
                    {
                        name: "📡 Endereço IP",
                        value: `\`${IP}\``,
                        inline: true,
                    },
                    {
                        name: "🔌 Porta",
                        value: `\`${PORTA}\``,
                        inline: true,
                    },
                    {
                        name: "🌐 Status",
                        value: "🟢 **Online**",
                        inline: true,
                    },
                    {
                        name: "🔗 Como Conectar",
                        value:
                            "```connect " +
                            IP +
                            ":" +
                            PORTA +
                            "```\nCopie e cole no console do GTA (F8)",
                        inline: false,
                    },
                )
                .setThumbnail("https://i.imgur.com/k3IZFFP.gif")
                .setImage("https://i.imgur.com/3Cizlvg.jpeg")
                .setFooter({
                    text: `Consultado por ${interaction.user.tag} • Atualizado`,
                    iconURL: interaction.user.displayAvatarURL({
                        dynamic: true,
                    }),
                })
                .setTimestamp();

            const botoes = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setLabel("🎮 Conectar-se")
                    .setStyle(ButtonStyle.Link)
                    .setURL(`samp://${IP}:${PORTA}`),
                new ButtonBuilder()
                    .setLabel("🌐 Site Oficial")
                    .setStyle(ButtonStyle.Link)
                    .setURL(SITE_LINK),
                new ButtonBuilder()
                    .setLabel("💬 Discord")
                    .setStyle(ButtonStyle.Link)
                    .setURL(DISCORD_LINK),
            );

            await interaction.editReply({
                embeds: [embed],
                components: [botoes],
            });
        } catch (err) {
            console.error("Erro ao buscar status do servidor:", err.message);

            const erroEmbed = new EmbedBuilder()
                .setColor("#FF6B6B")
                .setAuthor({
                    name: "⚠️ ERRO AO CONSULTAR SERVIDOR",
                    iconURL: interaction.guild?.iconURL({ dynamic: true }),
                })
                .setTitle("Não foi possível obter o status")
                .setDescription(
                    "Ocorreu um erro ao tentar consultar as informações do servidor.\n\nO servidor pode estar:\n• 🔸 Temporariamente offline\n• 🔸 Em manutenção\n• 🔸 Com problemas de conexão",
                )
                .addFields(
                    {
                        name: "📡 IP do Servidor",
                        value: `\`${IP}:${PORTA}\``,
                        inline: false,
                    },
                    {
                        name: "❌ Detalhes do Erro",
                        value: `\`\`\`${err.message}\`\`\``,
                        inline: false,
                    },
                )
                .setThumbnail("https://i.imgur.com/k3IZFFP.gif")
                .setFooter({
                    text: `Consultado por ${interaction.user.tag} • Tente novamente`,
                    iconURL: interaction.user.displayAvatarURL({
                        dynamic: true,
                    }),
                })
                .setTimestamp();

            await interaction.editReply({
                embeds: [erroEmbed],
                components: [],
            });
        }
    },
};

function gerarBarraProgresso(percentual) {
    const blocosCheios = Math.floor(percentual / 10);
    const blocosVazios = 10 - blocosCheios;

    const barra = "█".repeat(blocosCheios) + "░".repeat(blocosVazios);

    return `[${barra}]`;
}
