const { EmbedBuilder } = require('discord.js');
const config = require('../config.js');

module.exports = {
    name: 'guildMemberRemove',
    async execute(member, client) {
        try {
            const inviteLogsChannel = member.guild.channels.cache.get(config.inviteLogsChannel);
            
            if (inviteLogsChannel) {
                const fields = [
                    { name: '🆔 ID do Membro', value: `${member.id}`, inline: true },
                    { name: '📊 Membros restantes', value: `${member.guild.memberCount}`, inline: true }
                ];
                
                if (member.joinedTimestamp) {
                    fields.push({ name: '📅 Entrou em', value: `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>`, inline: true });
                }
                
                if (member.user?.createdTimestamp) {
                    fields.push({ name: '🎂 Conta criada', value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`, inline: true });
                }
                
                const logEmbed = new EmbedBuilder()
                    .setColor('#3498DB')
                    .setTitle('📤 Saída de Membro')
                    .setDescription(`**${member.user?.tag || member.user?.username || 'Usuário Desconhecido'}** saiu do servidor`)
                    .setThumbnail(member.user?.displayAvatarURL({ dynamic: true, size: 256 }) || null)
                    .addFields(fields)
                    .setFooter({ text: `Total de membros: ${member.guild.memberCount}` })
                    .setTimestamp();
                
                await inviteLogsChannel.send({ embeds: [logEmbed] });
                console.log(`📤 ${member.user?.tag || 'Usuário'} saiu do servidor`);
            }
        } catch (error) {
            console.error('Erro no evento guildMemberRemove:', error);
        }
    },
};
