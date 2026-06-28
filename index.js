// Made by : 9.2u
const { Client } = require('discord.js-selfbot-v13');
const fs = require('fs');
const client = new Client();

// Configuration
const OWNER_ID = "947035476907409408"; 
const TOKEN = "Your_token_accuont";

const loadData = () => JSON.parse(fs.readFileSync('./data.json', 'utf8'));
const saveData = (data) => fs.writeFileSync('./data.json', JSON.stringify(data, null, 2));

let broadcastInterval;

client.on('ready', () => {
    console.clear();
    console.log(`
██╗   ██╗ █████╗ ███████╗ █████╗ ███╗   ██╗
╚██╗ ██╔╝██╔══██╗╚══███╔╝██╔══██╗████╗  ██║
 ╚████╔╝ ███████║  ███╔╝ ███████║██╔██╗ ██║
  ╚██╔╝  ██╔══██║ ███╔╝  ██╔══██║██║╚██╗██║
   ██║   ██║  ██║███████╗██║  ██║██║ ╚████║
   ╚═╝   ╚═╝  ╚═╝╚══════╝╚═╝  ╚═╝╚═╝  ╚═══╝

           Made by: yazan
           Discord: 9.2u
    ---------------------------
    Logged in as: ${client.user.tag}
    Status: Ready to broadcast!
    ---------------------------
    `);
});

client.on('messageCreate', async (message) => {
    if (message.author.id !== OWNER_ID) return;
    
    const args = message.content.split(' ');
    const cmd = args[0];

    if (cmd === '!dashboard') {
        message.reply(`
# Dashboard 📡 

- Welcome User, Here's the commands
- Dev by: 9.2u

\`\`\`
set-message         / to set your message
channels            / to view the channels
add-channel [id]    / add a channel
remove-channel [id] / remove a channel
set-timer [ms]      / scheduling the post
start               / to start sending
stop                / to stop sending
\`\`\``);
    }

    if (cmd === 'set-message') {
        message.reply("⏳ **You have 60 seconds to send your message.**");
        const filter = m => m.author.id === OWNER_ID;
        const collector = message.channel.createMessageCollector({ filter, time: 60000, max: 1 });

        collector.on('collect', m => {
            let data = loadData();
            data.message = m.content;
            saveData(data);
            m.reply("✅ **Message saved successfully!**");
        });
    }

    if (cmd === 'channels') {
        const data = loadData();
        if (data.channels.length === 0) return message.reply("❌ **No channels found!** Please add some channels first.");
        
        let list = `
# Channels 💭 

- Welcome, User! Take a look at the channels below
- Dev by: 9.2u
───────────────\n\n`;

        data.channels.forEach((id, index) => {
            list += `\`\`\`${index + 1}.\`\`\`\n**Channel Link:** <#${id}>\n**id:** ${id}\n───────────────────────────────────────────────────\n`;
        });
        message.reply(list);
    }

    if (cmd === 'add-channel') {
        let data = loadData();
        if (!data.channels.includes(args[1])) {
            data.channels.push(args[1]);
            saveData(data);
            message.reply(`✅ **Channel added:** <#${args[1]}>`);
        }
    }

    if (cmd === 'remove-channel') {
        let data = loadData();
        data.channels = data.channels.filter(id => id !== args[1]);
        saveData(data);
        message.reply(`🗑️ **Channel removed:** ${args[1]}`);
    }

    if (cmd === 'set-timer') {
        let data = loadData();
        data.interval = parseInt(args[1]);
        saveData(data);
        message.reply(`⏱️ **Timer updated to:** ${args[1]}ms`);
    }

    if (cmd === 'start') {
        let data = loadData();
        if (data.channels.length === 0) return message.reply("❌ **No channels found!**");
        if (!data.message || data.message === "") return message.reply("❌ **Message not found!** Please set a message first.");
        
        message.reply("🚀 **Broadcasting started in all channels!**");
        broadcastInterval = setInterval(() => {
            const currentData = loadData();
            currentData.channels.forEach(id => {
                const channel = client.channels.cache.get(id);
                if (channel) channel.send(currentData.message).catch(console.error);
            });
        }, data.interval || 5000);
    }

    if (cmd === 'stop') {
        if (broadcastInterval) {
            clearInterval(broadcastInterval);
            broadcastInterval = null;
            message.reply("🛑 **Broadcasting stopped!**");
        }
    }
});

client.login(TOKEN)