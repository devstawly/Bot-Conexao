const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

const hugGifs = [
    'https://media1.tenor.com/m/oR0La6qCJ0gAAAAC/anime-hug.gif',
    'https://media1.tenor.com/m/hCsDoj6e7GEAAAAC/anime-hug.gif',
    'https://media1.tenor.com/m/ZW88bdFAkjIAAAAC/hug-anime.gif',
    'https://media1.tenor.com/m/h6B-f1YBUKkAAAAC/anime-hug.gif',
    'https://media1.tenor.com/m/hhIv89EDE68AAAAC/anime-hug.gif',
    'https://media1.tenor.com/m/vn8A67SGuPoAAAAC/anime-hug.gif',
    'https://media1.tenor.com/m/rfDfbc_UAH8AAAAC/hug.gif',
    'https://media1.tenor.com/m/FzfBj73ILOoAAAAC/anime-hug.gif'
];

module.exports = {
    data: new SlashCommandBuilder()
        .setName('abracar')
        .setDescription('Dê um abraço caloroso em alguém! 🤗')
        .addUserOption(option =>
            option.setName('usuario')
                .setDescription('Quem você quer abraçar?')
                .setRequired(true)),
    async execute(interaction) {
        const target = interaction.options.getUser('usuario');

        if (target.id === interaction.user.id) {
            return interaction.reply({
                content: '❌ Você não pode abraçar a si mesmo!',
                flags: 64
            });
        }

        if (target.bot) {
            return interaction.reply({
                content: '❌ Você não pode abraçar um bot!',
                flags: 64
            });
        }

        const randomGif = hugGifs[Math.floor(Math.random() * hugGifs.length)];

        const embed = new EmbedBuilder()
            .setColor('#3498DB')
            .setDescription(`🤗 **${interaction.user}** abraçou **${target}**!`)
            .setImage(randomGif)
            .setTimestamp();

        const row = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId(`retribuir_abracar_${interaction.user.id}_${target.id}`)
                    .setLabel('Retribuir Abraço')
                    .setEmoji('🤗')
                    .setStyle(ButtonStyle.Primary)
            );

        await interaction.reply({
            embeds: [embed],
            components: [row]
        });
    },
};
