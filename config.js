require('dotenv').config();

module.exports = {
    clientId: "1428787073078395002",
    discordToken: "TOKEN", 
    guildId: "1383856485179588679",
    autoRoles: process.env.AUTO_ROLES ? process.env.AUTO_ROLES.split(',') : [],
    welcomeChannel: process.env.WELCOME_CHANNEL || "1428557286984519711",
    inviteChannel: process.env.INVITE_CHANNEL || "1428568297208676543",
    inviteLogsChannel: process.env.INVITE_LOGS_CHANNEL || "",
    ticketCategory: process.env.TICKET_CATEGORY || "1389373095030292561",
    reportCategory: process.env.REPORT_CATEGORY || "1389373095030292561",
    staffRole: process.env.STAFF_ROLE || "1428777861346758676",
    ticketCategories: [
        {
            label: "Suporte",
            value: "suporte",
            emoji: "🛠️",
            description: "Ajuda e dúvidas gerais",
        },
        {
            label: "Bugs",
            value: "bugs",
            emoji: "🐛",
            description: "Ajuda relacionada ao suporte técnico",
        },
    ],
    reportTypes: [
        { label: "Reportar Usuário", value: "report_user", emoji: "👤" },
        { label: "Reportar Staff", value: "report_staff", emoji: "👮" },
        {
            label: "Entender minha Punição",
            value: "report_punishment",
            emoji: "⚖️",
        },
    ],
};
