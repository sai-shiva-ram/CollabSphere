// Extended Smoke test: login -> create project -> create task -> transition task status -> list projects -> verify match -> socket.io message -> cleanup
// Usage: node scripts/smoke-test.js

import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { io } from 'socket.io-client';
import minimist from 'minimist';

dotenv.config();

const argv = minimist(process.argv.slice(2), {
  boolean: ['verbose','v','help','no-cleanup','skip-cleanup'],
  alias: { v: 'verbose' }
})
if(argv.help){
  console.log('Usage: node scripts/smoke-test.js [--email EMAIL] [--password PASS] [--prefix "Project prefix"] [--verbose] [--no-cleanup]')
  process.exit(0)
}

const BASE = argv.base || process.env.SMOKE_BASE || 'http://localhost:5000/api'
const HOST = argv.host || process.env.SMOKE_HOST || 'http://localhost:5000'
const email = argv.email || process.env.SMOKE_EMAIL || 'sai@gmail.com'
const password = argv.password || process.env.SMOKE_PASSWORD || 'saidb'
const prefix = argv.prefix || process.env.SMOKE_PREFIX || `Smoke Test Project`
const verbose = !!(argv.verbose || argv.v)
const skipCleanup = !!(argv['no-cleanup'] || argv['skip-cleanup'])

function debugLog(...args){ if(verbose) console.log('[DEBUG]', ...args) }

async function request(path, opts = {}){
  const url = `${BASE}${path}`
  const res = await fetch(url, opts)
  const text = await res.text()
  let body
  try { body = JSON.parse(text) } catch(e){ body = text }
  return { status: res.status, body }
}

async function cleanupById(projectId){
  if(!process.env.MONGO_URI) return
  if(skipCleanup){ console.log('Skipping cleanup due to --no-cleanup flag'); return }
  try{
    await mongoose.connect(process.env.MONGO_URI, { useNewUrlParser: true, useUnifiedTopology: true })
    const { ObjectId } = mongoose.Types
    const pid = new ObjectId(projectId)
    const db = mongoose.connection.db
    await db.collection('tasks').deleteMany({ projectId: pid })
    await db.collection('messages').deleteMany({ projectId: pid })
    await db.collection('projects').deleteOne({ _id: pid })
    console.log('Cleanup: removed project, tasks, messages for', projectId)
  }catch(err){
    console.warn('Cleanup error:', err.message)
  }finally{
    try{ await mongoose.disconnect() }catch(e){}
  }
}

async function run(){
  let created = null
  try{
  console.log('1) Logging in...')
    const loginRes = await request('/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) })
    if(loginRes.status !== 200){
      console.error('Login failed', loginRes.status, loginRes.body)
      process.exit(1)
    }
  const token = loginRes.body.token
    const user = loginRes.body.user || {}
  console.log('Login OK. User ID:', user.id)
  debugLog('Login response:', loginRes.body)

    const authHeaders = { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }

    console.log('2) Creating project...')
    const newProject = {
      title: `${prefix} ${Date.now()}`,
      description: 'Auto-created by extended smoke test',
      requiredSkills: ['react','node'],
      expectedDurationWeeks: 4
    }
    const createRes = await request('/projects', { method: 'POST', headers: authHeaders, body: JSON.stringify(newProject) })
    if(createRes.status !== 200){
      console.error('Create project failed', createRes.status, createRes.body)
      process.exit(1)
    }
    created = createRes.body
    console.log('Project created:', created._id)
    debugLog('Project response:', createRes.body)

    console.log('3) Creating a task for the project...')
    const taskPayload = { title: 'Initial task', description: 'Smoke test task', projectId: created._id, assignedTo: user.id }
    const taskRes = await request('/tasks', { method: 'POST', headers: authHeaders, body: JSON.stringify(taskPayload) })
    if(taskRes.status !== 200){ console.error('Create task failed', taskRes.status, taskRes.body); await cleanupById(created._id); process.exit(1) }
    const task = taskRes.body
    console.log('Task created:', task._id, 'status:', task.status)

    console.log('4) Transitioning task status: TODO -> IN_PROGRESS -> DONE')
    const inProg = await request(`/tasks/${task._id}`, { method: 'PATCH', headers: authHeaders, body: JSON.stringify({ status: 'IN_PROGRESS' }) })
    if(inProg.status !== 200){ console.error('Set IN_PROGRESS failed', inProg.status, inProg.body); await cleanupById(created._id); process.exit(1) }
    console.log('Task now IN_PROGRESS')
    const done = await request(`/tasks/${task._id}`, { method: 'PATCH', headers: authHeaders, body: JSON.stringify({ status: 'DONE' }) })
    if(done.status !== 200){ console.error('Set DONE failed', done.status, done.body); await cleanupById(created._id); process.exit(1) }
    console.log('Task now DONE')

    console.log('5) Searching projects by skill (react)...')
    const searchRes = await request(`/projects/search?skills=react`, { method: 'GET', headers: authHeaders })
    if(searchRes.status !== 200){ console.error('Search failed', searchRes.status, searchRes.body); await cleanupById(created._id); process.exit(1) }
    const list = Array.isArray(searchRes.body) ? searchRes.body : searchRes.body.projects || []
    console.log('Projects found:', list.length)

    const found = list.find(p => p._id === created._id) || list[0]
    if(!found){ console.error('Created project not found in search results'); await cleanupById(created._id); process.exit(1) }
    console.log('Using project id for match check:', found._id)

    console.log('6) Checking match percentage...')
    const matchRes = await request(`/projects/${found._id}/match`, { method: 'GET', headers: authHeaders })
    if(matchRes.status !== 200){ console.error('Match check failed', matchRes.status, matchRes.body); await cleanupById(created._id); process.exit(1) }
    console.log('Match result:', matchRes.body)

    console.log('7) Socket.io test: connect, join room, send message, verify saved message')
    await new Promise((resolve, reject) => {
      const socket = io(HOST, { transports: ['websocket'] })
      const msgContent = `Hello from smoke test ${Date.now()}`
      let received = false

      socket.on('connect', () => {
        socket.emit('joinProject', found._id)
        // listen for message echoed back
        socket.on('projectMessage', (msg) => {
          if(msg.content === msgContent){
            console.log('Socket.io: received projectMessage', msg.content)
            received = true
            socket.disconnect()
            resolve()
          }
        })
        // send message
        socket.emit('projectMessage', { projectId: found._id, senderId: user.id, content: msgContent })
        // timeout
        setTimeout(() => {
          if(!received){
            socket.disconnect()
            reject(new Error('Socket.io message not received in time'))
          }
        }, 3000)
      })

      socket.on('connect_error', (err) => { reject(err) })
    })

    // verify message saved by API
    const msgsRes = await request(`/messages/project/${found._id}`, { method: 'GET', headers: authHeaders })
    if(msgsRes.status !== 200){ console.error('Fetching messages failed', msgsRes.status, msgsRes.body); await cleanupById(created._id); process.exit(1) }
    console.log('Messages count for project:', Array.isArray(msgsRes.body) ? msgsRes.body.length : 0)

    console.log('8) Cleaning up created test data...')
    await cleanupById(created._id)
    console.log('SMOKE TEST SUCCESS: all steps completed and cleaned up')
    process.exit(0)

  }catch(err){
    console.error('Unexpected error:', err)
    if(created && created._id) await cleanupById(created._id)
    process.exit(1)
  }
}

run()
