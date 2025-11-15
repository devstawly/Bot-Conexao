const {
    SlashCommandBuilder,
    EmbedBuilder,
    PermissionFlagsBits,
} = require("discord.js");

module.exports = {
    data: new SlashCommandBuilder()
        .setName("destrancar")
        .setDescription("Destranca um canal de texto")
        .addChannelOption((option) =>
            option
                .setName("canal")
                .setDescription("Canal a ser destrancado (deixe vazio para destrancar o canal atual)")
                .setRequired(false)
        )
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels),

    async execute(interaction) {
        const targetChannel = interaction.options.getChannel("canal") || interaction.channel;

        if (!targetChannel.isTextBased()) {
            const errorEmbed = new EmbedBuilder()
                .setColor("#FF0000")
                .setDescription("❌ Este comando só funciona em canais de texto!");
            
            return await interaction.reply({ embeds: [errorEmbed], flags: 64 });
        }

        try {
            await targetChannel.permissionOverwrites.edit(interaction.guild.roles.everyone, {
                SendMessages: null,
            });

            const successEmbed = new EmbedBuilder()
                .setColor("#00FF00")
                .setDescription(`🔓 Canal ${targetChannel} foi destrancado com sucesso!`);

            await interaction.reply({ embeds: [successEmbed], flags: 64 });

            const logChannel = await interaction.client.channels.fetch("1428564681315979277");
            
            const logEmbed = new EmbedBuilder()
                .setColor("#00FF00")
                .setTitle("🔓 Canal Destrancado")
                .setThumbnail(interaction.user.displayAvatarURL({ dynamic: true }))
                .addFields(
                    {
                        name: "👤 Moderador",
                        value: `${interaction.user.tag} (${interaction.user.id})`,
                        inline: true,
                    },
                    {
                        name: "📝 Canal",
                        value: `${targetChannel.name} (${targetChannel.id})`,
                        inline: true,
                    },
                    {
                        name: "⏰ Data/Hora",
                        value: `<t:${Math.floor(Date.now() / 1000)}:F>`,
                        inline: false,
                    }
                )
                .setFooter({ text: `Canal: #${targetChannel.name}` })
                .setTimestamp();

            await logChannel.send({ embeds: [logEmbed] });

        } catch (error) {
            console.error(error);
            const errorEmbed = new EmbedBuilder()
                .setColor("#FF0000")
                .setDescription("❌ Erro ao tentar destrancar o canal. Verifique minhas permissões!");
            
            await interaction.reply({ embeds: [errorEmbed], flags: 64 });
        }
    },
};
