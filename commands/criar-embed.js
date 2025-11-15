const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('criar-embed')
        .setDescription('Cria um embed personalizado')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addStringOption(option =>
            option.setName('titulo')
                .setDescription('Título do embed')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('descricao')
                .setDescription('Descrição do embed')
                .setRequired(true))
        .addStringOption(option =>
            option.setName('cor')
                .setDescription('Cor do embed (hex, ex: #0099ff)')
                .setRequired(false))
        .addStringOption(option =>
            option.setName('imagem')
                .setDescription('URL da imagem')
                .setRequired(false))
        .addStringOption(option =>
            option.setName('thumbnail')
                .setDescription('URL da thumbnail')
                .setRequired(false))
        .addStringOption(option =>
            option.setName('footer')
                .setDescription('Texto do rodapé')
                .setRequired(false)),
    
    async execute(interaction) {
        const titulo = interaction.options.getString('titulo');
        const descricao = interaction.options.getString('descricao');
        const cor = interaction.options.getString('cor') || '#0099ff';
        const imagem = interaction.options.getString('imagem');
        const thumbnail = interaction.options.getString('thumbnail');
        const footer = interaction.options.getString('footer');

        const embed = new EmbedBuilder()
            .setTitle(titulo)
            .setDescription(descricao)
            .setColor('#3498DB')
            .setTimestamp();

        if (imagem) {
            embed.setImage(imagem);
        }

        if (thumbnail) {
            embed.setThumbnail(thumbnail);
        }

        if (footer) {
            embed.setFooter({ text: footer });
        }

        await interaction.reply({ 
            content: '✅ Embed criado com sucesso!', 
            flags: 64 
        });

        await interaction.channel.send({ embeds: [embed] });
    },
};
