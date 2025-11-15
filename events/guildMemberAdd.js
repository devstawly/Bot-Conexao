const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const config = require('../config.js');

module.exports = {
    name: 'guildMemberAdd',
    async execute(member, client) {
        try {
            for (const roleId of config.autoRoles) {
                const role = member.guild.roles.cache.get(roleId);
                if (role) {
                    try {
                        await member.roles.add(role);
                    } catch (roleError) {
                        if (roleError.code === 50013) {
                            console.error(`⚠️ Sem permissão para adicionar o cargo "${role.name}" (${roleId}). Verifique:`);
                            console.error(`   1. O bot tem a permissão "Gerenciar Cargos"`);
                            console.error(`   2. O cargo do bot está acima do cargo "${role.name}" na hierarquia`);
                        } else {
                            console.error(`Erro ao adicionar cargo ${roleId}:`, roleError.message);
                        }
                    }
                }
            }

            const welcomeChannel = member.guild.channels.cache.get(config.welcomeChannel);
            if (welcomeChannel) {
                const welcomeEmbed = new EmbedBuilder()
                    .setColor('#3498DB')
                    .setTitle('🎉 Bem-vindo ao servidor!')
                    .setDescription(`Olá ${member}, seja muito bem-vindo(a) ao nosso servidor!`)
                    .setThumbnail(member.user.displayAvatarURL({ dynamic: true }))
                    .setImage('https://i.imgur.com/KZDYkPJ.png')
                    .addFields(
                        { name: '👤 Membro', value: `${member.user.tag}`, inline: true },
                        { name: '📅 Conta criada', value: `<t:${Math.floor(member.user.createdTimestamp / 1000)}:R>`, inline: true },
                        { name: '📊 Membro #', value: `${member.guild.memberCount}`, inline: true }
                    )
                    .setTimestamp();

                const buttonsRow = new ActionRowBuilder()
                    .addComponents(
                        new ButtonBuilder()
                            .setLabel('📜 Regras')
                            .setStyle(ButtonStyle.Link)
                            .setURL(`https://discord.com/channels/${member.guild.id}/1428564681315979274`),
                        new ButtonBuilder()
                            .setLabel('🔍 Spoilers')
                            .setStyle(ButtonStyle.Link)
                            .setURL(`https://discord.com/channels/${member.guild.id}/1428569550504595467`),
                        new ButtonBuilder()
                            .setLabel('🎫 Suporte')
                            .setStyle(ButtonStyle.Link)
                            .setURL(`https://discord.com/channels/${member.guild.id}/1392220412640890940`)
                    );
                
                await welcomeChannel.send({ embeds: [welcomeEmbed], components: [buttonsRow] });
            }

            let usedInvite = null;
            
            try {
                const newInvites = await member.guild.invites.fetch();
                const oldInvites = client.invites.get(member.guild.id) || new Map();
                
                usedInvite = newInvites.find(invite => {
                    const oldUses = oldInvites.get(invite.code) || 0;
                    return invite.uses > oldUses;
                });

                client.invites.set(member.guild.id, new Map(newInvites.map((invite) => [invite.code, invite.uses])));
            } catch (error) {
                console.error('Erro ao rastrear convites:', error);
            }

            const inviteChannel = member.guild.channels.cache.get(config.inviteChannel);
            const inviteLogsChannel = member.guild.channels.cache.get(config.inviteLogsChannel);

            if (usedInvite) {
                const inviter = await client.users.fetch(usedInvite.inviter.id);
                
                if (inviteChannel) {
                    const inviteEmbed = new EmbedBuilder()
                        .setColor('#3498DB')
                        .setTitle('📨 Novo membro por convite')
                        .setDescription(`${member} entrou usando o convite de ${inviter}`)
                        .addFields(
                            { name: '👤 Convidado por', value: `${inviter.tag}`, inline: true },
                            { name: '🔗 Código do convite', value: `${usedInvite.code}`, inline: true },
                            { name: '📊 Total de usos', value: `${usedInvite.uses}`, inline: true }
                        )
                        .setTimestamp();
                    
                    await inviteChannel.send({ embeds: [inviteEmbed] });
                }

                if (inviteLogsChannel) {
                    const logEmbed = new EmbedBuilder()
                        .setColor('#3498DB')
                        .setTitle('📥 Entrada de Membro')
                        .setDescription(`**${member.user.tag}** entrou no servidor`)
                        .addFields(
                            { name: '🆔 ID do Membro', value: `${member.id}`, inline: true },
                            { name: '👤 Convidado por', value: `${inviter.tag}`, inline: true },
                            { name: '🔗 Convite', value: `${usedInvite.code}`, inline: true }
                        )
                        .setTimestamp();
                    
                    await inviteLogsChannel.send({ embeds: [logEmbed] });
                }
            } else {
                if (inviteLogsChannel) {
                    const logEmbed = new EmbedBuilder()
                        .setColor('#3498DB')
                        .setTitle('📥 Entrada de Membro')
                        .setDescription(`**${member.user.tag}** entrou no servidor`)
                        .addFields(
                            { name: '🆔 ID do Membro', value: `${member.id}`, inline: true },
                            { name: '⚠️ Convite', value: 'Não identificado', inline: true }
                        )
                        .setTimestamp();
                    
                    await inviteLogsChannel.send({ embeds: [logEmbed] });
                }
            }

        } catch (error) {
            console.error('Erro no evento guildMemberAdd:', error);
        }
    },
};
