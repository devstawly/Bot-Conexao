const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, StringSelectMenuBuilder, PermissionFlagsBits, ChannelType } = require('discord.js');
const config = require('../config.js');
const formularioStaff = require('../commands/formulario-staff.js');

module.exports = {
    name: 'interactionCreate',
    async execute(interaction, client) {
        if (interaction.isChatInputCommand()) {
            const command = client.commands.get(interaction.commandName);

            if (!command) return;

            try {
                await command.execute(interaction);
            } catch (error) {
                console.error(error);
                const errorMessage = { content: 'Erro ao executar este comando!', flags: 64 };
                if (interaction.replied || interaction.deferred) {
                    await interaction.followUp(errorMessage);
                } else {
                    await interaction.reply(errorMessage);
                }
            }
        }

        if (interaction.isModalSubmit()) {
            if (interaction.customId.startsWith('staff_form_')) {
                try {
                    await formularioStaff.handleModalSubmit(interaction, client);
                } catch (error) {
                    console.error('Erro ao processar formulário:', error);
                    const errorEmbed = new EmbedBuilder()
                        .setColor('#FF0000')
                        .setDescription('❌ Erro ao processar o formulário. Tente novamente.');
                    
                    if (interaction.replied || interaction.deferred) {
                        await interaction.followUp({ embeds: [errorEmbed], flags: 64 });
                    } else {
                        await interaction.reply({ embeds: [errorEmbed], flags: 64 });
                    }
                }
                return;
            }
        }

        if (interaction.isStringSelectMenu()) {
            if (interaction.customId === 'ticket_select') {
                await interaction.deferReply({ flags: 64 });

                const ticketType = interaction.values[0];
                
                if (ticketType === 'cancel_ticket_selection') {
                    return interaction.editReply({ 
                        content: '❌ Seleção cancelada.', 
                        flags: 64 
                    });
                }
                
                const category = config.ticketCategories.find(cat => cat.value === ticketType);
                
                const existingTicket = interaction.guild.channels.cache.find(
                    channel => channel.topic === `Ticket de ${interaction.user.id}` && 
                    channel.parentId === config.ticketCategory
                );

                if (existingTicket) {
                    return interaction.editReply({ 
                        content: `❌ Você já tem um ticket aberto: ${existingTicket}`, 
                        flags: 64 
                    });
                }

                const permissionOverwrites = [
                    {
                        id: interaction.guild.id,
                        deny: [PermissionFlagsBits.ViewChannel],
                    },
                    {
                        id: interaction.user.id,
                        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.AttachFiles],
                    },
                ];

                const staffRole = interaction.guild.roles.cache.get(config.staffRole);
                if (staffRole) {
                    permissionOverwrites.push({
                        id: config.staffRole,
                        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.AttachFiles],
                    });
                }

                if (ticketType === 'bugs') {
                    const viewOnlyRoles = ['1385319693572640818', '1385319365942972486', '1385319415549001778', '1385319461766303844'];
                    for (const roleId of viewOnlyRoles) {
                        const role = interaction.guild.roles.cache.get(roleId);
                        if (role) {
                            permissionOverwrites.push({
                                id: roleId,
                                allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.SendMessages, PermissionFlagsBits.AttachFiles],
                            });
                        }
                    }
                }

                const ticketChannel = await interaction.guild.channels.create({
                    name: `ticket-${interaction.user.username}`,
                    type: ChannelType.GuildText,
                    parent: config.ticketCategory,
                    topic: `Ticket de ${interaction.user.id}`,
                    permissionOverwrites: permissionOverwrites,
                });

                const ticketEmbed = new EmbedBuilder()
                    .setColor('#3498DB')
                    .setTitle(`${category.emoji} ${category.label}`)
                    .setDescription(`Olá ${interaction.user}, bem-vindo ao seu ticket!\n\nDescreva seu problema ou dúvida que nossa equipe irá atendê-lo em breve.`)
                    .addFields(
                        { name: '📂 Categoria', value: category.label, inline: true },
                        { name: '👤 Aberto por', value: interaction.user.tag, inline: true }
                    )
                    .setTimestamp();

                const selectMenu1 = new StringSelectMenuBuilder()
                    .setCustomId('ticket_actions')
                    .setPlaceholder('⚙️ Selecione uma ação')
                    .addOptions([
                        {
                            label: 'Cancelar',
                            value: 'cancel_selection',
                            description: 'Limpar a seleção atual',
                            emoji: '❌'
                        },
                        {
                            label: 'Assumir Ticket',
                            value: 'claim_ticket',
                            description: 'Assumir o atendimento deste ticket',
                            emoji: '✋'
                        },
                        {
                            label: 'Fechar Ticket',
                            value: 'close_ticket',
                            description: 'Fechar e arquivar o ticket',
                            emoji: '🔒'
                        },
                        {
                            label: 'Deletar Ticket',
                            value: 'delete_ticket',
                            description: 'Deletar permanentemente o ticket',
                            emoji: '🗑️'
                        },
                        {
                            label: 'Limpar Categoria',
                            value: 'clear_ticket_category',
                            description: 'Deletar todos os tickets da categoria',
                            emoji: '🧹'
                        }
                    ]);

                const selectMenu2 = new StringSelectMenuBuilder()
                    .setCustomId('ticket_utils')
                    .setPlaceholder('🛠️ Ferramentas do Ticket')
                    .addOptions([
                        {
                            label: 'Cancelar',
                            value: 'cancel_selection',
                            description: 'Limpar a seleção atual',
                            emoji: '❌'
                        },
                        {
                            label: 'Enviar Transcript',
                            value: 'transcript_ticket',
                            description: 'Enviar transcrição do ticket',
                            emoji: '📄'
                        },
                        {
                            label: 'Notificar Usuário',
                            value: 'notify_user_ticket',
                            description: 'Enviar notificação ao usuário',
                            emoji: '📩'
                        },
                        {
                            label: 'Chamada de Voz',
                            value: 'voice_call_ticket',
                            description: 'Criar canal de voz para o ticket',
                            emoji: '🎙️'
                        },
                        {
                            label: 'Deletar Canal de Voz',
                            value: 'delete_voice_ticket',
                            description: 'Remover o canal de voz do ticket',
                            emoji: '🔇'
                        }
                    ]);

                const row1 = new ActionRowBuilder().addComponents(selectMenu1);
                const row2 = new ActionRowBuilder().addComponents(selectMenu2);

                await ticketChannel.send({ 
                    content: `${interaction.user} | <@&${config.staffRole}>`, 
                    embeds: [ticketEmbed], 
                    components: [row1, row2] 
                });

                await interaction.editReply({ 
                    content: `✅ Ticket criado com sucesso! ${ticketChannel}`, 
                    flags: 64 
                });

                const logChannel = client.channels.cache.get('1428564681315979277');
                if (logChannel) {
                    const logEmbed = new EmbedBuilder()
                        .setColor('#3498DB')
                        .setTitle('🎫 Ticket Aberto')
                        .setDescription(`Um novo ticket foi criado`)
                        .addFields(
                            { name: '📂 Categoria', value: category.label, inline: true },
                            { name: '👤 Aberto por', value: `${interaction.user.tag} (${interaction.user})`, inline: true },
                            { name: '📍 Canal', value: `${ticketChannel}`, inline: true }
                        )
                        .setThumbnail(interaction.user.displayAvatarURL({ dynamic: true }))
                        .setTimestamp();
                    
                    logChannel.send({ embeds: [logEmbed] });
                }
            }

            if (interaction.customId === 'report_select') {
                await interaction.deferReply({ flags: 64 });

                const reportType = interaction.values[0];
                
                if (reportType === 'cancel_report_selection') {
                    return interaction.editReply({ 
                        content: '❌ Seleção cancelada.', 
                        flags: 64 
                    });
                }
                
                const reportInfo = config.reportTypes.find(type => type.value === reportType);
                
                const existingReport = interaction.guild.channels.cache.find(
                    channel => channel.topic === `Denúncia de ${interaction.user.id}` && 
                    channel.parentId === config.reportCategory
                );

                if (existingReport) {
                    return interaction.editReply({ 
                        content: `❌ Você já tem uma denúncia aberta: ${existingReport}`, 
                        flags: 64 
                    });
                }

                const reportPermissionOverwrites = [
                    {
                        id: interaction.guild.id,
                        deny: [PermissionFlagsBits.ViewChannel],
                    },
                    {
                        id: interaction.user.id,
                        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.AttachFiles],
                    },
                ];

                const reportStaffRole = interaction.guild.roles.cache.get(config.staffRole);
                if (reportStaffRole) {
                    reportPermissionOverwrites.push({
                        id: config.staffRole,
                        allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.AttachFiles],
                    });
                }

                if (reportType === 'report_staff') {
                    const viewOnlyRoles = ['1385319693572640818', '1385319365942972486', '1385319415549001778'];
                    for (const roleId of viewOnlyRoles) {
                        const role = interaction.guild.roles.cache.get(roleId);
                        if (role) {
                            reportPermissionOverwrites.push({
                                id: roleId,
                                allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.ReadMessageHistory, PermissionFlagsBits.SendMessages, PermissionFlagsBits.AttachFiles],
                            });
                        }
                    }
                }

                const reportChannel = await interaction.guild.channels.create({
                    name: `denuncia-${interaction.user.username}`,
                    type: ChannelType.GuildText,
                    parent: config.reportCategory,
                    topic: `Denúncia de ${interaction.user.id}`,
                    permissionOverwrites: reportPermissionOverwrites,
                });

                let descriptionText = '';
                if (reportType === 'report_user') {
                    descriptionText = '• Nome/ID do usuário denunciado\n• Descrição detalhada do ocorrido\n• Prints/provas (se possível)';
                } else if (reportType === 'report_staff') {
                    descriptionText = '• Nome/ID do membro da staff\n• Descrição detalhada do abuso/má conduta\n• Prints/provas (se possível)';
                } else if (reportType === 'report_punishment') {
                    descriptionText = '• Qual punição você recebeu (ban, timeout, etc)\n• Quando recebeu a punição\n• Por que você acredita que a punição foi injusta\n• Qualquer contexto adicional';
                }

                const reportEmbed = new EmbedBuilder()
                    .setColor('#3498DB')
                    .setTitle(`${reportInfo.emoji} ${reportInfo.label}`)
                    .setDescription(`Olá ${interaction.user}, bem-vindo ao canal de denúncia!\n\n**Por favor, forneça as seguintes informações:**\n\n${descriptionText}\n\n*Todas as denúncias são tratadas com confidencialidade.*`)
                    .addFields(
                        { name: '📂 Tipo', value: reportInfo.label, inline: true },
                        { name: '👤 Denunciante', value: interaction.user.tag, inline: true },
                        { name: '🔒 Status', value: 'Aguardando análise', inline: true }
                    )
                    .setFooter({ text: 'Denúncias falsas podem resultar em punições' })
                    .setTimestamp();

                const selectMenu1 = new StringSelectMenuBuilder()
                    .setCustomId('report_actions')
                    .setPlaceholder('⚙️ Selecione uma ação')
                    .addOptions([
                        {
                            label: 'Cancelar',
                            value: 'cancel_selection',
                            description: 'Limpar a seleção atual',
                            emoji: '❌'
                        },
                        {
                            label: 'Assumir Denúncia',
                            value: 'claim_report',
                            description: 'Assumir o atendimento desta denúncia',
                            emoji: '✋'
                        },
                        {
                            label: 'Fechar Denúncia',
                            value: 'close_report',
                            description: 'Fechar e arquivar a denúncia',
                            emoji: '🔒'
                        },
                        {
                            label: 'Deletar Denúncia',
                            value: 'delete_report',
                            description: 'Deletar permanentemente a denúncia',
                            emoji: '🗑️'
                        },
                        {
                            label: 'Limpar Categoria',
                            value: 'clear_report_category',
                            description: 'Deletar todas as denúncias da categoria',
                            emoji: '🧹'
                        }
                    ]);

                const selectMenu2 = new StringSelectMenuBuilder()
                    .setCustomId('report_utils')
                    .setPlaceholder('🛠️ Ferramentas da Denúncia')
                    .addOptions([
                        {
                            label: 'Cancelar',
                            value: 'cancel_selection',
                            description: 'Limpar a seleção atual',
                            emoji: '❌'
                        },
                        {
                            label: 'Enviar Transcript',
                            value: 'transcript_report',
                            description: 'Enviar transcrição da denúncia',
                            emoji: '📄'
                        },
                        {
                            label: 'Notificar Usuário',
                            value: 'notify_user_report',
                            description: 'Enviar notificação ao usuário',
                            emoji: '📩'
                        },
                        {
                            label: 'Chamada de Voz',
                            value: 'voice_call_report',
                            description: 'Criar canal de voz para a denúncia',
                            emoji: '🎙️'
                        },
                        {
                            label: 'Deletar Canal de Voz',
                            value: 'delete_voice_report',
                            description: 'Remover o canal de voz da denúncia',
                            emoji: '🔇'
                        }
                    ]);

                const row1 = new ActionRowBuilder().addComponents(selectMenu1);
                const row2 = new ActionRowBuilder().addComponents(selectMenu2);

                await reportChannel.send({ 
                    content: `${interaction.user} | <@&${config.staffRole}>`, 
                    embeds: [reportEmbed], 
                    components: [row1, row2] 
                });

                await interaction.editReply({ 
                    content: `✅ Denúncia criada com sucesso! ${reportChannel}`, 
                    flags: 64 
                });

                const logChannelReport = client.channels.cache.get('1428564681315979277');
                if (logChannelReport) {
                    const logEmbed = new EmbedBuilder()
                        .setColor('#3498DB')
                        .setTitle('🚨 Denúncia Aberta')
                        .setDescription(`Uma nova denúncia foi criada`)
                        .addFields(
                            { name: '📂 Tipo', value: reportInfo.label, inline: true },
                            { name: '👤 Aberto por', value: `${interaction.user.tag} (${interaction.user})`, inline: true },
                            { name: '📍 Canal', value: `${reportChannel}`, inline: true }
                        )
                        .setThumbnail(interaction.user.displayAvatarURL({ dynamic: true }))
                        .setTimestamp();
                    
                    logChannelReport.send({ embeds: [logEmbed] });
                }
            }

            if (interaction.customId === 'ticket_actions' || interaction.customId === 'ticket_utils') {
                const selectedAction = interaction.values[0];
                
                if (selectedAction === 'cancel_selection') {
                    return interaction.reply({ 
                        content: '❌ Seleção cancelada.', 
                        flags: 64 
                    });
                }
                
                interaction.customId = selectedAction;
            }

            if (interaction.customId === 'report_actions' || interaction.customId === 'report_utils') {
                const selectedAction = interaction.values[0];
                
                if (selectedAction === 'cancel_selection') {
                    return interaction.reply({ 
                        content: '❌ Seleção cancelada.', 
                        flags: 64 
                    });
                }
                
                interaction.customId = selectedAction;
            }
        }

        if (interaction.isButton() && (interaction.customId === 'open_staff_form' || interaction.customId === 'continue_form_2' || interaction.customId === 'continue_form_3')) {
            try {
                await formularioStaff.handleFormButtonClick(interaction);
            } catch (error) {
                console.error('Erro ao abrir formulário:', error);
                const errorEmbed = new EmbedBuilder()
                    .setColor('#FF0000')
                    .setDescription('❌ Erro ao abrir o formulário. Tente novamente.');
                await interaction.reply({ embeds: [errorEmbed], flags: 64 });
            }
            return;
        }

        if (interaction.isButton() && (interaction.customId.startsWith('approve_form_') || interaction.customId.startsWith('reject_form_'))) {
            try {
                await formularioStaff.handleButtonClick(interaction);
            } catch (error) {
                console.error('Erro ao processar aprovação/negação:', error);
                const errorEmbed = new EmbedBuilder()
                    .setColor('#FF0000')
                    .setDescription('❌ Erro ao processar a resposta. Tente novamente.');
                await interaction.reply({ embeds: [errorEmbed], flags: 64 });
            }
            return;
        }

        if (interaction.isButton() || interaction.isStringSelectMenu()) {
            if (interaction.customId === 'claim_ticket') {
                const hasStaffRole = interaction.member.roles.cache.has(config.staffRole);

                if (!hasStaffRole) {
                    return interaction.reply({ 
                        content: '❌ Apenas membros da equipe podem assumir tickets!', 
                        flags: 64 
                    });
                }

                const claimEmbed = new EmbedBuilder()
                    .setColor('#3498DB')
                    .setDescription(`✅ Ticket assumido por ${interaction.user}`)
                    .setTimestamp();

                await interaction.reply({ embeds: [claimEmbed] });

                try {
                    const userId = interaction.channel.topic.split(' ')[2];
                    const user = await client.users.fetch(userId);
                    
                    const dmEmbed = new EmbedBuilder()
                        .setColor('#3498DB')
                        .setTitle('🎫 Ticket Assumido')
                        .setDescription(`Seu ticket **${interaction.channel.name}** foi assumido por **${interaction.user.tag}** e em breve você receberá uma resposta!`)
                        .setTimestamp();

                    await user.send({ embeds: [dmEmbed] });
                } catch (error) {
                    console.error('Erro ao enviar DM ao usuário:', error);
                }
            }

            if (interaction.customId === 'close_ticket') {
                const closeEmbed = new EmbedBuilder()
                    .setColor('#3498DB')
                    .setTitle('🔒 Ticket Fechado')
                    .setDescription(`Ticket fechado por ${interaction.user}\n\nO ticket foi arquivado. Use o botão "Deletar Ticket" para remover o canal.`)
                    .setTimestamp();

                await interaction.reply({ embeds: [closeEmbed] });

                await interaction.channel.permissionOverwrites.edit(interaction.channel.topic.split(' ')[2], {
                    SendMessages: false
                });

                const logChannel = client.channels.cache.get('1428564681315979277');
                if (logChannel) {
                    try {
                        const userId = interaction.channel.topic.split(' ')[2];
                        const user = await client.users.fetch(userId);
                        
                        const logEmbed = new EmbedBuilder()
                            .setColor('#3498DB')
                            .setTitle('🔒 Ticket Fechado')
                            .setDescription(`Um ticket foi fechado`)
                            .addFields(
                                { name: '📍 Canal', value: interaction.channel.name, inline: true },
                                { name: '👤 Criador do Ticket', value: `${user.tag} (${user})`, inline: true },
                                { name: '🔒 Fechado por', value: `${interaction.user.tag} (${interaction.user})`, inline: true }
                            )
                            .setThumbnail(interaction.user.displayAvatarURL({ dynamic: true }))
                            .setTimestamp();
                        
                        logChannel.send({ embeds: [logEmbed] });

                        const feedbackEmbed = new EmbedBuilder()
                            .setColor('#3498DB')
                            .setTitle('⭐ Avalie o Atendimento')
                            .setDescription(`Olá ${user}!\n\nSeu ticket foi fechado. Gostaríamos muito de saber sua opinião sobre o atendimento recebido.\n\nPor favor, avalie nosso atendimento clicando em uma das estrelas abaixo:`)
                            .setFooter({ text: 'Sua opinião é muito importante para nós!' })
                            .setTimestamp();

                        const feedbackRow = new ActionRowBuilder()
                            .addComponents(
                                new ButtonBuilder()
                                    .setCustomId(`feedback_1_${interaction.channel.id}`)
                                    .setLabel('⭐')
                                    .setStyle(ButtonStyle.Danger),
                                new ButtonBuilder()
                                    .setCustomId(`feedback_2_${interaction.channel.id}`)
                                    .setLabel('⭐⭐')
                                    .setStyle(ButtonStyle.Danger),
                                new ButtonBuilder()
                                    .setCustomId(`feedback_3_${interaction.channel.id}`)
                                    .setLabel('⭐⭐⭐')
                                    .setStyle(ButtonStyle.Primary),
                                new ButtonBuilder()
                                    .setCustomId(`feedback_4_${interaction.channel.id}`)
                                    .setLabel('⭐⭐⭐⭐')
                                    .setStyle(ButtonStyle.Success),
                                new ButtonBuilder()
                                    .setCustomId(`feedback_5_${interaction.channel.id}`)
                                    .setLabel('⭐⭐⭐⭐⭐')
                                    .setStyle(ButtonStyle.Success)
                            );

                        try {
                            await user.send({ embeds: [feedbackEmbed], components: [feedbackRow] });
                        } catch (dmError) {
                            await interaction.channel.send({ 
                                content: `${user}`, 
                                embeds: [feedbackEmbed], 
                                components: [feedbackRow] 
                            });
                        }
                    } catch (error) {
                        console.error('Erro ao enviar log de fechamento de ticket:', error);
                    }
                }
            }

            if (interaction.customId === 'delete_ticket') {
                const hasStaffRole = interaction.member.roles.cache.has(config.staffRole);

                if (!hasStaffRole) {
                    return interaction.reply({ 
                        content: '❌ Apenas membros da equipe podem deletar tickets!', 
                        flags: 64 
                    });
                }

                const deleteEmbed = new EmbedBuilder()
                    .setColor('#3498DB')
                    .setTitle('🗑️ Deletando Ticket')
                    .setDescription(`Ticket deletado por ${interaction.user}\n\nEste canal será removido em 5 segundos...`)
                    .setTimestamp();

                await interaction.reply({ embeds: [deleteEmbed] });

                const logChannel = client.channels.cache.get('1428564681315979277');
                if (logChannel) {
                    try {
                        const userId = interaction.channel.topic.split(' ')[2];
                        const user = await client.users.fetch(userId);
                        
                        const logEmbed = new EmbedBuilder()
                            .setColor('#3498DB')
                            .setTitle('🗑️ Ticket Deletado')
                            .setDescription(`Um ticket foi deletado`)
                            .addFields(
                                { name: '📍 Canal', value: interaction.channel.name, inline: true },
                                { name: '👤 Criador do Ticket', value: `${user.tag} (${user})`, inline: true },
                                { name: '🗑️ Deletado por', value: `${interaction.user.tag} (${interaction.user})`, inline: true }
                            )
                            .setThumbnail(interaction.user.displayAvatarURL({ dynamic: true }))
                            .setTimestamp();
                        
                        logChannel.send({ embeds: [logEmbed] });
                    } catch (error) {
                        console.error('Erro ao enviar log de deleção de ticket:', error);
                    }
                }

                setTimeout(async () => {
                    await interaction.channel.delete();
                }, 5000);
            }

            if (interaction.customId === 'claim_report') {
                const hasStaffRole = interaction.member.roles.cache.has(config.staffRole);

                if (!hasStaffRole) {
                    return interaction.reply({ 
                        content: '❌ Apenas membros da equipe podem assumir denúncias!', 
                        flags: 64 
                    });
                }

                const claimEmbed = new EmbedBuilder()
                    .setColor('#3498DB')
                    .setDescription(`✅ Denúncia assumida por ${interaction.user}`)
                    .setTimestamp();

                await interaction.reply({ embeds: [claimEmbed] });

                try {
                    const userId = interaction.channel.topic.split(' ')[2];
                    const user = await client.users.fetch(userId);
                    
                    const dmEmbed = new EmbedBuilder()
                        .setColor('#3498DB')
                        .setTitle('🚨 Denúncia Assumida')
                        .setDescription(`Sua denúncia **${interaction.channel.name}** foi assumida por **${interaction.user.tag}** e em breve você receberá uma resposta!`)
                        .setTimestamp();

                    await user.send({ embeds: [dmEmbed] });
                } catch (error) {
                    console.error('Erro ao enviar DM ao usuário:', error);
                }
            }

            if (interaction.customId === 'close_report') {
                const hasStaffRole = interaction.member.roles.cache.has(config.staffRole);

                if (!hasStaffRole) {
                    return interaction.reply({ 
                        content: '❌ Apenas membros da equipe podem fechar denúncias!', 
                        flags: 64 
                    });
                }

                const closeEmbed = new EmbedBuilder()
                    .setColor('#3498DB')
                    .setTitle('🔒 Denúncia Fechada')
                    .setDescription(`Denúncia fechada por ${interaction.user}\n\nA denúncia foi arquivada. Use o botão "Deletar Denúncia" para remover o canal.`)
                    .setTimestamp();

                await interaction.reply({ embeds: [closeEmbed] });

                await interaction.channel.permissionOverwrites.edit(interaction.channel.topic.split(' ')[2], {
                    SendMessages: false
                });

                const logChannel = client.channels.cache.get('1428564681315979277');
                if (logChannel) {
                    try {
                        const userId = interaction.channel.topic.split(' ')[2];
                        const user = await client.users.fetch(userId);
                        
                        const logEmbed = new EmbedBuilder()
                            .setColor('#3498DB')
                            .setTitle('🔒 Denúncia Fechada')
                            .setDescription(`Uma denúncia foi fechada`)
                            .addFields(
                                { name: '📍 Canal', value: interaction.channel.name, inline: true },
                                { name: '👤 Criador da Denúncia', value: `${user.tag} (${user})`, inline: true },
                                { name: '🔒 Fechado por', value: `${interaction.user.tag} (${interaction.user})`, inline: true }
                            )
                            .setThumbnail(interaction.user.displayAvatarURL({ dynamic: true }))
                            .setTimestamp();
                        
                        logChannel.send({ embeds: [logEmbed] });
                    } catch (error) {
                        console.error('Erro ao enviar log de fechamento de denúncia:', error);
                    }
                }
            }

            if (interaction.customId === 'delete_report') {
                const hasStaffRole = interaction.member.roles.cache.has(config.staffRole);

                if (!hasStaffRole) {
                    return interaction.reply({ 
                        content: '❌ Apenas membros da equipe podem deletar denúncias!', 
                        flags: 64 
                    });
                }

                const deleteEmbed = new EmbedBuilder()
                    .setColor('#3498DB')
                    .setTitle('🗑️ Deletando Denúncia')
                    .setDescription(`Denúncia deletada por ${interaction.user}\n\nEste canal será removido em 5 segundos...`)
                    .setTimestamp();

                await interaction.reply({ embeds: [deleteEmbed] });

                const logChannel = client.channels.cache.get('1428564681315979277');
                if (logChannel) {
                    try {
                        const userId = interaction.channel.topic.split(' ')[2];
                        const user = await client.users.fetch(userId);
                        
                        const logEmbed = new EmbedBuilder()
                            .setColor('#3498DB')
                            .setTitle('🗑️ Denúncia Deletada')
                            .setDescription(`Uma denúncia foi deletada`)
                            .addFields(
                                { name: '📍 Canal', value: interaction.channel.name, inline: true },
                                { name: '👤 Criador da Denúncia', value: `${user.tag} (${user})`, inline: true },
                                { name: '🗑️ Deletado por', value: `${interaction.user.tag} (${interaction.user})`, inline: true }
                            )
                            .setThumbnail(interaction.user.displayAvatarURL({ dynamic: true }))
                            .setTimestamp();
                        
                        logChannel.send({ embeds: [logEmbed] });
                    } catch (error) {
                        console.error('Erro ao enviar log de deleção de denúncia:', error);
                    }
                }

                setTimeout(async () => {
                    await interaction.channel.delete();
                }, 5000);
            }

            if (interaction.customId === 'clear_ticket_category') {
                const hasAdminPermission = interaction.member.permissions.has(PermissionFlagsBits.Administrator);

                if (!hasAdminPermission) {
                    return interaction.reply({ 
                        content: '❌ Apenas administradores podem limpar a categoria!', 
                        flags: 64 
                    });
                }

                await interaction.deferReply({ flags: 64 });

                try {
                    const category = interaction.guild.channels.cache.get(config.ticketCategory);
                    if (!category) {
                        return interaction.editReply({ 
                            content: '❌ Categoria de tickets não encontrada!', 
                            flags: 64 
                        });
                    }

                    const ticketChannels = category.children.cache.filter(channel => 
                        channel.type === ChannelType.GuildText && 
                        (channel.name.startsWith('ticket-') || channel.topic?.includes('Ticket de'))
                    );

                    if (ticketChannels.size === 0) {
                        return interaction.editReply({ 
                            content: '❌ Não há tickets para deletar nesta categoria!', 
                            flags: 64 
                        });
                    }

                    const confirmEmbed = new EmbedBuilder()
                        .setColor('#3498DB')
                        .setTitle('🧹 Limpeza de Categoria')
                        .setDescription(`⚠️ **ATENÇÃO:** Você está prestes a deletar **${ticketChannels.size} ticket(s)**!\n\nTodos os canais de tickets serão removidos em 10 segundos...`)
                        .setFooter({ text: `Solicitado por ${interaction.user.tag}` })
                        .setTimestamp();

                    await interaction.editReply({ embeds: [confirmEmbed] });

                    setTimeout(async () => {
                        let deletedCount = 0;
                        for (const [, channel] of ticketChannels) {
                            try {
                                await channel.delete();
                                deletedCount++;
                            } catch (error) {
                                console.error(`Erro ao deletar canal ${channel.name}:`, error);
                            }
                        }

                        const logChannel = client.channels.cache.get('1428564681315979277');
                        if (logChannel) {
                            const logEmbed = new EmbedBuilder()
                                .setColor('#3498DB')
                                .setTitle('🧹 Categoria de Tickets Limpa')
                                .setDescription(`A categoria de tickets foi limpa`)
                                .addFields(
                                    { name: '🗑️ Tickets Deletados', value: `${deletedCount}`, inline: true },
                                    { name: '👤 Executado por', value: `${interaction.user.tag} (${interaction.user})`, inline: true }
                                )
                                .setThumbnail(interaction.user.displayAvatarURL({ dynamic: true }))
                                .setTimestamp();
                            
                            logChannel.send({ embeds: [logEmbed] });
                        }
                    }, 10000);

                } catch (error) {
                    console.error('Erro ao limpar categoria de tickets:', error);
                    await interaction.editReply({ 
                        content: '❌ Erro ao limpar a categoria de tickets!', 
                        flags: 64 
                    });
                }
            }

            if (interaction.customId === 'clear_report_category') {
                const hasAdminPermission = interaction.member.permissions.has(PermissionFlagsBits.Administrator);

                if (!hasAdminPermission) {
                    return interaction.reply({ 
                        content: '❌ Apenas administradores podem limpar a categoria!', 
                        flags: 64 
                    });
                }

                await interaction.deferReply({ flags: 64 });

                try {
                    const category = interaction.guild.channels.cache.get(config.reportCategory);
                    if (!category) {
                        return interaction.editReply({ 
                            content: '❌ Categoria de denúncias não encontrada!', 
                            flags: 64 
                        });
                    }

                    const reportChannels = category.children.cache.filter(channel => 
                        channel.type === ChannelType.GuildText && 
                        (channel.name.startsWith('denuncia-') || channel.topic?.includes('Denúncia de'))
                    );

                    if (reportChannels.size === 0) {
                        return interaction.editReply({ 
                            content: '❌ Não há denúncias para deletar nesta categoria!', 
                            flags: 64 
                        });
                    }

                    const confirmEmbed = new EmbedBuilder()
                        .setColor('#3498DB')
                        .setTitle('🧹 Limpeza de Categoria')
                        .setDescription(`⚠️ **ATENÇÃO:** Você está prestes a deletar **${reportChannels.size} denúncia(s)**!\n\nTodos os canais de denúncias serão removidos em 10 segundos...`)
                        .setFooter({ text: `Solicitado por ${interaction.user.tag}` })
                        .setTimestamp();

                    await interaction.editReply({ embeds: [confirmEmbed] });

                    setTimeout(async () => {
                        let deletedCount = 0;
                        for (const [, channel] of reportChannels) {
                            try {
                                await channel.delete();
                                deletedCount++;
                            } catch (error) {
                                console.error(`Erro ao deletar canal ${channel.name}:`, error);
                            }
                        }

                        const logChannel = client.channels.cache.get('1428564681315979277');
                        if (logChannel) {
                            const logEmbed = new EmbedBuilder()
                                .setColor('#3498DB')
                                .setTitle('🧹 Categoria de Denúncias Limpa')
                                .setDescription(`A categoria de denúncias foi limpa`)
                                .addFields(
                                    { name: '🗑️ Denúncias Deletadas', value: `${deletedCount}`, inline: true },
                                    { name: '👤 Executado por', value: `${interaction.user.tag} (${interaction.user})`, inline: true }
                                )
                                .setThumbnail(interaction.user.displayAvatarURL({ dynamic: true }))
                                .setTimestamp();
                            
                            logChannel.send({ embeds: [logEmbed] });
                        }
                    }, 10000);

                } catch (error) {
                    console.error('Erro ao limpar categoria de denúncias:', error);
                    await interaction.editReply({ 
                        content: '❌ Erro ao limpar a categoria de denúncias!', 
                        flags: 64 
                    });
                }
            }

            if (interaction.customId === 'notify_user_ticket') {
                const hasStaffRole = interaction.member.roles.cache.has(config.staffRole);

                if (!hasStaffRole) {
                    return interaction.reply({ 
                        content: '❌ Apenas membros da equipe podem notificar usuários!', 
                        flags: 64 
                    });
                }

                await interaction.deferReply({ flags: 64 });

                try {
                    const userId = interaction.channel.topic.split(' ')[2];
                    const user = await client.users.fetch(userId);
                    
                    const dmEmbed = new EmbedBuilder()
                        .setColor('#3498DB')
                        .setTitle('⏳ Aguardando sua Resposta')
                        .setDescription(`Olá! O staff **${interaction.user.tag}** respondeu seu ticket **${interaction.channel.name}** e está aguardando sua resposta.\n\nPor favor, verifique o canal do ticket!`)
                        .setTimestamp();

                    await user.send({ embeds: [dmEmbed] });

                    await interaction.editReply({
                        content: '✅ Notificação enviada ao usuário!',
                        flags: 64
                    });

                } catch (error) {
                    console.error('Erro ao notificar usuário:', error);
                    await interaction.editReply({
                        content: '❌ Erro ao enviar notificação. Verifique se o usuário tem DMs abertas!',
                        flags: 64
                    });
                }
            }

            if (interaction.customId === 'notify_user_report') {
                const hasStaffRole = interaction.member.roles.cache.has(config.staffRole);

                if (!hasStaffRole) {
                    return interaction.reply({ 
                        content: '❌ Apenas membros da equipe podem notificar usuários!', 
                        flags: 64 
                    });
                }

                await interaction.deferReply({ flags: 64 });

                try {
                    const userId = interaction.channel.topic.split(' ')[2];
                    const user = await client.users.fetch(userId);
                    
                    const dmEmbed = new EmbedBuilder()
                        .setColor('#3498DB')
                        .setTitle('⏳ Aguardando sua Resposta')
                        .setDescription(`Olá! O staff **${interaction.user.tag}** respondeu sua denúncia **${interaction.channel.name}** e está aguardando sua resposta.\n\nPor favor, verifique o canal da denúncia!`)
                        .setTimestamp();

                    await user.send({ embeds: [dmEmbed] });

                    await interaction.editReply({
                        content: '✅ Notificação enviada ao usuário!',
                        flags: 64
                    });

                } catch (error) {
                    console.error('Erro ao notificar usuário:', error);
                    await interaction.editReply({
                        content: '❌ Erro ao enviar notificação. Verifique se o usuário tem DMs abertas!',
                        flags: 64
                    });
                }
            }

            if (interaction.customId === 'transcript_ticket') {
                await interaction.deferReply({ flags: 64 });

                try {
                    const messages = await interaction.channel.messages.fetch({ limit: 100 });
                    const sortedMessages = [...messages.values()].reverse();

                    let transcript = `📄 TRANSCRIPT DO TICKET\n`;
                    transcript += `Canal: ${interaction.channel.name}\n`;
                    transcript += `Data: ${new Date().toLocaleString('pt-BR')}\n`;
                    transcript += `Solicitado por: ${interaction.user.tag}\n`;
                    transcript += `${'='.repeat(50)}\n\n`;

                    for (const msg of sortedMessages) {
                        const timestamp = msg.createdAt.toLocaleString('pt-BR');
                        transcript += `[${timestamp}] ${msg.author.tag}:\n`;
                        if (msg.content) {
                            transcript += `${msg.content}\n`;
                        }
                        if (msg.attachments.size > 0) {
                            msg.attachments.forEach(att => {
                                transcript += `📎 Anexo: ${att.url}\n`;
                            });
                        }
                        transcript += `\n`;
                    }

                    const buffer = Buffer.from(transcript, 'utf-8');
                    const attachment = {
                        attachment: buffer,
                        name: `transcript-${interaction.channel.name}-${Date.now()}.txt`
                    };

                    await interaction.user.send({
                        content: `📄 Aqui está o transcript do ticket **${interaction.channel.name}**`,
                        files: [attachment]
                    });

                    await interaction.editReply({
                        content: '✅ Transcript enviado para sua DM!',
                        flags: 64
                    });

                } catch (error) {
                    console.error('Erro ao gerar transcript:', error);
                    await interaction.editReply({
                        content: '❌ Erro ao gerar transcript. Verifique se suas DMs estão abertas!',
                        flags: 64
                    });
                }
            }

            if (interaction.customId === 'transcript_report') {
                await interaction.deferReply({ flags: 64 });

                try {
                    const messages = await interaction.channel.messages.fetch({ limit: 100 });
                    const sortedMessages = [...messages.values()].reverse();

                    let transcript = `📄 TRANSCRIPT DA DENÚNCIA\n`;
                    transcript += `Canal: ${interaction.channel.name}\n`;
                    transcript += `Data: ${new Date().toLocaleString('pt-BR')}\n`;
                    transcript += `Solicitado por: ${interaction.user.tag}\n`;
                    transcript += `${'='.repeat(50)}\n\n`;

                    for (const msg of sortedMessages) {
                        const timestamp = msg.createdAt.toLocaleString('pt-BR');
                        transcript += `[${timestamp}] ${msg.author.tag}:\n`;
                        if (msg.content) {
                            transcript += `${msg.content}\n`;
                        }
                        if (msg.attachments.size > 0) {
                            msg.attachments.forEach(att => {
                                transcript += `📎 Anexo: ${att.url}\n`;
                            });
                        }
                        transcript += `\n`;
                    }

                    const buffer = Buffer.from(transcript, 'utf-8');
                    const attachment = {
                        attachment: buffer,
                        name: `transcript-${interaction.channel.name}-${Date.now()}.txt`
                    };

                    await interaction.user.send({
                        content: `📄 Aqui está o transcript da denúncia **${interaction.channel.name}**`,
                        files: [attachment]
                    });

                    await interaction.editReply({
                        content: '✅ Transcript enviado para sua DM!',
                        flags: 64
                    });

                } catch (error) {
                    console.error('Erro ao gerar transcript:', error);
                    await interaction.editReply({
                        content: '❌ Erro ao gerar transcript. Verifique se suas DMs estão abertas!',
                        flags: 64
                    });
                }
            }

            if (interaction.customId === 'voice_call_ticket') {
                await interaction.deferReply({ flags: 64 });

                const existingVoiceChannel = interaction.guild.channels.cache.find(
                    channel => channel.name === `🎙️-ticket-${interaction.user.id}` && 
                    channel.parentId === config.ticketCategory &&
                    channel.type === ChannelType.GuildVoice
                );

                if (existingVoiceChannel) {
                    return interaction.editReply({ 
                        content: `❌ Você já tem uma chamada de voz aberta: ${existingVoiceChannel}`
                    });
                }

                try {
                    const voiceChannel = await interaction.guild.channels.create({
                        name: `🎙️-ticket-${interaction.user.id}`,
                        type: ChannelType.GuildVoice,
                        parent: config.ticketCategory,
                        permissionOverwrites: [
                            {
                                id: interaction.guild.id,
                                deny: [PermissionFlagsBits.ViewChannel],
                            },
                            {
                                id: interaction.user.id,
                                allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.Connect, PermissionFlagsBits.Speak],
                            },
                            {
                                id: config.staffRole,
                                allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.Connect, PermissionFlagsBits.Speak, PermissionFlagsBits.MuteMembers, PermissionFlagsBits.DeafenMembers],
                            },
                        ],
                    });

                    await interaction.editReply({ 
                        content: `✅ Chamada de voz criada com sucesso! ${voiceChannel}\n\nEntre no canal e aguarde um membro da equipe.`
                    });

                    const voiceEmbed = new EmbedBuilder()
                        .setColor('#3498DB')
                        .setTitle('🎙️ Chamada de Voz Criada')
                        .setDescription(`${interaction.user} criou uma chamada de voz.\n\n<@&${config.staffRole}>, por favor, entre no canal para atender.`)
                        .addFields(
                            { name: '👤 Solicitante', value: interaction.user.tag, inline: true },
                            { name: '📅 Data', value: new Date().toLocaleString('pt-BR'), inline: true }
                        )
                        .setTimestamp();

                    const notifyChannel = interaction.channel;
                    await notifyChannel.send({ embeds: [voiceEmbed] });

                } catch (error) {
                    console.error('Erro ao criar canal de voz:', error);
                    await interaction.editReply({
                        content: '❌ Erro ao criar chamada de voz. Verifique as permissões do bot!'
                    });
                }
            }

            if (interaction.customId === 'voice_call_report') {
                await interaction.deferReply({ flags: 64 });

                const existingVoiceChannel = interaction.guild.channels.cache.find(
                    channel => channel.name === `🎙️-report-${interaction.user.id}` && 
                    channel.parentId === config.reportCategory &&
                    channel.type === ChannelType.GuildVoice
                );

                if (existingVoiceChannel) {
                    return interaction.editReply({ 
                        content: `❌ Você já tem uma chamada de voz aberta: ${existingVoiceChannel}`
                    });
                }

                try {
                    const voiceChannel = await interaction.guild.channels.create({
                        name: `🎙️-report-${interaction.user.id}`,
                        type: ChannelType.GuildVoice,
                        parent: config.reportCategory,
                        permissionOverwrites: [
                            {
                                id: interaction.guild.id,
                                deny: [PermissionFlagsBits.ViewChannel],
                            },
                            {
                                id: interaction.user.id,
                                allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.Connect, PermissionFlagsBits.Speak],
                            },
                            {
                                id: config.staffRole,
                                allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.Connect, PermissionFlagsBits.Speak, PermissionFlagsBits.MuteMembers, PermissionFlagsBits.DeafenMembers],
                            },
                        ],
                    });

                    await interaction.editReply({ 
                        content: `✅ Chamada de voz criada com sucesso! ${voiceChannel}\n\nEntre no canal e aguarde um membro da equipe.`
                    });

                    const voiceEmbed = new EmbedBuilder()
                        .setColor('#3498DB')
                        .setTitle('🎙️ Chamada de Voz - Denúncia')
                        .setDescription(`${interaction.user} criou uma chamada de voz para denúncia.\n\n<@&${config.staffRole}>, por favor, entre no canal para atender.`)
                        .addFields(
                            { name: '👤 Solicitante', value: interaction.user.tag, inline: true },
                            { name: '📅 Data', value: new Date().toLocaleString('pt-BR'), inline: true }
                        )
                        .setFooter({ text: 'Denúncia confidencial' })
                        .setTimestamp();

                    const notifyChannel = interaction.channel;
                    await notifyChannel.send({ embeds: [voiceEmbed] });

                } catch (error) {
                    console.error('Erro ao criar canal de voz:', error);
                    await interaction.editReply({
                        content: '❌ Erro ao criar chamada de voz. Verifique as permissões do bot!'
                    });
                }
            }

            if (interaction.customId.startsWith('feedback_')) {
                const [_, rating, channelId] = interaction.customId.split('_');
                
                await interaction.deferReply({ flags: 64 });

                const feedbackChannel = client.channels.cache.get('1428867491412836362');
                if (feedbackChannel) {
                    let ticketName = 'Ticket não encontrado';
                    
                    if (interaction.guild) {
                        const ticketChannel = interaction.guild.channels.cache.get(channelId);
                        ticketName = ticketChannel ? ticketChannel.name : 'Ticket não encontrado';
                    } else {
                        for (const guild of client.guilds.cache.values()) {
                            const ticketChannel = guild.channels.cache.get(channelId);
                            if (ticketChannel) {
                                ticketName = ticketChannel.name;
                                break;
                            }
                        }
                    }

                    let ratingText = '';
                    let ratingColor = '#FF0000';
                    
                    switch(rating) {
                        case '1':
                            ratingText = '⭐ Ruim';
                            ratingColor = '#FF0000';
                            break;
                        case '2':
                            ratingText = '⭐⭐ Regular';
                            ratingColor = '#FF6600';
                            break;
                        case '3':
                            ratingText = '⭐⭐⭐ Bom';
                            ratingColor = '#FFAA00';
                            break;
                        case '4':
                            ratingText = '⭐⭐⭐⭐ Ótimo';
                            ratingColor = '#00CC00';
                            break;
                        case '5':
                            ratingText = '⭐⭐⭐⭐⭐ Excelente';
                            ratingColor = '#00FF00';
                            break;
                    }

                    const feedbackEmbed = new EmbedBuilder()
                        .setColor('#3498DB')
                        .setTitle('📊 Nova Avaliação de Atendimento')
                        .setDescription(`Um usuário avaliou o atendimento recebido!`)
                        .addFields(
                            { name: '👤 Usuário', value: `${interaction.user.tag} (${interaction.user})`, inline: true },
                            { name: '⭐ Avaliação', value: ratingText, inline: true },
                            { name: '🎫 Ticket', value: ticketName, inline: true }
                        )
                        .setThumbnail(interaction.user.displayAvatarURL({ dynamic: true }))
                        .setFooter({ text: `ID: ${interaction.user.id}` })
                        .setTimestamp();

                    await feedbackChannel.send({ embeds: [feedbackEmbed] });

                    await interaction.editReply({
                        content: `✅ Obrigado pelo seu feedback! Você avaliou o atendimento como: ${ratingText}`
                    });

                    try {
                        await interaction.message.edit({ 
                            components: [] 
                        });
                    } catch (error) {
                        console.error('Erro ao remover botões de feedback:', error);
                    }
                } else {
                    await interaction.editReply({
                        content: '❌ Erro ao enviar feedback. Por favor, contate um administrador.'
                    });
                }
            }

            if (interaction.customId === 'delete_voice_ticket') {
                await interaction.deferReply({ flags: 64 });

                const userId = interaction.channel.topic.split(' ')[2];
                const voiceChannel = interaction.guild.channels.cache.find(
                    channel => channel.name === `🎙️-ticket-${userId}` && 
                    channel.parentId === config.ticketCategory &&
                    channel.type === ChannelType.GuildVoice
                );

                if (!voiceChannel) {
                    return interaction.editReply({
                        content: '❌ Nenhum canal de voz encontrado para este ticket!'
                    });
                }

                try {
                    await voiceChannel.delete();
                    
                    const successEmbed = new EmbedBuilder()
                        .setColor('#3498DB')
                        .setTitle('🔇 Canal de Voz Deletado')
                        .setDescription(`O canal de voz **${voiceChannel.name}** foi deletado por ${interaction.user}`)
                        .setTimestamp();

                    await interaction.editReply({ embeds: [successEmbed] });

                    console.log(`🔇 Canal de voz ${voiceChannel.name} deletado por ${interaction.user.tag}`);
                } catch (error) {
                    console.error('Erro ao deletar canal de voz:', error);
                    await interaction.editReply({
                        content: '❌ Erro ao deletar canal de voz. Verifique as permissões do bot!'
                    });
                }
            }

            if (interaction.customId === 'delete_voice_report') {
                await interaction.deferReply({ flags: 64 });

                const userId = interaction.channel.topic.split(' ')[2];
                const voiceChannel = interaction.guild.channels.cache.find(
                    channel => channel.name === `🎙️-report-${userId}` && 
                    channel.parentId === config.reportCategory &&
                    channel.type === ChannelType.GuildVoice
                );

                if (!voiceChannel) {
                    return interaction.editReply({
                        content: '❌ Nenhum canal de voz encontrado para esta denúncia!'
                    });
                }

                try {
                    await voiceChannel.delete();
                    
                    const successEmbed = new EmbedBuilder()
                        .setColor('#3498DB')
                        .setTitle('🔇 Canal de Voz Deletado')
                        .setDescription(`O canal de voz **${voiceChannel.name}** foi deletado por ${interaction.user}`)
                        .setTimestamp();

                    await interaction.editReply({ embeds: [successEmbed] });

                    console.log(`🔇 Canal de voz ${voiceChannel.name} deletado por ${interaction.user.tag}`);
                } catch (error) {
                    console.error('Erro ao deletar canal de voz:', error);
                    await interaction.editReply({
                        content: '❌ Erro ao deletar canal de voz. Verifique as permissões do bot!'
                    });
                }
            }

            if (interaction.customId.startsWith('retribuir_')) {
                const [_, acao, originalAuthorId, originalTargetId] = interaction.customId.split('_');

                if (interaction.user.id !== originalTargetId) {
                    return interaction.reply({
                        content: '❌ Apenas quem recebeu a ação pode retribuir!',
                        flags: 64
                    });
                }

                const targetUser = await client.users.fetch(originalAuthorId);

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

                let randomGif, embedColor, actionText, emoji;

                switch(acao) {
                    case 'beijar':
                        randomGif = kissGifs[Math.floor(Math.random() * kissGifs.length)];
                        embedColor = '#FF69B4';
                        actionText = 'beijou';
                        emoji = '💋';
                        break;
                    case 'abracar':
                        randomGif = hugGifs[Math.floor(Math.random() * hugGifs.length)];
                        embedColor = '#87CEEB';
                        actionText = 'abraçou';
                        emoji = '🤗';
                        break;
                    case 'tapear':
                        randomGif = slapGifs[Math.floor(Math.random() * slapGifs.length)];
                        embedColor = '#FF4500';
                        actionText = 'deu um tapa em';
                        emoji = '👋';
                        break;
                }

                const embed = new EmbedBuilder()
                    .setColor('#3498DB')
                    .setDescription(`${emoji} **${interaction.user}** ${actionText} **${targetUser}** de volta!`)
                    .setImage(randomGif)
                    .setTimestamp();

                try {
                    await interaction.message.edit({ components: [] });
                } catch (error) {
                    console.error('Erro ao remover botão de retribuir:', error);
                }

                await interaction.reply({
                    embeds: [embed]
                });
            }
        }
    },
};
