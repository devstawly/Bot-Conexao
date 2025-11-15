const { ActivityType } = require('discord.js');

module.exports = {
    name: 'clientReady',
    once: true,
    async execute(client) {
        console.log(`✅ Bot online como ${client.user.tag}`);
        
        for (const guild of client.guilds.cache.values()) {
            try {
                const invites = await guild.invites.fetch();
                client.invites.set(guild.id, new Map(invites.map((invite) => [invite.code, invite.uses])));
            } catch (error) {
                console.error(`Erro ao carregar convites do servidor ${guild.name}:`, error.message);
                client.invites.set(guild.id, new Map());
            }
        }
        
        console.log('📊 Sistema de convites iniciado!');

        const activities = [
            { name: '🎮 Conexão Moderna Roleplay', type: ActivityType.Playing },
            { name: '🧡 7pixels.group', type: ActivityType.Playing },
            { name: '💡 Sugestões da Comunidade', type: ActivityType.Listening }
        ];

        let currentActivity = 0;

        const setActivity = () => {
            client.user.setPresence({
                activities: [activities[currentActivity]],
                status: 'online'
            });
            currentActivity = (currentActivity + 1) % activities.length;
        };

        setActivity();
        setInterval(setActivity, 10000);

        console.log('🎮 Sistema de atividades iniciado!');
    },
};
