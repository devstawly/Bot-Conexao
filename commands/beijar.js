const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');

const kissGifs = [
    'https://media1.tenor.com/m/YDW_dT8pFc8AAAAC/anime-kiss.gif',
    'https://media1.tenor.com/m/yheo1JU2pOsAAAAC/anime-kiss.gif',
    'https://media1.tenor.com/m/uy0IB8a5wdcAAAAC/anime-kiss.gif',
    'https://media1.tenor.com/m/zF88yuDRjF4AAAAC/anime-couple-kiss.gif',
    'https://media1.tenor.com/m/AqN1pUKwWi8AAAAC/kiss-anime.gif',
    'https://media1.tenor.com/m/xnJQ_JgUkV8AAAAC/anime-kiss.gif',
    'https://media1.tenor.com/m/nKZwOVbcChkAAAAC/anime-kiss.gif',
    'https://media1.tenor.com/m/JbMlUo3TerYAAAAC/kiss-anime.gif'
];

module.exports = {
    data: new SlashCommandBuilder()
        .setName('beijar')
        .setDescription('Beije alguém especial! 💋')
        .addUserOption(option =>
            option.setName('usuario')
                .setDescription('Quem você quer beijar?')
                .setRequired(true)),
    async execute(interaction) {
        const target = interaction.options.getUser('usuario');

        if (target.id === interaction.user.id) {
            return interaction.reply({
                content: '❌ Você não pode beijar a si mesmo!',
                flags: 64
            });
        }

        if (target.bot) {
            return interaction.reply({
                content: '❌ Você não pode beijar um bot!',
                flags: 64
            });
        }

        const randomGif = kissGifs[Math.floor(Math.random() * kissGifs.length)];

        const embed = new EmbedBuilder()
            .setColor('#3498DB')
            .setDescription(`💋 **${interaction.user}** beijou **${target}**!`)
            .setImage(randomGif)
            .setTimestamp();

        const row = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId(`retribuir_beijar_${interaction.user.id}_${target.id}`)
                    .setLabel('Retribuir Beijo')
                    .setEmoji('💋')
                    .setStyle(ButtonStyle.Primary)
            );

        await interaction.reply({
            embeds: [embed],
            components: [row]
        });
    },
};
