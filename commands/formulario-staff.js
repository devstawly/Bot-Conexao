const {
    SlashCommandBuilder,
    EmbedBuilder,
    ModalBuilder,
    TextInputBuilder,
    TextInputStyle,
    ActionRowBuilder,
    ButtonBuilder,
    ButtonStyle,
    PermissionFlagsBits,
} = require("discord.js");

const formSubmissions = new Map();

module.exports = {
    data: new SlashCommandBuilder()
        .setName("formulario-staff")
        .setDescription("Envia embed com formulário de candidatura para Staff")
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
            .setColor("#5865F2")
            .setTitle("📋 Candidatura para Staff - Conexão Moderna Roleplay")
            .setDescription(
                "Está interessado em fazer parte da **Administração** do Conexão Moderna Roleplay?\n\n" +
                    "Estamos buscando membros comprometidos, responsáveis e com experiência para compor nossa equipe!\n\n" +
                    "**Antes de se candidatar, certifique-se de que:**\n" +
                    "✅ Possui pelo menos 17 anos\n" +
                    "✅ Tem experiência em moderação/administração\n" +
                    "✅ Pode dedicar ao menos 2h diárias\n" +
                    "✅ Possui boa comunicação e trabalho em equipe\n\n" +
                    "Clique no botão abaixo para iniciar sua candidatura!",
            )
            .setThumbnail(interaction.guild.iconURL({ dynamic: true }))
            .setFooter({ text: "Boa sorte na sua candidatura! 🍀" })
            .setTimestamp();

        const button = new ButtonBuilder()
            .setCustomId("open_staff_form")
            .setLabel("Preencher Formulário")
            .setStyle(ButtonStyle.Primary)
            .setEmoji("📝");

        const requisitosButton = new ButtonBuilder()
            .setLabel("Ver Requisitos")
            .setStyle(ButtonStyle.Link)
            .setURL(`https://discord.com/channels/${interaction.guild.id}/1432917700178477167`)
            .setEmoji("📋");

        const row = new ActionRowBuilder().addComponents(button, requisitosButton);

        const successEmbed = new EmbedBuilder()
            .setColor("#00FF00")
            .setDescription("✅ Formulário de candidatura enviado com sucesso!");

        await interaction.reply({
            embeds: [successEmbed],
            flags: 64,
        });

        await interaction.channel.send({ embeds: [embed], components: [row] });
    },
};

module.exports.handleFormButtonClick = async (interaction) => {
    if (interaction.customId === "open_staff_form") {
        const modal1 = new ModalBuilder()
            .setCustomId("staff_form_1")
            .setTitle("Formulário Staff - Parte 1/3");

        const nomeInput = new TextInputBuilder()
            .setCustomId("nome")
            .setLabel("Nome do Personagem (RP) e o da Vida Real (VR)")
            .setStyle(TextInputStyle.Short)
            .setRequired(true)
            .setMaxLength(100);

        const idadeInput = new TextInputBuilder()
            .setCustomId("idade")
            .setLabel("Idade Real (para verificação)")
            .setStyle(TextInputStyle.Short)
            .setRequired(true)
            .setMaxLength(3);

        const cidadeInput = new TextInputBuilder()
            .setCustomId("cidade")
            .setLabel(
                "Cidade/Estado",
            )
            .setStyle(TextInputStyle.Short)
            .setPlaceholder("Fundamental para referência de fuso horário e localização")
            .setRequired(true)
            .setMaxLength(100);
        const experienciaInput = new TextInputBuilder()
            .setCustomId("experiencia")
            .setLabel("Experiência em Admin/Moderação")
            .setStyle(TextInputStyle.Paragraph)
            .setPlaceholder(
                "Nome do servidor, cargo, tempo no cargo e principais responsabilidades",
            )
            .setRequired(true)
            .setMaxLength(1000);

        const disponibilidadeInput = new TextInputBuilder()
            .setCustomId("disponibilidade")
            .setLabel("Período de maior disponibilidade")
            .setStyle(TextInputStyle.Short)
            .setPlaceholder("Manhã, Tarde, Noite ou Madrugada")
            .setRequired(true)
            .setMaxLength(50);

        modal1.addComponents(
            new ActionRowBuilder().addComponents(nomeInput),
            new ActionRowBuilder().addComponents(idadeInput),
            new ActionRowBuilder().addComponents(cidadeInput),
            new ActionRowBuilder().addComponents(experienciaInput),
            new ActionRowBuilder().addComponents(disponibilidadeInput),
        );

        await interaction.showModal(modal1);
    } else if (interaction.customId === "continue_form_2") {
        const modal2 = new ModalBuilder()
            .setCustomId("staff_form_2")
            .setTitle("Formulário Staff - Parte 2/3");

        const conflitoInput = new TextInputBuilder()
            .setCustomId("conflito")
            .setLabel("Como resolveria conflito entre jogadores?")
            .setStyle(TextInputStyle.Paragraph)
            .setPlaceholder(
                "Descreva como você resolveria um conflito de forma imparcial",
            )
            .setRequired(true)
            .setMaxLength(1000);

        const caracteristicasInput = new TextInputBuilder()
            .setCustomId("caracteristicas")
            .setLabel("Características Pessoais")
            .setStyle(TextInputStyle.Paragraph)
            .setPlaceholder("Quais características fazem de você um bom candidato?")
            .setRequired(true)
            .setMaxLength(1000);

        const equipeInput = new TextInputBuilder()
            .setCustomId("equipe")
            .setLabel("Trabalho em Equipe")
            .setStyle(TextInputStyle.Paragraph)
            .setPlaceholder("Qual o aspecto mais importante de trabalhar em equipe na Staff?")
            .setRequired(true)
            .setMaxLength(1000);

        modal2.addComponents(
            new ActionRowBuilder().addComponents(conflitoInput),
            new ActionRowBuilder().addComponents(caracteristicasInput),
            new ActionRowBuilder().addComponents(equipeInput),
        );

        await interaction.showModal(modal2);
    } else if (interaction.customId === "continue_form_3") {
        const modal3 = new ModalBuilder()
            .setCustomId("staff_form_3")
            .setTitle("Formulário Staff - Parte 3/3");

        const cenario1Input = new TextInputBuilder()
            .setCustomId("cenario1")
            .setLabel("Cenário 1: Infração Grave")
            .setStyle(TextInputStyle.Paragraph)
            .setPlaceholder(
                "Jogador querido comete infração grave. Como você lida com a situação?",
            )
            .setRequired(true)
            .setMaxLength(1000);

        const cenario2Input = new TextInputBuilder()
            .setCustomId("cenario2")
            .setLabel("Cenário 2: Desentendimento com Admin")
            .setStyle(TextInputStyle.Paragraph)
            .setPlaceholder(
                "Durante evento, outro admin discorda de sua decisão. Como você resolveria?",
            )
            .setRequired(true)
            .setMaxLength(1000);

        const motivacaoInput = new TextInputBuilder()
            .setCustomId("motivacao")
            .setLabel("Motivação")
            .setStyle(TextInputStyle.Paragraph)
            .setPlaceholder("Por que você deseja fazer parte da Administração do servidor?")
            .setRequired(true)
            .setMaxLength(1000);

        modal3.addComponents(
            new ActionRowBuilder().addComponents(cenario1Input),
            new ActionRowBuilder().addComponents(cenario2Input),
            new ActionRowBuilder().addComponents(motivacaoInput),
        );

        await interaction.showModal(modal3);
    }
};

module.exports.handleModalSubmit = async (interaction, client) => {
    if (interaction.customId === "staff_form_1") {
        const userId = interaction.user.id;
        const formData = {
            nome: interaction.fields.getTextInputValue("nome"),
            idade: interaction.fields.getTextInputValue("idade"),
            cidade: interaction.fields.getTextInputValue("cidade"),
            experiencia: interaction.fields.getTextInputValue("experiencia"),
            disponibilidade:
                interaction.fields.getTextInputValue("disponibilidade"),
        };

        formSubmissions.set(userId, formData);

        const continueButton = new ButtonBuilder()
            .setCustomId("continue_form_2")
            .setLabel("Continuar para Parte 2/3")
            .setStyle(ButtonStyle.Primary)
            .setEmoji("▶️");

        const row = new ActionRowBuilder().addComponents(continueButton);

        const successEmbed = new EmbedBuilder()
            .setColor("#00FF00")
            .setDescription(
                "✅ Parte 1/3 concluída! Clique no botão abaixo para continuar.",
            );

        await interaction.reply({
            embeds: [successEmbed],
            components: [row],
            flags: 64,
        });
    } else if (interaction.customId === "staff_form_2") {
        const userId = interaction.user.id;
        const formData = formSubmissions.get(userId) || {};

        formData.conflito = interaction.fields.getTextInputValue("conflito");
        formData.caracteristicas =
            interaction.fields.getTextInputValue("caracteristicas");
        formData.equipe = interaction.fields.getTextInputValue("equipe");

        formSubmissions.set(userId, formData);

        const continueButton = new ButtonBuilder()
            .setCustomId("continue_form_3")
            .setLabel("Continuar para Parte 3/3")
            .setStyle(ButtonStyle.Primary)
            .setEmoji("▶️");

        const row = new ActionRowBuilder().addComponents(continueButton);

        const successEmbed = new EmbedBuilder()
            .setColor("#00FF00")
            .setDescription(
                "✅ Parte 2/3 concluída! Clique no botão abaixo para finalizar.",
            );

        await interaction.reply({
            embeds: [successEmbed],
            components: [row],
            flags: 64,
        });
    } else if (interaction.customId === "staff_form_3") {
        const userId = interaction.user.id;
        const formData = formSubmissions.get(userId) || {};

        formData.cenario1 = interaction.fields.getTextInputValue("cenario1");
        formData.cenario2 = interaction.fields.getTextInputValue("cenario2");
        formData.motivacao = interaction.fields.getTextInputValue("motivacao");

        const channel = await client.channels.fetch("1432916345212633129");

        const embed = new EmbedBuilder()
            .setColor("#5865F2")
            .setTitle("📋 Nova Candidatura para Staff")
            .setThumbnail(interaction.user.displayAvatarURL({ dynamic: true }))
            .addFields(
                {
                    name: "👤 Candidato",
                    value: `${interaction.user.tag} (${interaction.user.id})`,
                    inline: false,
                },
                { name: "📝 Nome", value: formData.nome, inline: true },
                { name: "🎂 Idade", value: formData.idade, inline: true },
                {
                    name: "🌍 Cidade/Estado",
                    value: formData.cidade,
                    inline: true,
                },
                {
                    name: "💼 Experiência em Admin/Moderação",
                    value: formData.experiencia,
                    inline: false,
                },
                {
                    name: "⏰ Disponibilidade",
                    value: formData.disponibilidade,
                    inline: false,
                },
                {
                    name: "⚖️ Resolução de Conflitos",
                    value: formData.conflito,
                    inline: false,
                },
                {
                    name: "⭐ Características Pessoais",
                    value: formData.caracteristicas,
                    inline: false,
                },
                {
                    name: "🤝 Trabalho em Equipe",
                    value: formData.equipe,
                    inline: false,
                },
                {
                    name: "📊 Cenário 1: Infração Grave",
                    value: formData.cenario1,
                    inline: false,
                },
                {
                    name: "🎭 Cenário 2: Desentendimento com Admin",
                    value: formData.cenario2,
                    inline: false,
                },
                {
                    name: "💭 Motivação",
                    value: formData.motivacao,
                    inline: false,
                },
            )
            .setFooter({ text: `Formulário enviado` })
            .setTimestamp();

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId(`approve_form_${userId}`)
                .setLabel("Aprovar")
                .setStyle(ButtonStyle.Success)
                .setEmoji("✅"),
            new ButtonBuilder()
                .setCustomId(`reject_form_${userId}`)
                .setLabel("Negar")
                .setStyle(ButtonStyle.Danger)
                .setEmoji("❌"),
        );

        await channel.send({ embeds: [embed], components: [row] });

        formSubmissions.delete(userId);

        const successEmbed = new EmbedBuilder()
            .setColor("#00FF00")
            .setDescription(
                "✅ Formulário enviado com sucesso! Aguarde a análise da administração. Recomendamos que deixe a sua DM aberta no Servidor para enviarmos a resposta.",
            );

        await interaction.reply({ embeds: [successEmbed], flags: 64 });
    }
};

module.exports.handleButtonClick = async (interaction) => {
    if (
        interaction.customId.startsWith("approve_form_") ||
        interaction.customId.startsWith("reject_form_")
    ) {
        const userId = interaction.customId.split("_")[2];
        const isApproved = interaction.customId.startsWith("approve_form_");

        try {
            const user = await interaction.client.users.fetch(userId);

            const dmEmbed = new EmbedBuilder()
                .setColor(isApproved ? "#00FF00" : "#FF0000")
                .setTitle(
                    isApproved
                        ? "✅ Candidatura Aprovada!"
                        : "❌ Candidatura Negada",
                )
                .setDescription(
                    isApproved
                        ? "Parabéns! Sua candidatura para a Staff do **Conexão Moderna Roleplay** foi **aprovada**! Em breve entraremos em contato com mais informações."
                        : "Infelizmente, sua candidatura para a Staff do **Conexão Moderna Roleplay** não foi aprovada desta vez. Agradecemos seu interesse e encorajamos você a tentar novamente no futuro!",
                )
                .setFooter({ text: "Conexão Moderna Roleplay" })
                .setTimestamp();

            await user.send({ embeds: [dmEmbed] });

            const replyEmbed = new EmbedBuilder()
                .setColor("#00FF00")
                .setDescription(`✅ Resposta enviada para ${user.tag} via DM!`);

            await interaction.reply({ embeds: [replyEmbed], flags: 64 });

            await interaction.message.edit({ components: [] });
        } catch (error) {
            const errorEmbed = new EmbedBuilder()
                .setColor("#FF0000")
                .setDescription(
                    "❌ Erro ao enviar DM. O usuário pode ter DMs desabilitadas.",
                );

            await interaction.reply({ embeds: [errorEmbed], flags: 64 });
        }
    }
};
