#!/usr/bin/env node

// define - Dictionary definitions
// Usage: define <word>

const https = require('https');

const word = process.argv[2];

if (!word || word === '--help') {
  console.log(`define 📖 - Dictionary definitions

Usage: define <word>

Examples:
  define serendipity
  define ephemeral
`);
  process.exit(0);
}

function fetchDefinition(w) {
  return new Promise((resolve, reject) => {
    https.get(`https://api.dictionaryapi.dev/api/v2/entries/en/${w}`, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve(JSON.parse(data));
        } catch (e) {
          reject(e);
        }
      });
    }).on('error', reject);
  });
}

async function main() {
  try {
    const result = await fetchDefinition(word);
    
    if (Array.isArray(result) && result[0]) {
      const entry = result[0];
      console.log(`\n📖 ${entry.word}`);
      
      if (entry.phonetic) console.log(`   ${entry.phonetic}`);
      
      for (const meaning of entry.meanings || []) {
        console.log(`\n${meaning.partOfSpeech}`);
        
        for (let i = 0; i < Math.min(3, meaning.definitions.length); i++) {
          const def = meaning.definitions[i];
          console.log(`  ${i + 1}. ${def.definition}`);
          if (def.example) console.log(`     "${def.example}"`);
        }
      }
      console.log('');
    } else {
      console.log(`Word "${word}" not found`);
    }
  } catch (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
}

main();