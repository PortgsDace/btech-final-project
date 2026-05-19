const mongoose = require('mongoose');
const Voter = require('./models/Voter');

async function checkVoters() {
    try {
        await mongoose.connect('mongodb://127.0.0.1:27017/voting-dapp');
        console.log('--- Connected to Database ---');
        
        const voters = await Voter.find({});
        console.log(`Found ${voters.length} total voters.`);
        
        voters.forEach((v, i) => {
            console.log(`[Voter ${i+1}]`);
            console.log(`ID: ${v._id}`);
            console.log(`Name: ${v.name}`);
            console.log(`Email: ${v.email}`);
            console.log(`Status: ${v.status}`);
            console.log(`Wallet: ${v.walletAddress}`);
            console.log(`Approved Date: ${v.approvalDate || 'MISSING'}`);
        });

        await mongoose.disconnect();
        console.log('\n--- Disconnected ---');
    } catch (err) {
        console.error('Error:', err);
    }
}

checkVoters();
