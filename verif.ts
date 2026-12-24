import { repliquesManquantes } from './apps/server/src/analyze'

const texte = 'Mia : Je pars.\nLeo : Attends !'
const oubli = repliquesManquantes(texte, { panels: [{ dialogues: [{ text: 'Je pars.' }] }] })
console.log('Repliques oubliees detectees : ' + oubli.join(', '))