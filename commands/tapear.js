const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

const slapGifs = [
    'https://media1.tenor.com/m/x4UzlAb8eIoAAAAC/anime-slap.gif',
    'https://media1.tenor.com/m/VNrTeUT72lwAAAAC/anime-slap.gif',
    'https://media1.tenor.com/m/KBIy_bV2KFIAAAAC/slap-smack.gif',
    'https://media1.tenor.com/m/mCdO1QugvE8AAAAC/anime-slap.gif',
    'https://media1.tenor.com/m/dVx8wHUO6MIAAAAC/bofetada-slap.gif',
    'https://media1.tenor.com/m/xnAO6N-wl-cAAAAC/anime-slap.gif',
    'https://media1.tenor.com/m/wYygD1r8J10AAAAC/anime-slap.gif',
    'https://media1.tenor.com/m/OcXTmW9a2bIAAAAC/anime-slap.gif'
];

module.exports = {
    data: new SlashCommandBuilder()
        .setName('tapear')
        .setDescription('Dê um tapa em alguém! 👋')
        .addUserOption(option =>
            option.setName('usuario')
                .setDescription('Quem você quer tapear?')
                .setRequired(true)),
    async execute(interaction) {
        const target = interaction.options.getUser('usuario');

        if (target.id === interaction.user.id) {
            return interaction.reply({
                content: '❌ Você não pode se tapear!',
                flags: 64
            });
        }

        if (target.bot) {
            return interaction.reply({
                content: '❌ Você não pode tapear um bot!',
                flags: 64
            });
        }

        const randomGif = slapGifs[Math.floor(Math.random() * slapGifs.length)];

        const embed = new EmbedBuilder()
            .setColor('#3498DB')
            .setDescription(`👋 **${interaction.user}** deu um tapa em **${target}**!`)
            .setImage(randomGif)
            .setTimestamp();

        const row = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId(`retribuir_tapear_${interaction.user.id}_${target.id}`)
                    .setLabel('Retribuir Tapa')
                    .setEmoji('👋')
                    .setStyle(ButtonStyle.Danger)
            );

        await interaction.reply({
            embeds: [embed],
            components: [row]
        });
    },
};
