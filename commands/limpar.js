const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('limpar')
        .setDescription('Limpar mensagens do chat')
        .addIntegerOption(option =>
            option.setName('quantidade')
                .setDescription('Quantidade de mensagens a deletar (1-100)')
                .setRequired(true)
                .setMinValue(1)
                .setMaxValue(100))
        .addUserOption(option =>
            option.setName('usuário')
                .setDescription('Deletar apenas mensagens de um usuário específico')
                .setRequired(false))
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages),
    
    async execute(interaction) {
        const amount = interaction.options.getInteger('quantidade');
        const targetUser = interaction.options.getUser('usuário');

        if (!interaction.guild.members.me.permissions.has(PermissionFlagsBits.ManageMessages)) {
            return interaction.reply({ 
                content: '❌ Não tenho permissão para gerenciar mensagens!', 
                flags: 64 
            });
        }

        await interaction.deferReply({ flags: 64 });

        try {
            let deletedMessages = [];
            let messagesToDelete = [];

            if (targetUser) {
                const messages = await interaction.channel.messages.fetch({ limit: 100 });
                messagesToDelete = messages.filter(msg => msg.author.id === targetUser.id).first(amount);
                
                if (messagesToDelete.length === 0) {
                    return interaction.editReply({ 
                        content: `❌ Não encontrei mensagens de ${targetUser.tag} para deletar.`, 
                        flags: 64 
                    });
                }
            } else {
                const messages = await interaction.channel.messages.fetch({ limit: amount });
                messagesToDelete = Array.from(messages.values());
            }

            if (messagesToDelete.length === 1) {
                await messagesToDelete[0].delete();
                deletedMessages = messagesToDelete;
            } else if (messagesToDelete.length > 1) {
                deletedMessages = await interaction.channel.bulkDelete(messagesToDelete, true);
            }

            const cleanEmbed = new EmbedBuilder()
                .setColor('#3498DB')
                .setTitle('🧹 Chat Limpo')
                .setDescription(`${deletedMessages.length || deletedMessages.size || 1} mensagens foram deletadas${targetUser ? ` de ${targetUser.tag}` : ''}.`)
                .addFields(
                    { name: '👮 Moderador', value: `${interaction.user.tag}`, inline: true },
                    { name: '📊 Quantidade', value: `${deletedMessages.length || deletedMessages.size || 1}`, inline: true }
                )
                .setTimestamp();

            await interaction.editReply({ embeds: [cleanEmbed], flags: 64 });

            setTimeout(async () => {
                try {
                    await interaction.deleteReply();
                } catch (error) {
                    console.error('Erro ao deletar resposta:', error);
                }
            }, 5000);

        } catch (error) {
            console.error('Erro ao limpar mensagens:', error);
            
            let errorMsg = '❌ Erro ao limpar mensagens.';
            if (error.code === 50034) {
                errorMsg = '❌ Não é possível deletar mensagens com mais de 14 dias em massa.';
            } else if (error.code === 50013) {
                errorMsg = '❌ Não tenho permissão para deletar essas mensagens.';
            }
            
            await interaction.editReply({ 
                content: errorMsg, 
                flags: 64 
            });
        }
    },
};
