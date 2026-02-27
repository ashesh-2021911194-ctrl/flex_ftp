/*
const RDTClient = require('./RDTClient');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const readline = require('readline');

// CLI prompt helper
const ask = (question) => {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise(resolve => rl.question(question, answer => {
    rl.close();
    resolve(answer.trim());
  }));
};

(async () => {
  const client = new RDTClient();

  try {
    await client.connect();
    const loggedIn = await client.login('testuser', '123456');
    if (!loggedIn) return;

    // Step 1: Ask for category
    const categories = ['movies', 'music', 'books'];
    console.log('\nAvailable Categories:');
    categories.forEach((cat, idx) => console.log(`${idx + 1}. ${cat}`));
    const categoryIdx = await ask('Select a category (number): ');
    const category = categories[parseInt(categoryIdx) - 1];
    if (!category) return console.error('Invalid category selected');

    // Step 2: Fetch subfolders
    const fileListRes = await axios.get(`http://localhost:5000/api/files/${category}`, {
      headers: { Authorization: `Bearer ${client.authToken}` }
    });
    const subsections = fileListRes.data.subsections;
    if (!subsections || subsections.length === 0) {
      return console.error('No subfolders found.');
    }

    // Step 3: Ask for subfolder
    console.log('\nAvailable Subfolders:');
    subsections.forEach((s, idx) => console.log(`${idx + 1}. ${s.label}`));
    const subIdx = await ask('Select a subfolder (number): ');
    const subfolder = subsections[parseInt(subIdx) - 1]?.label;
    if (!subfolder) return console.error('Invalid subfolder selected');

    const files = subsections.find(s => s.label === subfolder)?.files || [];
    if (files.length === 0) return console.error('No files found in this subfolder.');

    // Step 4: Ask for file
    console.log('\nAvailable Files:');
    files.forEach((f, idx) => console.log(`${idx + 1}. ${f.name} (${f.size})`));
    const fileIdx = await ask('Select a file to download (number): ');
    const file = files[parseInt(fileIdx) - 1];
    if (!file) return console.error('Invalid file selected');

    // Step 5: Set download path and start download
    const downloadPath = path.join(__dirname, 'downloads', file.name);
    await client.startDownload(category, subfolder, file.name, downloadPath);

  } catch (err) {
    console.error('Client error:', err);
  }
})();*/

const RDTClient = require('./RDTClient');
const path = require('path');

(async () => {
  const args = process.argv.slice(2); // [category, subfolder, filename]
  const [category, subfolder, fileName] = args;

  if (!category || !subfolder || !fileName) {
    console.error('Missing arguments: category, subfolder, filename');
    process.exit(1);
  }

  const client = new RDTClient();

  try {
    await client.connect();
    const loggedIn = await client.login('testuser', '123456');
    if (!loggedIn) return;

    const downloadPath = path.join(__dirname, 'downloads', fileName);

    await client.startDownload(category, subfolder, fileName, downloadPath);

  } catch (err) {
    console.error('Client error:', err);
  }
})();



