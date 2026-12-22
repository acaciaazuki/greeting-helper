import { json } from '../_shared.js';
export const onRequestGet = ({ env }) => json({ ai: Boolean(env.AI) });
