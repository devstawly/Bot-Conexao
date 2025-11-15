const { SlashCommandBuilder, EmbedBuilder, ChannelType } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('serverinfo')
        .setDescription('Mostra informações detalhadas sobre o servidor'),
    
    async execute(interaction) {
        const guild = interaction.guild;
        
        await guild.members.fetch();
        await guild.channels.fetch();
        
        const owner = await guild.fetchOwner();
        
        const textChannels = guild.channels.cache.filter(c => c.type === ChannelType.GuildText).size;
        const voiceChannels = guild.channels.cache.filter(c => c.type === ChannelType.GuildVoice).size;
        const categories = guild.channels.cache.filter(c => c.type === ChannelType.GuildCategory).size;
        const threads = guild.channels.cache.filter(c => c.isThread()).size;
        
        const totalMembers = guild.memberCount;
        const humans = guild.members.cache.filter(member => !member.user.bot).size;
        const bots = guild.members.cache.filter(member => member.user.bot).size;
        const onlineMembers = guild.members.cache.filter(member => member.presence?.status !== 'offline').size;
        
        const roles = guild.roles.cache.size;
        const emojis = guild.emojis.cache.size;
        const stickers = guild.stickers.cache.size;
        
        const verificationLevels = {
            0: 'Nenhum',
            1: 'Baixo',
            2: 'Médio',
            3: 'Alto',
            4: 'Muito Alto'
        };
        
        const explicitContentFilter = {
            0: 'Desabilitado',
            1: 'Membros sem cargo',
            2: 'Todos os membros'
        };

        const boostLevel = guild.premiumTier;
        const boostCount = guild.premiumSubscriptionCount || 0;
        
        const boostEmoji = {
            0: '📊',
            1: '🥉',
            2: '🥈',
            3: '🥇'
        }[boostLevel] || '📊';

        const serverInfoEmbed = new EmbedBuilder()
            .setColor('#3498DB')
            .setTitle(`📊 Informações do Servidor`)
            .setThumbnail(guild.iconURL({ dynamic: true, size: 256 }))
            .setDescription(`Informações detalhadas sobre **${guild.name}**`)
            .addFields(
                { name: '📝 Nome do Servidor', value: `\`${guild.name}\``, inline: true },
                { name: '🆔 ID do Servidor', value: `\`${guild.id}\``, inline: true },
                { name: '👑 Dono', value: `${owner.user.tag}`, inline: true },
                { name: '\u200B', value: '\u200B', inline: false },
                { name: '📅 Criado em', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:F>\n(<t:${Math.floor(guild.createdTimestamp / 1000)}:R>)`, inline: false },
                { name: '\u200B', value: '\u200B', inline: false },
                { name: '👥 Membros', value: `\`${totalMembers}\` membros\n\`${humans}\` humanos\n\`${bots}\` bots\n\`${onlineMembers}\` online`, inline: true },
                { name: '📺 Canais', value: `\`${guild.channels.cache.size}\` total\n\`${textChannels}\` texto\n\`${voiceChannels}\` voz\n\`${categories}\` categorias\n\`${threads}\` threads`, inline: true },
                { name: '🎭 Outros', value: `\`${roles}\` cargos\n\`${emojis}\` emojis\n\`${stickers}\` stickers`, inline: true },
                { name: '\u200B', value: '\u200B', inline: false },
                { name: `${boostEmoji} Nível de Boost`, value: `Nível \`${boostLevel}\`\n\`${boostCount}\` boosts`, inline: true },
                { name: '🔒 Verificação', value: `\`${verificationLevels[guild.verificationLevel]}\``, inline: true },
                { name: '🔞 Filtro de Conteúdo', value: `\`${explicitContentFilter[guild.explicitContentFilter]}\``, inline: true }
            )
            .setFooter({ text: `Solicitado por ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL() })
            .setTimestamp();

        if (guild.bannerURL()) {
            serverInfoEmbed.setImage(guild.bannerURL({ size: 1024 }));
        }

        await interaction.reply({ embeds: [serverInfoEmbed] });
    },
};
